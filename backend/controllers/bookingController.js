const Booking = require('../models/Booking');
const User = require('../models/User');
const { inMemoryAvailability, availabilityKey, clearAllAvailability, logAvailabilityState } = require('../utils/availability');
const { isValidFutureDate, calculateNights } = require('../utils/validators');

async function checkAvailability(req, res) {
  try {
    const { hotelId, checkIn, checkOut, rooms = 1 } = req.body || {};
    if (!hotelId || !checkIn || !checkOut) return res.status(400).json({ available: false, message: 'hotelId, checkIn, checkOut required' });
    const key = availabilityKey(hotelId, checkIn, checkOut);
    const blocked = inMemoryAvailability.get(key);
    if (blocked === false) return res.json({ available: false, message: 'Not available' });
    return res.json({ available: true, message: 'Available', rooms });
  } catch (e) {
    return res.status(500).json({ available: false, message: 'Availability check failed' });
  }
}

async function createBooking(req, res) {
  try {
    const { hotelId, hotelName, roomType, rooms, members, capacityPerRoom, checkIn, checkOut, pricePerRoomPerNight = 0, currency = 'INR', paymentProvider = 'mock', paymentId } = req.body || {};
    if (!hotelId || !hotelName || !roomType) return res.status(400).json({ message: 'Hotel and room details are required' });

    const roomsNum = Number(rooms);
    const membersNum = Number(members);
    const capacityNum = Number(capacityPerRoom);
    if (!Number.isInteger(roomsNum) || roomsNum <= 0) return res.status(400).json({ message: 'Rooms must be a positive integer' });
    if (!Number.isInteger(membersNum) || membersNum <= 0) return res.status(400).json({ message: 'Members must be a positive integer' });
    if (!Number.isInteger(capacityNum) || capacityNum <= 0) return res.status(400).json({ message: 'Capacity per room must be a positive integer' });

    if (!isValidFutureDate(checkIn) || !isValidFutureDate(checkOut)) return res.status(400).json({ message: 'Dates must be today or future' });

    const nights = calculateNights(checkIn, checkOut);
    if (nights <= 0) return res.status(400).json({ message: 'Check-out must be after check-in' });
    
    // Validate minimum 2-day stay requirement
    if (nights < 2) return res.status(400).json({ message: 'Minimum stay duration is 2 days' });

    const maxCapacity = roomsNum * capacityNum;
    if (membersNum > maxCapacity) return res.status(400).json({ message: 'Members exceed selected rooms capacity' });

    // Skip availability check if payment is already confirmed (payment-first booking)
    const isPaymentConfirmed = paymentId && (paymentProvider === 'razorpay' || paymentProvider === 'mock');
    const availKey = availabilityKey(hotelId, checkIn, checkOut);
    
    if (!isPaymentConfirmed) {
      const blocked = inMemoryAvailability.get(availKey) === false;
      if (blocked) return res.status(409).json({ message: 'Selected dates are unavailable' });
    }

    const totalAmount = Number(pricePerRoomPerNight) * roomsNum * nights;

    const userDoc = await User.findById(req.user.sub);
    if (!userDoc) return res.status(401).json({ message: 'Unauthorized' });

    // Check for duplicate booking with same payment ID to prevent double booking
    if (paymentId) {
      const existingBooking = await Booking.findOne({ 
        userId: userDoc._id, 
        paymentId: paymentId 
      });
      if (existingBooking) {
        return res.json({ message: 'Booking already exists', booking: existingBooking });
      }
    }

    const booking = await Booking.create({
      userId: userDoc._id,
      userName: userDoc.name,
      userEmail: userDoc.email,
      userPhone: userDoc.phone,
      hotelId,
      hotelName,
      roomType,
      rooms: roomsNum,
      members: membersNum,
      capacityPerRoom: capacityNum,
      checkIn: new Date(checkIn),
      checkOut: new Date(checkOut),
      nights,
      pricePerRoomPerNight: Number(pricePerRoomPerNight) || 0,
      currency: currency || 'INR',
      totalAmount,
      paymentProvider,
      paymentId: paymentId || undefined,
      status: 'approved' // All bookings start as pending and require admin approval
    });

    // Block availability after successful booking creation
    inMemoryAvailability.set(availKey, false);

    return res.json({ message: 'Booking created', booking });
  } catch (err) {
    console.error('Create booking failed:', err);
    return res.status(500).json({ message: 'Create booking failed' });
  }
}

async function getUserBookings(req, res) {
  const docs = await Booking.find({ userId: req.user.sub }).sort({ createdAt: -1 });
  res.json({ bookings: docs });
}

async function getBookingById(req, res) {
  try {
    const doc = await Booking.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Booking not found' });
    const isOwner = doc.userId?.toString() === req.user.sub;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) return res.status(403).json({ message: 'Forbidden' });
    res.json({ booking: doc });
  } catch (err) {
    res.status(400).json({ message: 'Invalid booking id' });
  }
}

async function cancelBooking(req, res) {
  try {
    const doc = await Booking.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Booking not found' });
    const isOwner = doc.userId?.toString() === req.user.sub;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) return res.status(403).json({ message: 'Forbidden' });
    if (doc.status === 'cancelled') return res.json({ message: 'Already cancelled', booking: doc });
    doc.status = 'cancelled';
    await doc.save();
    const availKey = availabilityKey(doc.hotelId, doc.checkIn, doc.checkOut);
    inMemoryAvailability.set(availKey, true);
    res.json({ message: 'Booking cancelled', booking: doc });
  } catch (err) {
    res.status(400).json({ message: 'Invalid booking id' });
  }
}

// Allow user to update booking until admin approval
async function updateBooking(req, res) {
  try {
    const doc = await Booking.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Booking not found' });
    const isOwner = doc.userId?.toString() === req.user.sub;
    if (!isOwner) return res.status(403).json({ message: 'Forbidden' });

    // Disallow edits after the check-in date (edits allowed on the check-in day)
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const checkInDate = new Date(doc.checkIn);
    const checkInDay = new Date(checkInDate.getFullYear(), checkInDate.getMonth(), checkInDate.getDate());

    if (today > checkInDay) {
      return res.status(403).json({ message: 'Booking can no longer be edited after the check-in date' });
    }

    // Prepare proposed updates using existing values as defaults
    const proposed = {
      hotelId: req.body.hotelId ?? doc.hotelId,
      hotelName: req.body.hotelName ?? doc.hotelName,
      roomType: req.body.roomType ?? doc.roomType,
      rooms: req.body.rooms ?? doc.rooms,
      members: req.body.members ?? doc.members,
      capacityPerRoom: req.body.capacityPerRoom ?? doc.capacityPerRoom,
      checkIn: req.body.checkIn ? new Date(req.body.checkIn) : new Date(doc.checkIn),
      checkOut: req.body.checkOut ? new Date(req.body.checkOut) : new Date(doc.checkOut),
      pricePerRoomPerNight: req.body.pricePerRoomPerNight ?? doc.pricePerRoomPerNight,
      currency: req.body.currency ?? doc.currency,
      paymentProvider: doc.paymentProvider
    };

    // Coerce numbers
    const roomsNum = Number(proposed.rooms);
    const membersNum = Number(proposed.members);
    const capacityNum = Number(proposed.capacityPerRoom);
    const priceNum = Number(proposed.pricePerRoomPerNight) || 0;

    // Validate inputs similar to createBooking
    if (!proposed.hotelId || !proposed.hotelName || !proposed.roomType) {
      return res.status(400).json({ message: 'Hotel and room details are required' });
    }
    if (!Number.isInteger(roomsNum) || roomsNum <= 0) {
      return res.status(400).json({ message: 'Rooms must be a positive integer' });
    }
    if (!Number.isInteger(membersNum) || membersNum <= 0) {
      return res.status(400).json({ message: 'Members must be a positive integer' });
    }
    if (!Number.isInteger(capacityNum) || capacityNum <= 0) {
      return res.status(400).json({ message: 'Capacity per room must be a positive integer' });
    }

    if (!isValidFutureDate(proposed.checkIn) || !isValidFutureDate(proposed.checkOut)) {
      return res.status(400).json({ message: 'Dates must be today or future' });
    }

    const nights = calculateNights(proposed.checkIn, proposed.checkOut);
    if (nights <= 0) return res.status(400).json({ message: 'Check-out must be after check-in' });

    const maxCapacity = roomsNum * capacityNum;
    if (membersNum > maxCapacity) {
      return res.status(400).json({ message: 'Members exceed selected rooms capacity' });
    }

    // Handle availability blocking when date/hotel changes
    const oldKey = availabilityKey(doc.hotelId, doc.checkIn, doc.checkOut);
    const newKey = availabilityKey(proposed.hotelId, proposed.checkIn, proposed.checkOut);

    if (oldKey !== newKey) {
      // Check if new dates are already blocked
      const blocked = inMemoryAvailability.get(newKey) === false;
      if (blocked) return res.status(409).json({ message: 'Selected dates are unavailable' });
    }

    // Apply updates to document
    doc.hotelId = proposed.hotelId;
    doc.hotelName = proposed.hotelName;
    doc.roomType = proposed.roomType;
    doc.rooms = roomsNum;
    doc.members = membersNum;
    doc.capacityPerRoom = capacityNum;
    doc.checkIn = proposed.checkIn;
    doc.checkOut = proposed.checkOut;
    doc.nights = nights;
    doc.pricePerRoomPerNight = priceNum;
    doc.currency = proposed.currency || 'INR';
    doc.totalAmount = priceNum * roomsNum * nights;

    await doc.save();

    // Update availability map after successful save
    if (oldKey !== newKey) {
      inMemoryAvailability.set(oldKey, true);
      inMemoryAvailability.set(newKey, false);
    }

    res.json({ message: 'Booking updated', booking: doc });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update booking' });
  }
}

// Development/debugging endpoints
async function clearAvailabilityData(req, res) {
  try {
    const clearedCount = clearAllAvailability();
    res.json({ 
      message: 'Availability data cleared', 
      clearedCount,
      environment: process.env.NODE_ENV 
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to clear availability data' });
  }
}

async function getAvailabilityState(req, res) {
  try {
    logAvailabilityState();
    const state = Object.fromEntries(inMemoryAvailability);
    res.json({ 
      availabilityState: state,
      totalEntries: inMemoryAvailability.size,
      environment: process.env.NODE_ENV 
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get availability state' });
  }
}

module.exports = {
  checkAvailability,
  createBooking,
  getUserBookings,
  getBookingById,
  cancelBooking,
  updateBooking,
  clearAvailabilityData,
  getAvailabilityState
};
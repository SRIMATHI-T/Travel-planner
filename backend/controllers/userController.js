const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Admin = require('../models/Admin');
const { isStrongPassword } = require('./authController');

async function getProfile(req, res) {
  try {
    const payload = req.user || {};
    const rawId = payload.sub || payload.id || payload._id;

    // If token is for an admin, return admin profile payload
    if (payload && payload.role === 'admin') {
      try {
        let admin = rawId ? await Admin.findById(rawId).select('-password') : null;
        if (!admin && payload.email) {
          admin = await Admin.findOne({ email: payload.email }).select('-password');
        }
        if (!admin) return res.status(404).json({ message: 'Admin not found' });
        return res.json({ user: { name: 'Admin', email: admin.email, role: 'admin' } });
      } catch (_) {
        return res.status(500).json({ message: 'Failed to load profile' });
      }
    }

    let user = rawId ? await User.findById(rawId).select('-password -otpCode -resetCode') : null;
    if (!user && payload.email) {
      user = await User.findOne({ email: payload.email }).select('-password -otpCode -resetCode');
    }
    if (!user) return res.status(404).json({ message: 'User not found' });
    
  
    
    return res.json({ user });
  } catch (e) {
    res.status(500).json({ message: 'Failed to load profile' });
  }
}

async function updateProfile(req, res) {
  try {
    const { name, lastName, phone } = req.body || {};
    const updates = {};
    if (typeof name === 'string') updates.name = name.trim();
    if (typeof lastName === 'string') updates.lastName = lastName.trim();
    if (typeof phone === 'string') {
      const trimmed = phone.trim();
      if (trimmed.length > 0) {
        // Validate 10 digits
        if (!/^\d{10}$/.test(trimmed)) {
          return res.status(400).json({ message: 'Phone must be exactly 10 digits' });
        }
        // Ensure uniqueness (other users)
        const existing = await User.findOne({ phone: trimmed, _id: { $ne: req.user.sub } });
        if (existing) {
          return res.status(409).json({ message: 'Phone already in use' });
        }
        updates.phone = trimmed;
      } else {
        // allow clearing phone
        updates.phone = undefined;
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.sub,
      updates,
      { new: true, runValidators: true }
    ).select('-password -otpCode -resetCode');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (e) {
    // Duplicate key fallback (in case of race)
    if (e && e.code === 11000 && e.keyPattern && e.keyPattern.phone) {
      return res.status(409).json({ message: 'Phone already in use' });
    }
    res.status(400).json({ message: 'Failed to update profile' });
  }
}

async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body || {};
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'Current, new, and confirm password are required' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({ message: 'New password must be different from current password' });
    }
    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({ message: 'Password must be at least 8 characters with uppercase letter, number, and special character' });
    }

    const user = await User.findById(req.user.sub);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return res.status(400).json({ message: 'Current password is incorrect' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password failed:', error);
    res.status(500).json({ message: 'Failed to update password' });
  }
}

async function getAllUsers(req, res) {
  try {
    const users = await User.find({}).select('-password -otpCode -resetCode').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    console.error('Failed to fetch users:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
}

module.exports = { getProfile, updateProfile, changePassword, getAllUsers };
import { useState, useEffect } from 'react';
import { Page } from '../types/navigation';
import { Calendar, Users, MapPin, Mail, Phone, User, CreditCard, Shield, Check } from 'lucide-react';

interface BookingPageProps {
  navigate: (page: Page) => void;
  prefilledDestination?: string;
}

export function BookingPage({ navigate, prefilledDestination }: BookingPageProps) {
  console.log('BookingPage component loaded with prefilledDestination:', prefilledDestination);
  console.log('🔍 Debug Info - URL:', window.location.href);
  console.log('🔍 Debug Info - Search params:', window.location.search);
  console.log('🔍 Debug Info - Hash:', window.location.hash);
  
  // API configuration
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
  
  // Helper function to convert destination ID to display name
  const getDestinationDisplayName = (destinationId: string) => {
    const destinationNames: Record<string, string> = {
      'paris': 'Paris, France',
      'tokyo': 'Tokyo, Japan',
      'santorini': 'Santorini, Greece',
      'bali': 'Bali, Indonesia',
      'new-york': 'New York, USA',
      'dubai': 'Dubai, UAE',
      'london': 'London, England',
      'rome': 'Rome, Italy',
      'barcelona': 'Barcelona, Spain',
      'sydney': 'Sydney, Australia',
      'istanbul': 'Istanbul, Turkey',
      'singapore': 'Singapore',
      'amsterdam': 'Amsterdam, Netherlands',
      'cape-town': 'Cape Town, South Africa',
      'rio-de-janeiro': 'Rio de Janeiro, Brazil',
      'maldives': 'Maldives',
      'machu-picchu': 'Machu Picchu, Peru',
      'marrakech': 'Marrakech, Morocco',
      'reykjavik': 'Reykjavik, Iceland',
      'cairo': 'Cairo, Egypt',
      'prague': 'Prague, Czech Republic',
      'banff': 'Banff, Canada',
      'phuket': 'Phuket, Thailand',
      'buenos-aires': 'Buenos Aires, Argentina',
      'zurich': 'Zurich, Switzerland',
      'mumbai': 'Mumbai, India',
      'lisbon': 'Lisbon, Portugal',
      'seoul': 'Seoul, South Korea',
      'vancouver': 'Vancouver, Canada',
      'stockholm': 'Stockholm, Sweden',
      'hong-kong': 'Hong Kong',
      'florence': 'Florence, Italy',
      'tel-aviv': 'Tel Aviv, Israel',
      'edinburgh': 'Edinburgh, Scotland',
      'kyoto': 'Kyoto, Japan'
    };
    return destinationNames[destinationId] || destinationId;
  };

  // Helper function to get ID from display name
  const getDestinationId = (displayName: string) => {
    const lowerName = displayName.toLowerCase();
    for (const [id, name] of Object.entries(destinationNames)) {
      if (name.toLowerCase() === lowerName) {
        return id;
      }
    }
    // Fallback: slugify the name
    let slug = displayName.split(',')[0].trim().toLowerCase().replace(/\s+/g, '-');
    return slug;
  };

  const destinationNames = {
    'paris': 'Paris, France',
    'tokyo': 'Tokyo, Japan',
    // ... (rest of the map)
  };

  // Authentication & Refresh check
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (!token || !user) {
      navigate('landing');
      return;
    }

    const hasBookingData = !!prefilledDestination || window.location.search.includes('destination=');
    if (!hasBookingData) {
      navigate('travel-main');
      return;
    }
  }, []);

  // Trip Details - Initialize with prefilled destination immediately
  const [destination, setDestination] = useState(() => {
    // Check multiple sources for destination
    let destinationToUse = prefilledDestination;
    
    // Fallback to URL parameters if no prop is passed
    if (!destinationToUse) {
      const urlParams = new URLSearchParams(window.location.search);
      const urlDestination = urlParams.get('destination');
      destinationToUse = urlDestination || undefined;
    }
    
    // Fallback to localStorage if needed
    if (!destinationToUse) {
      try {
        const storedDestination = localStorage.getItem('selectedDestination');
        destinationToUse = storedDestination || undefined;
      } catch (e) {
        console.log('Could not access localStorage');
      }
    }
    
    if (destinationToUse) {
      const displayName = getDestinationDisplayName(destinationToUse);
      console.log('Initializing destination with:', displayName, 'from source:', destinationToUse);
      return displayName;
    }
    
    console.log('No destination found in props, URL, or localStorage');
    return '';
  });
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);

  // Today's date for min attribute
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const minDate = `${yyyy}-${mm}-${dd}`;
  // For check-out, min should be at least check-in or today
  const minCheckOutDate = checkIn ? checkIn : minDate;

  // Personal Information
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // Autofill user data from backend on mount
  useEffect(() => {
    async function fetchUserProfile() {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('landing');
          return;
        }
        const res = await fetch(`${apiBaseUrl}/api/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (res.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          navigate('landing');
          return;
        }
        if (res.ok) {
          const data = await res.json();
          const user = data.user || {};
          
          // Debug: Log received user data
          console.log('📱 Debug - Received user data:', {
            name: user.name,
            email: user.email,
            phone: user.phone || 'NOT RECEIVED',
            hasPhone: !!user.phone,
            fullUserObject: user
          });
          
          // Personal info: prefer explicit lastName if provided
          if (user.name || user.lastName) {
            if (user.lastName) {
              // If lastName field exists, use it; infer first from full name
              const full = String(user.name || '').trim();
              if (full) {
                const [first] = full.split(' ');
                setFirstName(first || '');
              }
              setLastName(String(user.lastName));
            } else if (user.name) {
              const [first, ...rest] = String(user.name).split(' ');
              setFirstName(first || '');
              setLastName(rest.join(' ') || '');
            }
          }
          if (user.email) setEmail(user.email);
          if (user.phone) {
            console.log('📱 Debug - Setting phone number:', user.phone);
            setPhone(user.phone);
          } else {
            console.log('📱 Debug - No phone number in user data');
          }
          if (user.rooms) setRooms(Number(user.rooms));
        }
      } catch (err) {
        // Fallback: do nothing or set default values
      }
    }
    fetchUserProfile();
  }, []);

  // Detect user location and set currency
  useEffect(() => {
    const detectUserLocation = async () => {
      try {
        // Try to get user's country from IP geolocation
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        
        if (data.country_code) {
          const countryCode = data.country_code;
          setUserCountry(countryCode);
          
          // Map country to currency
          const currencyMap: Record<string, string> = {
            'US': 'USD', 'CA': 'CAD', 'GB': 'GBP', 'AU': 'AUD', 
            'JP': 'JPY', 'SG': 'SGD', 'AE': 'AED', 'IN': 'INR',
            'DE': 'EUR', 'FR': 'EUR', 'IT': 'EUR', 'ES': 'EUR',
            'NL': 'EUR', 'BE': 'EUR', 'AT': 'EUR', 'PT': 'EUR'
          };
          
          const currency = currencyMap[countryCode] || 'USD';
          setUserCurrency(currency);
          
          // Fetch live exchange rates
          await fetchExchangeRates();
        }
      } catch (error) {
        console.log('Location detection failed, using default currency');
        // Fallback to INR if detection fails
        setUserCountry('IN');
        setUserCurrency('INR');
      }
    };
    
    detectUserLocation();
  }, []);

  // Fetch live exchange rates
  const fetchExchangeRates = async () => {
    try {
      // Using a free exchange rate API (you can replace with your preferred service)
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/INR');
      const data = await response.json();
      
      if (data.rates) {
        setExchangeRates(data.rates);
      }
    } catch (error) {
      console.log('Exchange rate fetch failed, using default rates');
    }
  };

  // Format currency based on user's locale
  const formatCurrency = (amount: number, currency: string) => {
    const symbols: Record<string, string> = {
      'INR': '₹', 'USD': '$', 'EUR': '€', 'GBP': '£', 
      'CAD': 'C$', 'AUD': 'A$', 'JPY': '¥', 'SGD': 'S$', 'AED': 'د.إ'
    };
    
    const symbol = symbols[currency] || currency;
    const locales: Record<string, string> = {
      'INR': 'en-IN', 'USD': 'en-US', 'EUR': 'en-EU', 'GBP': 'en-GB',
      'CAD': 'en-CA', 'AUD': 'en-AU', 'JPY': 'ja-JP', 'SGD': 'en-SG', 'AED': 'ar-AE'
    };
    
    const locale = locales[currency] || 'en-US';
    const formattedAmount = amount.toLocaleString(locale);
    
    return `${symbol}${formattedAmount}`;
  };

  // Form State
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Currency & Location State
  const [userCountry, setUserCountry] = useState('IN'); // Default to India
  const [userCurrency, setUserCurrency] = useState('INR');
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({
    'INR': 1,
    'USD': 0.012,
    'EUR': 0.011,
    'GBP': 0.0095,
    'CAD': 0.016,
    'AUD': 0.018,
    'JPY': 1.8,
    'SGD': 0.016,
    'AED': 0.044
  });

  // Form validation
  const validateStep1 = () => {
    if (!destination) {
      return { isValid: false, error: 'Please select a destination' };
    }

    if (!checkIn || !checkOut) {
      return { isValid: false, error: 'Please select check-in and check-out dates' };
    }

    if (guests <= 0) {
      return { isValid: false, error: 'Please select at least 1 guest' };
    }

    if (rooms <= 0) {
      return { isValid: false, error: 'Please select at least 1 room' };
    }

    // Calculate nights and validate minimum 2-day stay
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));

    if (nights < 2) {
      return { isValid: false, error: 'Minimum stay duration is 2 days' };
    }

    return { isValid: true, error: '' };
  };

  const validateStep2 = () => {
    return firstName && lastName && email && phone;
  };


  const validateStep3 = () => {
    // Since we're using Razorpay, we just need to ensure basic info is filled
    // The actual payment validation will happen in Razorpay's checkout
    return firstName && lastName && email && phone;
  };

  // Handle Razorpay payment
  const initiateRazorpayPayment = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please log in to complete your booking.');
        navigate('landing');
        return;
      }

      const totalAmountINR = getTotalInINR(); // Always use INR for Razorpay
      const amountInPaise = totalAmountINR * 100; // Convert to paise (Razorpay expects paise)

      // Create Razorpay order
      const orderRes = await fetch(`${apiBaseUrl}/api/payments/razorpay/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amountInPaise,
          currency: 'INR',
          receipt: `booking_${Date.now()}`
        })
      });

      const orderData = await orderRes.json();
      
      if (!orderRes.ok || !orderData.order) {
        throw new Error('Failed to create payment order');
      }

      // Handle mock payment mode
      if (orderData.mock) {
        console.log('Mock payment mode detected:', orderData);
        // Show mock payment success message
        const alertDiv = document.createElement('div');
        alertDiv.className = 'fixed top-4 right-4 z-50 bg-blue-500 text-white px-6 py-4 rounded-lg shadow-md border border-blue-600';
        alertDiv.innerHTML = `
          <div class="flex items-center space-x-2">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path>
            </svg>
            <span class="font-semibold">Demo Mode</span>
          </div>
          <p class="text-sm mt-1 opacity-90">Payment processed in demo mode. No actual charges applied.</p>
        `;
        document.body.appendChild(alertDiv);
        
        setTimeout(() => {
          alertDiv.remove();
        }, 4000);
        
        // Simulate successful payment
        await handlePaymentSuccess({
          razorpay_order_id: orderData.order.id,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: 'mock_signature'
        });
        return;
      }

      // Configure Razorpay options
      const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID || orderData.keyId;
      const options = {
        key: razorpayKeyId,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Travel Planner',
        description: `Booking for ${destination}`,
        order_id: orderData.order.id,
        handler: async (response: any) => {
          await handlePaymentSuccess(response);
        },
        prefill: {
          name: `${firstName} ${lastName}`,
          email: email,
          contact: phone
        },
        theme: {
          color: '#DC2626' // Red theme matching your app
        },
        modal: {
          ondismiss: () => {
            setIsSubmitting(false);
            
            // Show payment cancellation alert with modern TailwindCSS styling
            const alertDiv = document.createElement('div');
            alertDiv.className = 'fixed top-4 right-4 z-50 bg-orange-500 text-white px-6 py-4 rounded-lg shadow-md border border-orange-600';
            alertDiv.innerHTML = `
              <div class="flex items-center space-x-2">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                </svg>
                <span class="font-semibold">Payment Cancelled</span>
              </div>
              <p class="text-sm mt-1 opacity-90">No charges applied. Redirecting to home page...</p>
            `;
            document.body.appendChild(alertDiv);
            
            // Auto-remove alert after 3 seconds
            setTimeout(() => {
              alertDiv.remove();
            }, 3000);
            
            // Navigate after a short delay to show the alert
            setTimeout(() => {
              navigate('travel-main');
            }, 1500);
          }
        }
      };

      // Open Razorpay checkout
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
      
    } catch (error) {
      console.error('Payment initiation failed:', error);
      
      // Show payment error alert with modern TailwindCSS styling
      const alertDiv = document.createElement('div');
      alertDiv.className = 'fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-4 rounded-lg shadow-md border border-red-600';
      alertDiv.innerHTML = `
        <div class="flex items-center space-x-2">
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
          </svg>
          <span class="font-semibold">Payment Failed</span>
        </div>
        <p class="text-sm mt-1 opacity-90">Failed to initiate payment. Please try again.</p>
      `;
      document.body.appendChild(alertDiv);
      
      // Auto-remove alert after 4 seconds for error messages
      setTimeout(() => {
        alertDiv.remove();
      }, 4000);
      
      setIsSubmitting(false);
    }
  };

  // Handle successful payment and create booking
  const handlePaymentSuccess = async (paymentResponse: any) => {
    try {
      const token = localStorage.getItem('token');
      
      // Verify payment signature
      const verifyRes = await fetch(`${apiBaseUrl}/api/payments/razorpay/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId: paymentResponse.razorpay_order_id,
          paymentId: paymentResponse.razorpay_payment_id,
          signature: paymentResponse.razorpay_signature
        })
      });

      const verifyData = await verifyRes.json();
      
      if (!verifyRes.ok || !verifyData.verified) {
        throw new Error('Payment verification failed');
      }

      // Create booking with payment details
      const bookingPayload = {
        hotelId: getDestinationId(destination),
        hotelName: destination,
        roomType: 'Standard',
        rooms,
        members: guests,
        capacityPerRoom: 2,
        checkIn,
        checkOut,
        pricePerRoomPerNight: 24999, // Always stored in INR in backend
        currency: 'INR',
        paymentProvider: 'razorpay',
        paymentId: paymentResponse.razorpay_payment_id
      };

      console.log('Creating booking with payload:', bookingPayload);
      const bookingRes = await fetch(`${apiBaseUrl}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bookingPayload)
      });

      const bookingData = await bookingRes.json();
      console.log('Booking response:', bookingData);
      
      if (bookingRes.ok && bookingData.booking) {
        // Store booking data for feedback page and redirect
        const feedbackData = {
          id: bookingData.booking._id || bookingData.booking.id,
          destination: destination,
          checkIn: checkIn,
          checkOut: checkOut,
          totalAmount: formatCurrency(calculateTotal(), userCurrency),
          currency: userCurrency
        };
        
        // Store in localStorage for feedback page (can be used later from home if needed)
        localStorage.setItem('feedbackBookingData', JSON.stringify(feedbackData));
        
        // Show success message before redirecting back to the home page
        const successDiv = document.createElement('div');
        successDiv.className = 'fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-md border border-green-600';
        successDiv.innerHTML = `
          <div class="flex items-center space-x-2">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
            </svg>
            <span class="font-semibold">Booking Confirmed!</span>
          </div>
          <p class="text-sm mt-1 opacity-90">Thank you! You will be redirected to the home page shortly.</p>
        `;
        document.body.appendChild(successDiv);
        
        setTimeout(() => {
          successDiv.remove();
          navigate('travel-main');
        }, 30000);
      } else {
        // Enhanced error handling
        const errorMessage = bookingData.message || 'Booking creation failed';
        console.error('Booking creation failed:', errorMessage, bookingData);
        
        if (bookingRes.status === 409) {
          // Handle availability conflicts specifically
          throw new Error('The selected dates are no longer available. Please try different dates or contact support.');
        } else if (bookingRes.status === 400) {
          // Handle validation errors
          throw new Error(`Booking validation failed: ${errorMessage}`);
        } else {
          throw new Error(`Booking failed: ${errorMessage}`);
        }
      }
      
    } catch (error) {
      console.error('Post-payment processing failed:', error);
      
      // Show post-payment error alert with modern TailwindCSS styling
      const alertDiv = document.createElement('div');
      alertDiv.className = 'fixed top-4 right-4 z-50 bg-yellow-500 text-white px-6 py-4 rounded-lg shadow-md border border-yellow-600';
      alertDiv.innerHTML = `
        <div class="flex items-center space-x-2">
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
          </svg>
          <span class="font-semibold">Booking Issue</span>
        </div>
        <p class="text-sm mt-1 opacity-90">Payment successful but booking creation failed. Please contact support.</p>
      `;
      document.body.appendChild(alertDiv);
      
      // Auto-remove alert after 5 seconds for critical messages
      setTimeout(() => {
        alertDiv.remove();
      }, 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle form submission
  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    // Check if Razorpay is loaded
    if (!(window as any).Razorpay) {
      // Show Razorpay loading alert with modern TailwindCSS styling
      const alertDiv = document.createElement('div');
      alertDiv.className = 'fixed top-4 right-4 z-50 bg-blue-500 text-white px-6 py-4 rounded-lg shadow-md border border-blue-600';
      alertDiv.innerHTML = `
        <div class="flex items-center space-x-2">
          <svg class="w-5 h-5 animate-spin" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clip-rule="evenodd"></path>
          </svg>
          <span class="font-semibold">Loading Payment System</span>
        </div>
        <p class="text-sm mt-1 opacity-90">Please wait while we prepare the payment gateway...</p>
      `;
      document.body.appendChild(alertDiv);
      
      // Auto-remove alert after 3 seconds
      setTimeout(() => {
        alertDiv.remove();
      }, 3000);
      
      setIsSubmitting(false);
      return;
    }

    await initiateRazorpayPayment();
  };

  // Helper: get base price (per night for 1 room and 1 guest) from selection or default
  const getBasePriceINRForSelection = () => {
    let basePriceINR = 11100; // default base price if nothing stored
    try {
      const stored = localStorage.getItem('selectedDestinationBasePriceINR');
      const parsed = stored ? parseInt(stored, 10) : NaN;
      if (!Number.isNaN(parsed) && parsed > 0) {
        basePriceINR = parsed;
      }
    } catch (e) {
      // If anything goes wrong, fall back to default
    }
    return basePriceINR;
  };

  // Calculate total price in user's currency
  const calculateTotal = () => {
    const basePriceINR = getBasePriceINRForSelection();

    // Treat the card price as the total for 1 room and 1 guest
    // and only scale by rooms and guests (not nights)
    const totalINR = basePriceINR * Math.max(1, rooms) * Math.max(1, guests);

    // Convert to user's currency
    const exchangeRate = exchangeRates[userCurrency] || 1;
    const convertedAmount = totalINR * exchangeRate;

    return Math.round(convertedAmount);
  };

  // Get total in INR for Razorpay payment (always needed for backend)
  const getTotalInINR = () => {
    const basePriceINR = getBasePriceINRForSelection();
    return basePriceINR * Math.max(1, rooms) * Math.max(1, guests);
  };

  // Check for referral
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const isReferred = urlParams.get('ref') === 'true';
    
    if (isReferred) {
      // Show welcome message for referred users
      const welcomeDiv = document.createElement('div');
      welcomeDiv.className = 'fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-md border border-green-600';
      welcomeDiv.innerHTML = `
        <div class="flex items-center space-x-2">
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
          </svg>
          <span class="font-semibold">Welcome!</span>
        </div>
        <p class="text-sm mt-1 opacity-90">Redirecting you to explore our destinations...</p>
      `;
      document.body.appendChild(welcomeDiv);
      
      // Auto-remove message and redirect after 3 seconds
      setTimeout(() => {
        welcomeDiv.remove();
        navigate('travel-main');
      }, 3000);
      return;
    }

    // Regular destination setup if not referred
    console.log('useEffect triggered with prefilledDestination:', prefilledDestination);
    console.log('Current destination state:', destination);
    console.log('Current URL:', window.location.href);
    
    // Check multiple sources for destination updates
    let destinationToSet = prefilledDestination;
    let source = 'props';
    
    // Check URL parameters first (most reliable for navigation)
    if (!destinationToSet) {
      const urlParams = new URLSearchParams(window.location.search);
      const urlDestination = urlParams.get('destination');
      if (urlDestination) {
        destinationToSet = urlDestination;
        source = 'URL';
      }
    }
    
    // Check URL hash as fallback
    if (!destinationToSet) {
      const hash = window.location.hash;
      if (hash.startsWith('#destination=')) {
        destinationToSet = hash.replace('#destination=', '');
        source = 'hash';
      }
    }
    
    // Check localStorage as last resort
    if (!destinationToSet) {
      try {
        const storedDestination = localStorage.getItem('selectedDestination');
        if (storedDestination) {
          destinationToSet = storedDestination;
          source = 'localStorage';
        }
      } catch (e) {
        console.log('Could not access localStorage in useEffect');
      }
    }
    
    console.log('Destination check result:', { destinationToSet, source, currentDestination: destination });
    
    if (destinationToSet && (!destination || destination === '')) {
      const displayName = getDestinationDisplayName(destinationToSet);
      console.log('✅ Setting destination to:', displayName, 'from source:', source);
      setDestination(displayName);
      
      // Clear the localStorage after using it to avoid persistence issues
      if (source === 'localStorage') {
        try {
          localStorage.removeItem('selectedDestination');
        } catch (e) {
          console.log('Could not clear localStorage');
        }
      }
    } else if (!destinationToSet) {
      console.log('❌ No destination found in any source (props, URL, hash, localStorage)');
    } else {
      console.log('ℹ️ Destination already set, not overriding:', destination);
    }
  }, [prefilledDestination]); // Removed destination from deps to avoid infinite loop

  // Add a global function to set destination from other pages
  useEffect(() => {
    // Add a global function that other pages can call to set destination
    (window as any).setBookingDestination = (destinationId: string) => {
      console.log('Global setBookingDestination called with:', destinationId);
      try {
        localStorage.setItem('selectedDestination', destinationId);
        const displayName = getDestinationDisplayName(destinationId);
        setDestination(displayName);
      } catch (e) {
        console.log('Could not set destination');
      }
    };

    // Cleanup function
    return () => {
      delete (window as any).setBookingDestination;
    };
  }, []);



  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-50 to-gray-50">
      {/* Hero Section */}
      <div className="relative h-48 overflow-hidden">
        <img
          src="https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black opacity-50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-48 flex items-center justify-between text-white z-10">
          <button
            onClick={() => navigate('travel-main')}
            className="bg-white/20 border border-white/30 text-white hover:bg-white/30 rounded-md px-3 py-1.5 text-sm shadow-md"
          >
            ← Home
          </button>
          <div className="text-center">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
              Plan Your Perfect Trip
            </h1>
            {prefilledDestination && (
              <p className="text-base opacity-90">
                🌍 to {destination || 'your selected destination'}
              </p>
            )}
          </div>
          <div className="w-20" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Multi-step Booking Form */}
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          {/* Progress Bar */}
          <div className="bg-gray-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold ${
                    currentStep >= step 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {currentStep > step ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      <span>{step}</span>
                    )}
                  </div>
                  <div className="ml-3">
                    <div className={`text-sm font-bold ${
                      currentStep >= step ? 'text-blue-600' : 'text-gray-500'
                    }`}>
                      {step === 1 ? '🏨 Trip Details' : step === 2 ? '👤 Personal Info' : '💳 Payment'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {step === 1 ? 'Destination & Dates' : step === 2 ? 'Contact Information' : 'Secure Checkout'}
                    </div>
                  </div>
                  {step < 3 && (
                    <div className="flex-1 mx-6">
                      <div className={`h-1 rounded-full ${
                        currentStep > step ? 'bg-blue-600' : 'bg-gray-300'
                      }`} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <form className="p-10 space-y-8">
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">{error}</h3>
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Trip Details */}
            {currentStep === 1 && (
              <div className="space-y-8">
                <div className="text-center mb-6">
                  <h2 className="text-3xl font-bold text-gray-900 mb-3">
                    Plan Your Dream Trip
                  </h2>
                  <p className="text-base text-gray-600 max-w-lg mx-auto">Tell us about your perfect destination and travel dates</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <MapPin className="h-4 w-4 mr-2 text-blue-600" />
                    Destination
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="e.g., Maldives, Paris, Tokyo, Bali..."
                      className="border border-gray-300 rounded-lg pl-12 py-4 w-full text-lg focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                      Check-in Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="date"
                        value={checkIn}
                        min={minDate}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="border border-gray-300 rounded-lg pl-12 py-4 w-full focus:border-blue-500 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                      Check-out Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="date"
                        value={checkOut}
                        min={minCheckOutDate}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="border border-gray-300 rounded-lg pl-12 py-4 w-full focus:border-blue-500 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <Users className="h-4 w-4 mr-2 text-blue-600" />
                      Number of Guests
                    </label>
                    <div className="relative">
                      <Users className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="border border-gray-300 rounded-lg pl-12 py-4 w-full focus:border-blue-500 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <CreditCard className="h-4 w-4 mr-2 text-blue-600" />
                      Number of Rooms
                    </label>
                    <div className="relative">
                      <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={rooms}
                        onChange={(e) => setRooms(Number(e.target.value))}
                        className="border border-gray-300 rounded-lg pl-12 py-4 w-full focus:border-blue-500 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Personal Information */}
            {currentStep === 2 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">
                    Your Information
                  </h2>
                  <p className="text-lg text-gray-600 max-w-lg mx-auto">We need some details to complete your booking</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <User className="h-4 w-4 mr-2 text-blue-600" />
                      First Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="John"
                        className="border border-gray-300 rounded-lg pl-12 py-4 w-full focus:border-blue-500 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <User className="h-4 w-4 mr-2 text-blue-600" />
                      Last Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Doe"
                        className="border border-gray-300 rounded-lg pl-12 py-4 w-full focus:border-blue-500 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <Mail className="h-4 w-4 mr-2 text-blue-600" />
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john.doe@example.com"
                      className="border border-gray-300 rounded-lg pl-12 py-4 w-full focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <Phone className="h-4 w-4 mr-2 text-blue-600" />
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="border border-gray-300 rounded-lg pl-12 py-4 w-full focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    💭 Special Requests (Optional)
                  </label>
                  <textarea
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Any special requirements or requests..."
                    rows={4}
                    className="border border-gray-300 rounded-lg py-4 px-4 w-full focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            {/* Step 3: Payment Information */}
            {currentStep === 3 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">
                    Secure Payment
                  </h2>
                  <p className="text-lg text-gray-600 max-w-lg mx-auto">Complete your booking with our secure payment system</p>
                </div>

                {/* Booking Summary */}
                <div className="bg-gray-50 rounded-lg p-8 mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6">📋 Booking Summary</h3>
                  <div className="grid md:grid-cols-2 gap-6 text-sm">
                    <div className="space-y-4">
                      <div className="flex justify-between py-3 border-b border-gray-200">
                        <span className="font-medium text-gray-600">🏝️ Destination:</span>
                        <span className="font-bold text-blue-600">{destination}</span>
                      </div>
                      <div className="flex justify-between py-3 border-b border-gray-200">
                        <span className="font-medium text-gray-600">📅 Travel Dates:</span>
                        <span className="font-semibold text-gray-900">{checkIn} to {checkOut}</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between py-3 border-b border-gray-200">
                        <span className="font-medium text-gray-600">👥 Guests:</span>
                        <span className="font-semibold text-gray-900">{guests} {guests === 1 ? 'person' : 'people'}</span>
                      </div>
                      <div className="flex justify-between py-3 border-b border-gray-200">
                        <span className="font-medium text-gray-600">🏨 Rooms:</span>
                        <span className="font-semibold text-gray-900">{rooms} {rooms === 1 ? 'room' : 'rooms'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 p-6 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-bold text-gray-900">💰 Total Amount:</span>
                      <span className="text-3xl font-bold text-blue-600">{formatCurrency(calculateTotal(), userCurrency)}</span>
                    </div>
                    <div className="mt-2 text-xs text-gray-500 text-center">
                      🌍 Showing prices in {userCurrency} for {userCountry}
                    </div>
                  </div>
                </div>

                {/* Razorpay Payment Section */}
                <div className="bg-gray-50 rounded-lg p-8">
                  <div className="flex items-center mb-6">
                    <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center mr-4">
                      <CreditCard className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">🔒 Secure Payment with Razorpay</h3>
                      <p className="text-gray-600 mt-1">Complete your payment securely using Razorpay</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center justify-center">
                      <img src="https://razorpay.com/assets/razorpay-logo.svg" alt="Razorpay" className="h-8" />
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center justify-center">
                      <span className="text-sm font-bold text-blue-600">💳 Cards</span>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center justify-center">
                      <span className="text-sm font-bold text-purple-600">📱 UPI</span>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center justify-center">
                      <span className="text-sm font-bold text-green-600">🏦 NetBanking</span>
                    </div>
                  </div>
                  
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-3">
                        <p className="flex items-center"><span className="text-green-500 mr-2">✓</span> All major credit and debit cards</p>
                        <p className="flex items-center"><span className="text-green-500 mr-2">✓</span> UPI payments (GPay, PhonePe, Paytm)</p>
                      </div>
                      <div className="space-y-3">
                        <p className="flex items-center"><span className="text-green-500 mr-2">✓</span> Net banking from 50+ banks</p>
                        <p className="flex items-center"><span className="text-green-500 mr-2">✓</span> Secure 256-bit SSL encryption</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-center space-x-3 text-gray-600 mt-4">
                  <Shield className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium">Your payment is secured by Razorpay's bank-grade security</span>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t border-gray-200">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="bg-gray-200 text-gray-800 rounded-lg px-6 py-3 text-base hover:bg-gray-300 transition"
                >
                  ← Previous
                </button>
              )}

              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (currentStep === 1) {
                      const validation = validateStep1();
                      setError(validation.error);
                      if (validation.isValid) {
                        setCurrentStep(2);
                      }
                    } else if (currentStep === 2 && validateStep2()) {
                      setCurrentStep(3);
                    }
                  }}
                  disabled={
                    (currentStep === 1 && !validateStep1().isValid) ||
                    (currentStep === 2 && !validateStep2())
                  }
                  className={`px-6 py-3 text-base rounded-lg font-semibold transition ${
                    currentStep === 1 ? 'ml-auto' : ''
                  } ${
                    (currentStep === 1 && !validateStep1()) ||
                    (currentStep === 2 && !validateStep2())
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white shadow-md hover:bg-blue-700'
                  }`}
                >
                  Continue →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!validateStep3() || isSubmitting}
                  className={`px-6 py-3 text-base rounded-lg font-semibold transition ${
                    !validateStep3() || isSubmitting
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-green-600 text-white shadow-md hover:bg-green-700'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin h-5 w-5 mr-2 inline" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Processing...
                    </>
                  ) : (
                    '💳 Pay and Complete Booking'
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
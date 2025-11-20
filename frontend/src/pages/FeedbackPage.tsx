import { useState, useEffect } from 'react';
import { Page } from '../types/navigation';
import { Star, Send, Home, Check } from 'lucide-react';

interface BookingData {
  id: string;
  destination: string;
  checkIn: string;
  checkOut: string;
  totalAmount: string;
  currency: string;
}

interface SimpleFeedbackPageProps {
  navigate: (page: Page) => void;
}

export function SimpleFeedbackPage({ navigate }: SimpleFeedbackPageProps) {
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [rating, setRating] = useState(0);
  const [experience, setExperience] = useState('');
  const [detailedFeedback, setDetailedFeedback] = useState('');
  const [wouldRecommend, setWouldRecommend] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Load booking data from localStorage
  useEffect(() => {
    try {
      const storedBookingData = localStorage.getItem('feedbackBookingData');
      if (storedBookingData) {
        const parsedData = JSON.parse(storedBookingData);
        setBookingData(parsedData);
        localStorage.removeItem('feedbackBookingData');
      }
    } catch (error) {
      console.error('Error loading booking data for feedback:', error);
    }
  }, []);

  const experienceOptions = [
    { value: 'excellent', label: 'Excellent', emoji: '🌟' },
    { value: 'good', label: 'Good', emoji: '😊' },
    { value: 'average', label: 'Average', emoji: '😐' },
    { value: 'poor', label: 'Poor', emoji: '😔' },
    { value: 'terrible', label: 'Terrible', emoji: '😠' }
  ];

  const handleSubmitFeedback = async () => {
    try {
      setError('');
      
      if (!rating || rating < 1 || rating > 5) {
        setError('Please provide a rating (1-5 stars)');
        return;
      }

      if (!experience) {
        setError('Please select your overall experience');
        return;
      }

      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in to submit feedback');
        setTimeout(() => navigate('landing'), 2000);
        return;
      }

      setIsSubmitting(true);

      const feedbackData = {
        bookingId: bookingData?.id || null,
        destination: bookingData?.destination || 'General Feedback',
        overallRating: rating,
        overallExperience: experience,
        detailedFeedback: detailedFeedback || '',
        wouldRecommend: wouldRecommend,
        submittedAt: new Date().toISOString()
      };

      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(feedbackData)
      });

      if (!response.ok) {
        if (response.status === 401) {
          navigate('landing');
          throw new Error('Session expired. Please log in again.');
        }
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to submit feedback');
      }
      
      setIsSubmitted(true);
      
      setTimeout(() => {
        navigate('travel-main');
      }, 3000);
      
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStarRating = (currentRating: number, onRate: (rating: number) => void) => {
    return (
      <div className="flex justify-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onRate(star)}
            className="focus:outline-none hover:scale-110 transition-transform"
          >
            <Star
              className={`h-8 w-8 ${
                star <= currentRating
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="h-8 w-8 text-white" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Thank You!
            </h2>
            
            <p className="text-gray-600 mb-6">
              Your feedback has been submitted successfully and helps us improve our services.
            </p>
            
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <span className="text-sm font-medium text-gray-700">Your Rating:</span>
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-blue-600">({rating}/5)</span>
              </div>
              {bookingData && (
                <p className="text-sm text-gray-600">
                  Feedback for: <span className="font-medium">{bookingData.destination}</span>
                </p>
              )}
            </div>
            
            <p className="text-sm text-gray-500 mb-4">
              Redirecting to homepage in a few seconds...
            </p>
            
            <button
              onClick={() => navigate('travel-main')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Share Your Feedback</h1>
          <button 
            onClick={() => navigate('travel-main')}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
          >
            <Home className="h-4 w-4" />
            Skip
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          {bookingData && (
            <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-gray-900 mb-2">Trip Details</h3>
              <p className="text-gray-600">
                <span className="font-medium">Destination:</span> {bookingData.destination}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Check-in:</span> {new Date(bookingData.checkIn).toLocaleDateString()}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Check-out:</span> {new Date(bookingData.checkOut).toLocaleDateString()}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Total:</span> {bookingData.totalAmount}
              </p>
            </div>
          )}

          <form className="space-y-8">
            {/* Overall Rating */}
            <div className="text-center">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">
                How would you rate your overall experience? *
              </h3>
              {renderStarRating(rating, setRating)}
              <p className="text-sm text-gray-600 mt-2">
                {rating === 0 && 'Please select a rating'}
                {rating === 1 && 'Very Poor'}
                {rating === 2 && 'Poor'}
                {rating === 3 && 'Average'}
                {rating === 4 && 'Good'}
                {rating === 5 && 'Excellent'}
              </p>
            </div>

            {/* Experience Selection */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                How would you describe your experience? *
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {experienceOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setExperience(option.value)}
                    className={`p-4 rounded-lg border-2 transition-colors ${
                      experience === option.value
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    <div className="text-2xl mb-1">{option.emoji}</div>
                    <div className="text-sm font-medium">{option.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Recommendation */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Would you recommend this place to others?
              </h3>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setWouldRecommend(true)}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-colors ${
                    wouldRecommend === true
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  👍 Yes, I'd recommend it
                </button>
                <button
                  type="button"
                  onClick={() => setWouldRecommend(false)}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-colors ${
                    wouldRecommend === false
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  👎 No, needs improvement
                </button>
              </div>
            </div>

            {/* Detailed Feedback */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Tell us more about your experience (Optional)
              </h3>
              <textarea
                value={detailedFeedback}
                onChange={(e) => setDetailedFeedback(e.target.value)}
                placeholder="Share your detailed experience, what you loved, what could be improved..."
                rows={5}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
              <p className="text-sm text-gray-500 mt-2">
                Your detailed feedback helps us improve our services.
              </p>
            </div>

            {/* Submit Button */}
            <div className="text-center pt-4">
              <button
                type="button"
                onClick={handleSubmitFeedback}
                disabled={rating === 0 || !experience || isSubmitting}
                className={`flex items-center justify-center gap-2 px-8 py-3 rounded-lg font-semibold transition-colors ${
                  rating === 0 || !experience || isSubmitting
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Feedback
                  </>
                )}
              </button>
              
              <p className="text-sm text-gray-500 mt-3">
                Your feedback is secure and helps us improve our services
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

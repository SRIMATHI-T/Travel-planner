import { useState, useEffect } from 'react';
import { 
  MessageSquare, Star, ThumbsUp, Eye, Trash2, 
  Check, X, Filter, Search, RefreshCw, Clock
} from 'lucide-react';

interface Feedback {
  _id: string;
  userId: {
    name: string;
    email: string;
  };
  bookingId?: {
    hotelName: string;
    checkIn: string;
    checkOut: string;
  };
  destination: string;
  overallRating: number;
  overallExperience: string;
  serviceRating: number;
  cleanlinessRating: number;
  valueRating: number;
  locationRating: number;
  amenitiesRating: number;
  detailedFeedback: string;
  wouldRecommend: boolean;
  isApproved: boolean;
  submittedAt: string;
  businessResponse?: string;
}

interface FeedbackStats {
  totalFeedback: number;
  averageRating: number;
  approvedCount: number;
  pendingCount: number;
  recommendationCount: number;
  recommendationPercentage: number;
}

export function FeedbackManagement() {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [stats, setStats] = useState<FeedbackStats>({
    totalFeedback: 0,
    averageRating: 0,
    approvedCount: 0,
    pendingCount: 0,
    recommendationCount: 0,
    recommendationPercentage: 0
  });
  const [loading, setLoading] = useState(true);
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'approved' | 'pending'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [businessResponse, setBusinessResponse] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20'
      });
      
      if (filterStatus !== 'all') {
        params.append('status', filterStatus);
      }
      if (searchTerm) {
        params.append('destination', searchTerm);
      }

      const response = await fetch(`http://localhost:5000/api/admin/feedback?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setFeedback(data.feedback);
        setStats(data.stats);
        setTotalPages(data.pagination.totalPages);
      }
    } catch (error) {
      console.error('Error fetching feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, [currentPage, filterStatus, searchTerm]);

  const handleUpdateFeedbackStatus = async (feedbackId: string, isApproved: boolean) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/feedback/${feedbackId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          isApproved,
          businessResponse: businessResponse || undefined
        })
      });

      if (response.ok) {
        fetchFeedback();
        setSelectedFeedback(null);
        setBusinessResponse('');
      }
    } catch (error) {
      console.error('Error updating feedback status:', error);
    }
  };

  const handleDeleteFeedback = async (feedbackId: string) => {
    if (!confirm('Are you sure you want to delete this feedback?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/feedback/${feedbackId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        fetchFeedback();
        setSelectedFeedback(null);
      }
    } catch (error) {
      console.error('Error deleting feedback:', error);
    }
  };

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
        }`}
      />
    ));
  };

  const getExperienceColor = (experience: string) => {
    const colors = {
      excellent: 'bg-green-100 text-green-800',
      good: 'bg-blue-100 text-blue-800',
      average: 'bg-yellow-100 text-yellow-800',
      poor: 'bg-orange-100 text-orange-800',
      terrible: 'bg-red-100 text-red-800'
    };
    return colors[experience as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (loading && feedback.length === 0) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Feedback Management</h1>
          <p className="text-gray-600">Manage user reviews and ratings</p>
        </div>
        <button
          onClick={fetchFeedback}
          disabled={loading}
          className="btn-primary px-4 py-2 flex items-center space-x-2"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Reviews</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalFeedback}</p>
            </div>
            <MessageSquare className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Rating</p>
              <div className="flex items-center space-x-2">
                <p className="text-2xl font-bold text-gray-900">
                  {stats.averageRating.toFixed(1)}
                </p>
                <div className="flex space-x-1">
                  {renderStars(Math.round(stats.averageRating))}
                </div>
              </div>
            </div>
            <Star className="h-8 w-8 text-yellow-500" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Review</p>
              <p className="text-2xl font-bold text-orange-600">{stats.pendingCount}</p>
            </div>
            <Clock className="h-8 w-8 text-orange-600" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Recommendation Rate</p>
              <p className="text-2xl font-bold text-green-600">{stats.recommendationPercentage}%</p>
            </div>
            <ThumbsUp className="h-8 w-8 text-green-600" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="input-primary py-2 text-sm"
              >
                <option value="all">All Reviews</option>
                <option value="pending">Pending Approval</option>
                <option value="approved">Approved</option>
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search by destination..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-primary py-2 text-sm w-64"
            />
          </div>
        </div>
      </div>

      {/* Feedback List */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User & Destination
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating & Experience
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {feedback.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {item.userId.name}
                      </div>
                      <div className="text-sm text-gray-500">{item.userId.email}</div>
                      <div className="text-sm font-medium text-blue-600 mt-1">
                        📍 {item.destination}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="flex space-x-1">
                        {renderStars(item.overallRating)}
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {item.overallRating}/5
                      </span>
                    </div>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getExperienceColor(item.overallExperience)}`}>
                      {item.overallExperience}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col space-y-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        item.isApproved 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {item.isApproved ? 'Approved' : 'Pending'}
                      </span>
                      {item.wouldRecommend && (
                        <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          <ThumbsUp className="h-3 w-3 mr-1" />
                          Recommends
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(item.submittedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedFeedback(item)}
                        className="text-blue-600 hover:text-blue-900"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {!item.isApproved && (
                        <button
                          onClick={() => handleUpdateFeedbackStatus(item._id, true)}
                          className="text-green-600 hover:text-green-900"
                          title="Approve"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      )}
                      {item.isApproved && (
                        <button
                          onClick={() => handleUpdateFeedbackStatus(item._id, false)}
                          className="text-orange-600 hover:text-orange-900"
                          title="Reject"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteFeedback(item._id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="btn-secondary px-3 py-2 text-sm"
              >
                Previous
              </button>
              <span className="text-sm text-gray-700">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="btn-secondary px-3 py-2 text-sm"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Feedback Detail Modal */}
      {selectedFeedback && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Feedback Details</h3>
                <button
                  onClick={() => setSelectedFeedback(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* User and Booking Info */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Customer Information</h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>Name:</strong> {selectedFeedback.userId.name}</p>
                    <p><strong>Email:</strong> {selectedFeedback.userId.email}</p>
                    <p><strong>Destination:</strong> {selectedFeedback.destination}</p>
                    <p><strong>Submitted:</strong> {new Date(selectedFeedback.submittedAt).toLocaleString()}</p>
                  </div>
                </div>

                {selectedFeedback.bookingId && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Booking Information</h4>
                    <div className="space-y-2 text-sm">
                      <p><strong>Hotel:</strong> {selectedFeedback.bookingId.hotelName}</p>
                      <p><strong>Check-in:</strong> {selectedFeedback.bookingId.checkIn}</p>
                      <p><strong>Check-out:</strong> {selectedFeedback.bookingId.checkOut}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Ratings */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Ratings</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Overall Experience</span>
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          {renderStars(selectedFeedback.overallRating)}
                        </div>
                        <span className="text-sm font-medium">{selectedFeedback.overallRating}/5</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Service</span>
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          {renderStars(selectedFeedback.serviceRating)}
                        </div>
                        <span className="text-sm font-medium">{selectedFeedback.serviceRating}/5</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Cleanliness</span>
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          {renderStars(selectedFeedback.cleanlinessRating)}
                        </div>
                        <span className="text-sm font-medium">{selectedFeedback.cleanlinessRating}/5</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Value for Money</span>
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          {renderStars(selectedFeedback.valueRating)}
                        </div>
                        <span className="text-sm font-medium">{selectedFeedback.valueRating}/5</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Location</span>
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          {renderStars(selectedFeedback.locationRating)}
                        </div>
                        <span className="text-sm font-medium">{selectedFeedback.locationRating}/5</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Amenities</span>
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          {renderStars(selectedFeedback.amenitiesRating)}
                        </div>
                        <span className="text-sm font-medium">{selectedFeedback.amenitiesRating}/5</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Feedback */}
              {selectedFeedback.detailedFeedback && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Detailed Feedback</h4>
                  <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700">
                    {selectedFeedback.detailedFeedback}
                  </div>
                </div>
              )}

              {/* Business Response */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Business Response</h4>
                <textarea
                  value={businessResponse || selectedFeedback.businessResponse || ''}
                  onChange={(e) => setBusinessResponse(e.target.value)}
                  placeholder="Write a response to this feedback..."
                  rows={4}
                  className="input-primary w-full resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                    selectedFeedback.isApproved 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {selectedFeedback.isApproved ? 'Approved' : 'Pending Approval'}
                  </span>
                  {selectedFeedback.wouldRecommend && (
                    <span className="inline-flex items-center px-3 py-1 text-sm font-semibold rounded-full bg-blue-100 text-blue-800">
                      <ThumbsUp className="h-4 w-4 mr-1" />
                      Recommends
                    </span>
                  )}
                </div>
                
                <div className="flex items-center space-x-3">
                  {!selectedFeedback.isApproved ? (
                    <button
                      onClick={() => handleUpdateFeedbackStatus(selectedFeedback._id, true)}
                      className="btn-success px-4 py-2 flex items-center space-x-2"
                    >
                      <Check className="h-4 w-4" />
                      <span>Approve</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpdateFeedbackStatus(selectedFeedback._id, false)}
                      className="btn-warning px-4 py-2 flex items-center space-x-2"
                    >
                      <X className="h-4 w-4" />
                      <span>Reject</span>
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteFeedback(selectedFeedback._id)}
                    className="btn-danger px-4 py-2 flex items-center space-x-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

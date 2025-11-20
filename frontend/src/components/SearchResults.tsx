import { useState } from 'react';
import { Search, Star } from 'lucide-react';
import type { Place, PlaceDetails } from '../types/places';

interface SearchResultsProps {
  onViewDetails?: (details: PlaceDetails) => void;
}

export default function SearchResults({ onViewDetails }: SearchResultsProps) {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<PlaceDetails | null>(null);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setError('');
    
    try {
      const response = await fetch(`/api/places/search?query=${encodeURIComponent(query)}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to search places');
      }
      
      if (!data || !Array.isArray(data)) {
        throw new Error('No results found');
      }
      
      setPlaces(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSearching(false);
    }
  };

  const getPlaceDetails = async (placeId: string) => {
    try {
      const response = await fetch(`/api/places/details/${placeId}`);
      if (!response.ok) {
        throw new Error('Failed to get place details');
      }
      const details: PlaceDetails = await response.json();
      setSelectedPlace(details);
      if (onViewDetails) {
        onViewDetails(details);
      }
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Search Input */}
      <div className="max-w-2xl mx-auto relative animate-scale-in delay-300">
        <div className="relative">
          <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 h-6 w-6 text-gray-400 z-10" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search destinations, cities, countries..."
            className="input-primary w-full pl-16 pr-32 py-4 text-lg text-gray-800 placeholder-gray-500 bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg border-0 focus:shadow-xl focus:ring-2 focus:ring-white/30 transition-all duration-300 focus:text-gray-900"
          />
          <button
            onClick={handleSearch}
            disabled={searching || !query.trim()}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white text-base font-semibold rounded-xl disabled:opacity-60 disabled:cursor-not-allowed shadow-md transition-all duration-300"
          >
            {searching ? (
              <span className="flex items-center">
                <svg className="animate-spin h-3 w-3 mr-1" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Searching...
              </span>
            ) : 'Search'}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
          {error}
        </div>
      )}

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {places.map((place) => (
          <div key={place.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
              {place.photo ? (
                <img
                  src={place.photo}
                  alt={place.name}
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const fallback = document.createElement('div');
                    fallback.className = 'flex flex-col items-center justify-center h-full text-gray-400 p-4';
                    fallback.innerHTML = `
                      <svg class="w-12 h-12 mb-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" />
                      </svg>
                      <span class="text-sm">No image available</span>
                    `;
                    target.parentElement?.appendChild(fallback);
                  }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <svg className="w-12 h-12 mb-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">No image available</span>
                </div>
              )}
            </div>
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{place.name}</h3>
              <p className="text-sm text-gray-600 mb-3">{place.address}</p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {place.rating && (
                    <>
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm text-gray-600">
                        {place.rating} ({place.userRatingsTotal} reviews)
                      </span>
                    </>
                  )}
                </div>
                <button
                  onClick={() => getPlaceDetails(place.id)}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  View Details →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Place Details Modal */}
      {selectedPlace && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{selectedPlace.name}</h2>
                <button
                  onClick={() => setSelectedPlace(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>
              
              {selectedPlace.photos && selectedPlace.photos.length > 0 ? (
                <img
                  src={selectedPlace.photos[0]}
                  alt={selectedPlace.name}
                  className="w-full h-64 object-cover rounded mb-4"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-64 bg-gray-200 flex items-center justify-center rounded mb-4">
                  <div className="flex flex-col items-center justify-center text-gray-400">
                    <svg className="w-16 h-16 mb-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                    </svg>
                    <span className="text-lg">No image available</span>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <p className="text-gray-600"><strong>Address:</strong> {selectedPlace.address}</p>
                
                {selectedPlace.phoneNumber && (
                  <p className="text-gray-600"><strong>Phone:</strong> {selectedPlace.phoneNumber}</p>
                )}
                
                {selectedPlace.website && (
                  <p className="text-gray-600">
                    <strong>Website:</strong>{' '}
                    <a
                      href={selectedPlace.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {selectedPlace.website}
                    </a>
                  </p>
                )}

                {selectedPlace.openingHours && selectedPlace.openingHours.length > 0 && (
                  <div>
                    <strong>Opening Hours:</strong>
                    <ul className="mt-2 space-y-1 text-gray-600">
                      {selectedPlace.openingHours.map((hours, index) => (
                        <li key={index}>{hours}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedPlace.reviews && selectedPlace.reviews.length > 0 && (
                  <div>
                    <strong>Reviews:</strong>
                    <div className="mt-2 space-y-4">
                      {selectedPlace.reviews.map((review, index) => (
                        <div key={index} className="border-b pb-4">
                          <div className="flex items-center mb-2">
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            <span className="ml-1 text-sm text-gray-600">
                              {review.rating}/5 by {review.author_name}
                            </span>
                          </div>
                          <p className="text-gray-600 text-sm">{review.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
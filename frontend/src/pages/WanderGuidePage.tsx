import { useState, useEffect } from 'react';
import { Search, MapPin, Star, Users, ArrowLeft, Heart, ExternalLink } from 'lucide-react';

interface WanderGuidePageProps {
  navigate: (page: string, data?: any) => void;
}

interface Place {
  placeId: string;
  name: string;
  address: string;
  rating: number;
  userRatingsTotal: number;
  priceLevel?: number;
  photos: Array<{
    reference: string;
    url: string;
  }>;
  types: string[];
}

export function WanderGuidePage({ navigate }: WanderGuidePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedPlaces, setSavedPlaces] = useState<Set<string>>(new Set());

  // Check URL params for initial search
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const initialQuery = urlParams.get('q');
    if (initialQuery) {
      setSearchQuery(initialQuery);
      handleSearch(null, initialQuery);
    }
    loadSavedPlaces();
  }, []);

  const loadSavedPlaces = () => {
    const saved = localStorage.getItem('savedPlaces');
    if (saved) {
      setSavedPlaces(new Set(JSON.parse(saved)));
    }
  };

  const handleSearch = async (e: React.FormEvent | null, query?: string) => {
    if (e) e.preventDefault();
    const searchTerm = query || searchQuery;
    if (!searchTerm.trim()) return;

    setLoading(true);
    setError('');
    
    try {
      console.log('Searching for:', searchTerm);
      setError('Place search functionality has been removed');
      setPlaces([]);
    } catch (error) {
      console.error('Search error:', error);
      setError('Network error. Please try again.');
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleSavePlace = (placeId: string) => {
    const newSavedPlaces = new Set(savedPlaces);
    
    if (savedPlaces.has(placeId)) {
      newSavedPlaces.delete(placeId);
    } else {
      newSavedPlaces.add(placeId);
    }
    
    setSavedPlaces(newSavedPlaces);
    localStorage.setItem('savedPlaces', JSON.stringify([...newSavedPlaces]));
  };


  const getPriceText = (priceLevel?: number) => {
    if (!priceLevel) return { text: 'Budget Friendly', color: 'text-green-600' };
    const levels = [
      { text: 'Free', color: 'text-green-600' },
      { text: 'Budget', color: 'text-green-600' },
      { text: 'Moderate', color: 'text-yellow-600' },
      { text: 'Expensive', color: 'text-orange-600' },
      { text: 'Very Expensive', color: 'text-red-600' }
    ];
    return levels[priceLevel] || levels[1];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-500 to-red-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('home')}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="flex items-center space-x-2">
                <MapPin className="h-8 w-8" />
                <h1 className="text-3xl font-bold">Wander Guide</h1>
              </div>
            </div>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold mb-2">Where would you like to explore next?</h2>
            <p className="text-red-100">Discover amazing places around the world</p>
          </div>

          {/* Search Box */}
          <form onSubmit={(e) => handleSearch(e)} className="max-w-2xl mx-auto">
            <div className="flex">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for destinations, cities, places..."
                  className="w-full pl-12 pr-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-white focus:border-white transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !searchQuery.trim()}
                className="bg-white text-red-600 px-8 py-3 rounded-r-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Results */}
        {places.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                Search Results {searchQuery && `for "${searchQuery}"`}
              </h3>
              <span className="text-sm text-gray-600">{places.length} places found</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {places.map((place) => {
                const priceInfo = getPriceText(place.priceLevel);
                
                return (
                  <div key={place.placeId} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
                    <div className="relative">
                      {place.photos && place.photos.length > 0 ? (
                        <img
                          src={place.photos[0].url}
                          alt={place.name}
                          className="w-full h-48 object-cover"
                        />
                      ) : (
                        <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                          <MapPin className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      
                      
                      <button
                        onClick={() => toggleSavePlace(place.placeId)}
                        className={`absolute top-3 right-3 p-2 rounded-full transition-colors ${
                          savedPlaces.has(place.placeId)
                            ? 'bg-red-500 text-white'
                            : 'bg-white text-gray-600 hover:text-red-500'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${savedPlaces.has(place.placeId) ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    
                    <div className="p-6">
                      <h4 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">{place.name}</h4>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{place.address}</p>
                      
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          {place.rating > 0 && (
                            <div className="flex items-center">
                              <Star className="h-4 w-4 text-yellow-400 fill-current" />
                              <span className="text-sm font-medium ml-1">{place.rating.toFixed(1)}</span>
                            </div>
                          )}
                          {place.userRatingsTotal > 0 && (
                            <div className="flex items-center text-gray-500">
                              <Users className="h-4 w-4" />
                              <span className="text-xs ml-1">({place.userRatingsTotal})</span>
                            </div>
                          )}
                        </div>
                        <div className={`text-sm font-medium ${priceInfo.color}`}>
                          {priceInfo.text}
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 px-4 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 text-sm font-medium flex items-center justify-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          View Details
                        </button>
                        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                          <ExternalLink className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* No Results */}
        {!loading && searchQuery && places.length === 0 && !error && (
          <div className="text-center py-12">
            <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No places found</h3>
            <p className="text-gray-600 mb-4">
              Try searching for a different location or check the spelling.
            </p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
            <p className="text-gray-600 mt-4">Searching places...</p>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { ArrowLeft, MapPin, Star, Clock, DollarSign, Plane, Calendar, Navigation, Hotel, Utensils, Car, Camera, Users } from 'lucide-react';
import { Page } from '../App';
import L from 'leaflet';
// Fix for default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface DestinationDetailProps {
  navigate: (page: Page, options?: { id?: string; email?: string; isSignup?: boolean }) => void;
  destinationId: string;
}

interface Attraction {
  name: string;
  image: string;
  duration: string;
  coordinates: [number, number];
  price: string;
  description: string;
  category: string;
}

interface DestinationImage {
  url: string;
  title: string;
  description: string;
  category: string;
}

interface DayItinerary {
  day: number;
  title: string;
  attractions: string[];
  meals: string[];
  transport: string;
  cost: number;
}

interface TravelData {
  name: string;
  country: string;
  image: string;
  description: string;
  rating: number;
  coordinates: [number, number];
  attractions: Attraction[];
  gallery: DestinationImage[];
  budget: {
    flights: { from: string; to: string; price: number }[];
    accommodation: { type: string; pricePerNight: number; nights: number }[];
    food: { type: string; pricePerDay: number; days: number }[];
    activities: { name: string; price: number }[];
    transport: { type: string; price: number }[];
    total: number;
  };
  itinerary: DayItinerary[];
  bestTime: string;
  currency: string;
  language: string[];
  timezone: string;
}

export function DestinationDetail({ destinationId, navigate }: DestinationDetailProps) {
  const [selectedAttraction, setSelectedAttraction] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'itinerary' | 'budget' | 'gallery'>('overview');

  // Comprehensive travel data
  const destinationData: Record<string, TravelData> = {
    paris: {
      name: 'Paris',
      country: 'France',
      image: 'https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg',
      description: 'Paris, the City of Light, is one of the most visited cities in the world. Known for its iconic landmarks, world-class museums, romantic atmosphere, and exquisite cuisine.',
      rating: 4.9,
      coordinates: [48.8566, 2.3522],
      attractions: [
        {
          name: 'Eiffel Tower',
          image: 'https://images.pexels.com/photos/1156684/pexels-photo-1156684.jpeg',
          duration: '2-3 hours',
          coordinates: [48.8584, 2.2945],
          price: '€26',
          description: 'Iconic iron tower and symbol of Paris',
          category: 'Landmark'
        },
        {
          name: 'Louvre Museum',
          image: 'https://images.pexels.com/photos/2363/france-landmark-lights-night.jpg',
          duration: '3-4 hours',
          coordinates: [48.8606, 2.3376],
          price: '€17',
          description: 'World\'s largest art museum',
          category: 'Museum'
        },
        {
          name: 'Notre-Dame Cathedral',
          image: 'https://images.pexels.com/photos/1461974/pexels-photo-1461974.jpeg',
          duration: '1-2 hours',
          coordinates: [48.8530, 2.3499],
          price: 'Free',
          description: 'Gothic cathedral masterpiece',
          category: 'Architecture'
        },
        {
          name: 'Arc de Triomphe',
          image: 'https://images.pexels.com/photos/1308940/pexels-photo-1308940.jpeg',
          duration: '1 hour',
          coordinates: [48.8738, 2.2950],
          price: '€13',
          description: 'Triumphal arch at the center of Place Charles de Gaulle',
          category: 'Monument'
        }
      ],
      gallery: [
        {
          url: 'https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg',
          title: 'Seine River at Sunset',
          description: 'Beautiful sunset view over the Seine River with classic Parisian architecture',
          category: 'Scenic'
        },
        {
          url: 'https://images.pexels.com/photos/1156684/pexels-photo-1156684.jpeg',
          title: 'Eiffel Tower at Night',
          description: 'The iconic Eiffel Tower illuminated against the Parisian night sky',
          category: 'Landmark'
        },
        {
          url: 'https://images.pexels.com/photos/2363/france-landmark-lights-night.jpg',
          title: 'Louvre Museum',
          description: 'The magnificent Louvre Museum with its glass pyramid entrance',
          category: 'Culture'
        },
        {
          url: 'https://images.pexels.com/photos/1461974/pexels-photo-1461974.jpeg',
          title: 'Notre-Dame Cathedral',
          description: 'Gothic masterpiece of Notre-Dame Cathedral with intricate architecture',
          category: 'Architecture'
        },
        {
          url: 'https://images.pexels.com/photos/1308940/pexels-photo-1308940.jpeg',
          title: 'Arc de Triomphe',
          description: 'The triumphal arch at the western end of the Champs-Élysées',
          category: 'Monument'
        },
        {
          url: 'https://images.pexels.com/photos/699466/pexels-photo-699466.jpeg',
          title: 'Parisian Cafe Culture',
          description: 'Charming sidewalk cafes that define Parisian lifestyle and culture',
          category: 'Lifestyle'
        },
        {
          url: 'https://images.pexels.com/photos/161901/paris-france-french-161901.jpeg',
          title: 'Montmartre District',
          description: 'The artistic heart of Paris with cobblestone streets and historic charm',
          category: 'Neighborhood'
        },
        {
          url: 'https://images.pexels.com/photos/2363/france-landmark-lights-night.jpg',
          title: 'Seine River Cruise',
          description: 'Romantic evening cruise along the Seine with illuminated landmarks',
          category: 'Experience'
        },
        {
          url: 'https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg',
          title: 'Latin Quarter',
          description: 'Historic Latin Quarter with narrow medieval streets and vibrant atmosphere',
          category: 'Neighborhood'
        },
        {
          url: 'https://images.pexels.com/photos/1461974/pexels-photo-1461974.jpeg',
          title: 'Parisian Gardens',
          description: 'Beautiful Tuileries Garden perfect for a peaceful stroll in the city',
          category: 'Nature'
        }
      ],
      budget: {
        flights: [
          { from: 'New York', to: 'Paris', price: 650 },
          { from: 'London', to: 'Paris', price: 120 },
          { from: 'Tokyo', to: 'Paris', price: 800 }
        ],
        accommodation: [
          { type: 'Budget Hotel', pricePerNight: 80, nights: 5 },
          { type: 'Mid-range Hotel', pricePerNight: 150, nights: 5 },
          { type: 'Luxury Hotel', pricePerNight: 300, nights: 5 }
        ],
        food: [
          { type: 'Street Food/Cafes', pricePerDay: 30, days: 5 },
          { type: 'Restaurants', pricePerDay: 60, days: 5 },
          { type: 'Fine Dining', pricePerDay: 120, days: 5 }
        ],
        activities: [
          { name: 'Museum Pass', price: 50 },
          { name: 'Seine River Cruise', price: 15 },
          { name: 'Walking Tours', price: 25 }
        ],
        transport: [
          { type: 'Metro Pass (5 days)', price: 35 },
          { type: 'Taxi/Uber', price: 80 },
          { type: 'Airport Transfer', price: 40 }
        ],
        total: 1200
      },
      itinerary: [
        {
          day: 1,
          title: 'Classic Paris',
          attractions: ['Eiffel Tower', 'Seine River Walk'],
          meals: ['Café breakfast', 'Bistro lunch', 'French dinner'],
          transport: 'Metro',
          cost: 180
        },
        {
          day: 2,
          title: 'Art & Culture',
          attractions: ['Louvre Museum', 'Tuileries Garden'],
          meals: ['Hotel breakfast', 'Museum café', 'Brasserie dinner'],
          transport: 'Walking',
          cost: 160
        },
        {
          day: 3,
          title: 'Historic Paris',
          attractions: ['Notre-Dame', 'Sainte-Chapelle', 'Latin Quarter'],
          meals: ['Bakery breakfast', 'Crepe lunch', 'Wine bar dinner'],
          transport: 'Metro + Walking',
          cost: 140
        }
      ],
      bestTime: 'April-June, September-October',
      currency: 'EUR (€)',
      language: ['French'],
      timezone: 'CET (UTC+1)'
    },
    tokyo: {
      name: 'Tokyo',
      country: 'Japan',
      image: 'https://images.pexels.com/photos/2614818/pexels-photo-2614818.jpeg',
      description: 'Tokyo is a fascinating blend of ancient traditions and cutting-edge modernity, offering everything from serene temples to bustling districts and incredible cuisine.',
      rating: 4.8,
      coordinates: [35.6762, 139.6503],
      attractions: [
        {
          name: 'Senso-ji Temple',
          image: 'https://images.pexels.com/photos/161251/senso-ji-temple-japan-kyoto-landmark-161251.jpeg',
          duration: '1-2 hours',
          coordinates: [35.7148, 139.7967],
          price: 'Free',
          description: 'Ancient Buddhist temple in Asakusa',
          category: 'Temple'
        },
        {
          name: 'Shibuya Crossing',
          image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg',
          duration: '30 minutes',
          coordinates: [35.6598, 139.7006],
          price: 'Free',
          description: 'World\'s busiest pedestrian crossing',
          category: 'Landmark'
        },
        {
          name: 'Tokyo Skytree',
          image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg',
          duration: '2-3 hours',
          coordinates: [35.7101, 139.8107],
          price: '¥2100',
          description: 'Tallest tower in Japan with stunning views',
          category: 'Observatory'
        },
        {
          name: 'Meiji Shrine',
          image: 'https://images.pexels.com/photos/161251/senso-ji-temple-japan-kyoto-landmark-161251.jpeg',
          duration: '1-2 hours',
          coordinates: [35.6763, 139.6993],
          price: 'Free',
          description: 'Shinto shrine dedicated to Emperor Meiji',
          category: 'Shrine'
        }
      ],
      gallery: [
        {
          url: 'https://images.pexels.com/photos/2614818/pexels-photo-2614818.jpeg',
          title: 'Tokyo Skyline at Dawn',
          description: 'Breathtaking view of Tokyo\'s modern skyline illuminated at sunrise',
          category: 'Scenic'
        },
        {
          url: 'https://images.pexels.com/photos/161251/senso-ji-temple-japan-kyoto-landmark-161251.jpeg',
          title: 'Traditional Temple',
          description: 'Ancient Senso-ji Temple showcasing Japan\'s spiritual heritage',
          category: 'Culture'
        },
        {
          url: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg',
          title: 'Shibuya Crossing',
          description: 'The world\'s busiest pedestrian crossing in the heart of Tokyo',
          category: 'Urban'
        },
        {
          url: 'https://images.pexels.com/photos/2409022/pexels-photo-2409022.jpeg',
          title: 'Bamboo Forest Path',
          description: 'Serene bamboo forest pathway offering tranquility in the city',
          category: 'Nature'
        },
        {
          url: 'https://images.pexels.com/photos/3408744/pexels-photo-3408744.jpeg',
          title: 'Tokyo Street Food',
          description: 'Delicious street food culture with authentic Japanese flavors',
          category: 'Culinary'
        },
        {
          url: 'https://images.pexels.com/photos/2346091/pexels-photo-2346091.jpeg',
          title: 'Neon Night Life',
          description: 'Vibrant neon lights creating Tokyo\'s electric nighttime atmosphere',
          category: 'Nightlife'
        },
        {
          url: 'https://images.pexels.com/photos/1325837/pexels-photo-1325837.jpeg',
          title: 'Cherry Blossoms',
          description: 'Beautiful sakura season transforming the city into pink paradise',
          category: 'Seasonal'
        },
        {
          url: 'https://images.pexels.com/photos/1059078/pexels-photo-1059078.jpeg',
          title: 'Tokyo Bay View',
          description: 'Stunning panoramic view of Tokyo Bay with modern architecture',
          category: 'Architecture'
        },
        {
          url: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg',
          title: 'Traditional Market',
          description: 'Bustling Tsukiji-style market with fresh seafood and local produce',
          category: 'Experience'
        },
        {
          url: 'https://images.pexels.com/photos/2614818/pexels-photo-2614818.jpeg',
          title: 'Modern Tokyo',
          description: 'Futuristic cityscape showcasing Tokyo\'s technological advancement',
          category: 'Modern'
        }
      ],
      budget: {
        flights: [
          { from: 'New York', to: 'Tokyo', price: 1200 },
          { from: 'Los Angeles', to: 'Tokyo', price: 800 },
          { from: 'London', to: 'Tokyo', price: 900 }
        ],
        accommodation: [
          { type: 'Capsule Hotel', pricePerNight: 50, nights: 7 },
          { type: 'Business Hotel', pricePerNight: 120, nights: 7 },
          { type: 'Luxury Hotel', pricePerNight: 250, nights: 7 }
        ],
        food: [
          { type: 'Convenience Store/Ramen', pricePerDay: 25, days: 7 },
          { type: 'Local Restaurants', pricePerDay: 50, days: 7 },
          { type: 'High-end Dining', pricePerDay: 150, days: 7 }
        ],
        activities: [
          { name: 'Temple Visits', price: 0 },
          { name: 'Tokyo Skytree', price: 25 },
          { name: 'Day Trips', price: 100 }
        ],
        transport: [
          { type: '7-day JR Pass', price: 280 },
          { type: 'Local Transport', price: 50 },
          { type: 'Airport Transfer', price: 30 }
        ],
        total: 1500
      },
      itinerary: [
        {
          day: 1,
          title: 'Traditional Tokyo',
          attractions: ['Senso-ji Temple', 'Asakusa District'],
          meals: ['Hotel breakfast', 'Tempura lunch', 'Sushi dinner'],
          transport: 'JR Pass',
          cost: 120
        },
        {
          day: 2,
          title: 'Modern Tokyo',
          attractions: ['Shibuya Crossing', 'Tokyo Skytree'],
          meals: ['Convenience store', 'Ramen lunch', 'Yakitori dinner'],
          transport: 'Metro',
          cost: 100
        },
        {
          day: 3,
          title: 'Cultural Experience',
          attractions: ['Meiji Shrine', 'Harajuku'],
          meals: ['Traditional breakfast', 'Bento lunch', 'Kaiseki dinner'],
          transport: 'JR Line',
          cost: 180
        }
      ],
      bestTime: 'March-May, September-November',
      currency: 'JPY (¥)',
      language: ['Japanese'],
      timezone: 'JST (UTC+9)'
    }
  };

  const destination = destinationData[destinationId] || destinationData.paris;

  // Create polyline between attractions for route visualization
  const routeCoordinates = destination.attractions.map(attraction => attraction.coordinates);

  return (
    <div className="min-h-screen bg-gray-50 animate-fade-in">
      {/* Header with back button */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => navigate('destinations')}
                className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{destination.name}</h1>
                <p className="text-gray-600">{destination.country}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Star className="h-5 w-5 text-yellow-400 fill-current mr-1" />
                <span className="font-semibold">{destination.rating}</span>
              </div>
              <button className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors duration-200">
                Save Trip
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Split Screen Layout */}
      <div className="flex h-[calc(100vh-88px)]">
        {/* Left Side - Travel Information */}
        <div className="w-1/2 overflow-y-auto bg-white">
          <div className="p-6">
            {/* Navigation Tabs */}
            <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors duration-200 ${
                  activeTab === 'overview' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('itinerary')}
                className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors duration-200 ${
                  activeTab === 'itinerary' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Itinerary
              </button>
              <button
                onClick={() => setActiveTab('budget')}
                className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors duration-200 ${
                  activeTab === 'budget' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Budget
              </button>
              <button
                onClick={() => setActiveTab('gallery')}
                className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors duration-200 ${
                  activeTab === 'gallery' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Gallery
              </button>
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Destination Image */}
                <div className="h-48 rounded-xl overflow-hidden">
                  <img
                    src={destination.image}
                    alt={destination.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Description */}
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-3">About {destination.name}</h2>
                  <p className="text-gray-600 leading-relaxed">{destination.description}</p>
                </div>

                {/* Quick Facts */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <Calendar className="h-5 w-5 text-red-600 mr-2" />
                      <span className="font-semibold">Best Time</span>
                    </div>
                    <p className="text-sm text-gray-600">{destination.bestTime}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <DollarSign className="h-5 w-5 text-red-600 mr-2" />
                      <span className="font-semibold">Currency</span>
                    </div>
                    <p className="text-sm text-gray-600">{destination.currency}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <Users className="h-5 w-5 text-red-600 mr-2" />
                      <span className="font-semibold">Language</span>
                    </div>
                    <p className="text-sm text-gray-600">{destination.language.join(', ')}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <Clock className="h-5 w-5 text-red-600 mr-2" />
                      <span className="font-semibold">Timezone</span>
                    </div>
                    <p className="text-sm text-gray-600">{destination.timezone}</p>
                  </div>
                </div>

                {/* Top Attractions */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Top Attractions</h3>
                  <div className="space-y-3">
                    {destination.attractions.map((attraction, index) => (
                      <div
                        key={index}
                        onClick={() => setSelectedAttraction(index)}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                          selectedAttraction === index
                            ? 'border-red-600 bg-red-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-gray-900">{attraction.name}</h4>
                          <span className="text-sm font-medium text-red-600">{attraction.price}</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{attraction.description}</p>
                        <div className="flex justify-between items-center text-sm text-gray-500">
                          <span className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {attraction.duration}
                          </span>
                          <span className="bg-gray-100 px-2 py-1 rounded-full text-xs">
                            {attraction.category}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Itinerary Tab */}
            {activeTab === 'itinerary' && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900">Travel Itinerary</h2>
                {destination.itinerary.map((day, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Day {day.day}: {day.title}
                      </h3>
                      <span className="text-sm font-medium text-green-600">${day.cost}</span>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1 flex items-center">
                          <MapPin className="h-4 w-4 mr-2" />
                          Attractions
                        </h4>
                        <p className="text-sm text-gray-600 ml-6">{day.attractions.join(', ')}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1 flex items-center">
                          <Utensils className="h-4 w-4 mr-2" />
                          Meals
                        </h4>
                        <p className="text-sm text-gray-600 ml-6">{day.meals.join(', ')}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1 flex items-center">
                          <Car className="h-4 w-4 mr-2" />
                          Transport
                        </h4>
                        <p className="text-sm text-gray-600 ml-6">{day.transport}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Budget Tab */}
            {activeTab === 'budget' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6 rounded-xl">
                  <h2 className="text-2xl font-bold mb-2">Trip Budget</h2>
                  <div className="text-3xl font-bold">${destination.budget.total}</div>
                  <p className="opacity-90">Estimated total cost for one person</p>
                </div>

                {/* Flights */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                    <Plane className="h-5 w-5 mr-2" />
                    Flights
                  </h3>
                  <div className="space-y-2">
                    {destination.budget.flights.map((flight, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-900">{flight.from} → {flight.to}</span>
                        <span className="font-semibold">₹{(flight.price * 83).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Accommodation */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                    <Hotel className="h-5 w-5 mr-2" />
                    Accommodation
                  </h3>
                  <div className="space-y-2">
                    {destination.budget.accommodation.map((hotel, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <span className="text-gray-900">{hotel.type}</span>
                          <p className="text-sm text-gray-600">{hotel.nights} nights</p>
                        </div>
                        <span className="font-semibold">₹{(hotel.pricePerNight * hotel.nights * 83).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Food */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                    <Utensils className="h-5 w-5 mr-2" />
                    Food & Dining
                  </h3>
                  <div className="space-y-2">
                    {destination.budget.food.map((food, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <span className="text-gray-900">{food.type}</span>
                          <p className="text-sm text-gray-600">{food.days} days</p>
                        </div>
                        <span className="font-semibold">₹{(food.pricePerDay * food.days * 83).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Activities */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                    <Camera className="h-5 w-5 mr-2" />
                    Activities
                  </h3>
                  <div className="space-y-2">
                    {destination.budget.activities.map((activity, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-900">{activity.name}</span>
                        <span className="font-semibold">₹{(activity.price * 83).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Transport */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                    <Car className="h-5 w-5 mr-2" />
                    Local Transport
                  </h3>
                  <div className="space-y-2">
                    {destination.budget.transport.map((transport, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-900">{transport.type}</span>
                        <span className="font-semibold">₹{(transport.price * 83).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Gallery Tab */}
            {activeTab === 'gallery' && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Explore {destination.name}</h2>
                  <p className="text-gray-600">Discover the beauty and culture through stunning imagery</p>
                </div>

                {/* Image Gallery Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {destination.gallery.map((image, index) => (
                    <div
                      key={index}
                      className="relative group rounded-xl overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300"
                    >
                      <div className="aspect-w-16 aspect-h-12 h-48">
                        <img
                          src={image.url}
                          alt={image.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-end">
                        <div className="p-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <h4 className="font-semibold mb-1">{image.title}</h4>
                          <p className="text-sm opacity-90">{image.description}</p>
                          <span className="inline-block mt-2 px-2 py-1 bg-white bg-opacity-20 rounded-full text-xs">
                            {image.category}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Book Now Section */}
                <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6 rounded-xl text-center">
                  <h3 className="text-xl font-bold mb-2">Ready to Explore {destination.name}?</h3>
                  <p className="mb-4 opacity-90">Turn your travel dreams into reality</p>
                  <button
                    onClick={() => navigate('booking', { id: destinationId })}
                    className="bg-white text-red-600 px-8 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors duration-300 shadow-lg"
                  >
                    Book Your Trip Now
                  </button>
                </div>

                {/* Category Filter Buttons */}
                <div className="flex flex-wrap gap-2 justify-center">
                  {Array.from(new Set(destination.gallery.map(img => img.category))).map((category, index) => (
                    <button
                      key={index}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full hover:bg-red-100 hover:text-red-600 transition-colors duration-200 text-sm"
                      onClick={() => {
                        // Filter functionality can be added here
                      }}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side - Interactive Map */}
        <div className="w-1/2 relative">
          <MapContainer
            center={destination.coordinates}
            zoom={12}
            style={{ height: '100%', width: '100%' }}
            className="z-0"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* Main city marker */}
            <Marker position={destination.coordinates}>
              <Popup>
                <div className="text-center">
                  <h3 className="font-bold">{destination.name}</h3>
                  <p>{destination.country}</p>
                </div>
              </Popup>
            </Marker>

            {/* Attraction markers */}
            {destination.attractions.map((attraction, index) => (
              <Marker key={index} position={attraction.coordinates}>
                <Popup>
                  <div className="text-center">
                    <h4 className="font-bold">{attraction.name}</h4>
                    <p className="text-sm text-gray-600">{attraction.description}</p>
                    <p className="text-sm font-medium text-red-600 mt-1">{attraction.price}</p>
                    <p className="text-xs text-gray-500">{attraction.duration}</p>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Route between attractions */}
            <Polyline
              positions={routeCoordinates}
              color="red"
              weight={3}
              opacity={0.7}
              dashArray="5, 5"
            />
          </MapContainer>

          {/* Map Controls Overlay */}
          <div className="absolute top-4 right-4 z-10 bg-white rounded-lg shadow-lg p-3">
            <h4 className="font-semibold text-gray-900 mb-2">Map Legend</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-600 rounded-full mr-2"></div>
                <span>City Center</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-600 rounded-full mr-2"></div>
                <span>Attractions</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-1 bg-red-600 mr-2" style={{ borderStyle: 'dashed', borderWidth: '1px 0' }}></div>
                <span>Route</span>
              </div>
            </div>
          </div>

          {/* Selected Attraction Info */}
          {destination.attractions[selectedAttraction] && (
            <div className="absolute bottom-4 left-4 right-4 z-10 bg-white rounded-lg shadow-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900">{destination.attractions[selectedAttraction].name}</h4>
                  <p className="text-sm text-gray-600 mb-2">{destination.attractions[selectedAttraction].description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center text-gray-500">
                      <Clock className="h-4 w-4 mr-1" />
                      {destination.attractions[selectedAttraction].duration}
                    </span>
                    <span className="font-medium text-red-600">{destination.attractions[selectedAttraction].price}</span>
                  </div>
                </div>
                <button className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200">
                  <Navigation className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
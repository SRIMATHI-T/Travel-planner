import { useState } from 'react';
import { ArrowLeft, Star, MapPin, Wifi, Car, Coffee, Dumbbell, Waves, Bed, Users, Maximize, Bath, Tv, Shield } from 'lucide-react';
import { Page } from '../App';

interface HotelDetailProps {
  hotelId: string;
  navigate: (page: Page) => void;
}

export function HotelDetail({ hotelId, navigate }: HotelDetailProps) {
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

  // Mock data - in real app this would come from API
  const hotelData: Record<string, any> = {
    'grand-palace-paris': {
      name: 'Grand Palace Hotel Paris',
      location: 'Paris, France',
      images: [
        'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
        'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
        'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg'
      ],
      description: 'Experience the epitome of luxury at the Grand Palace Hotel Paris. Located in the prestigious 1st arrondissement, our hotel offers unparalleled views of the Eiffel Tower and direct access to the city\'s most iconic landmarks.',
      rating: 4.9,
      reviews: 1250,
      price: 350,
      originalPrice: 420,
      amenities: [
        { name: 'Free WiFi', icon: Wifi },
        { name: 'Valet Parking', icon: Car },
        { name: 'Fine Dining', icon: Coffee },
        { name: 'Fitness Center', icon: Dumbbell },
        { name: 'Spa & Wellness', icon: Waves }
      ],
      rooms: [
        {
          id: 'deluxe-room',
          type: 'Deluxe Room',
          price: 350,
          originalPrice: 420,
          size: '35 m²',
          occupancy: '2 guests',
          bedType: 'King Bed',
          image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
          description: 'Elegant room with city views and classic Parisian décor, featuring marble bathroom and premium amenities.',
          amenities: ['Free WiFi', 'Marble Bathroom', 'City View', 'Minibar', 'Safe', 'Air Conditioning'],
          features: ['24/7 Room Service', 'Turndown Service', 'Premium Toiletries', 'Bathrobe & Slippers']
        },
        {
          id: 'tower-suite',
          type: 'Eiffel Tower Suite',
          price: 650,
          originalPrice: 850,
          size: '65 m²',
          occupancy: '4 guests',
          bedType: 'King Bed + Sofa Bed',
          image: 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
          description: 'Spectacular suite with direct Eiffel Tower views, separate living area, and personalized butler service.',
          amenities: ['Eiffel Tower View', 'Separate Living Room', 'Butler Service', 'Premium Minibar', 'Jacuzzi', 'Balcony'],
          features: ['Personal Concierge', 'Champagne Welcome', 'Priority Reservations', 'Luxury Amenities']
        },
        {
          id: 'presidential-suite',
          type: 'Presidential Suite',
          price: 1200,
          originalPrice: 1500,
          size: '120 m²',
          occupancy: '6 guests',
          bedType: 'Master Bedroom + 2 Bedrooms',
          image: 'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg',
          description: 'Ultimate luxury with panoramic Paris views, private dining room, and exclusive access to hotel amenities.',
          amenities: ['Panoramic Views', 'Private Dining Room', 'Master Suite', 'Guest Bedrooms', 'Private Terrace', 'Kitchen'],
          features: ['Dedicated Butler', 'Private Chef Available', 'Limousine Service', 'VIP Airport Transfer']
        }
      ]
    },
    'tokyo-modern-suites': {
      name: 'Tokyo Modern Suites',
      location: 'Tokyo, Japan',
      images: [
        'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
        'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
        'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg'
      ],
      description: 'Modern luxury meets Japanese hospitality at Tokyo Modern Suites. Located in the heart of Shibuya, our hotel provides the perfect base for exploring Tokyo\'s vibrant culture.',
      rating: 4.7,
      reviews: 890,
      price: 280,
      originalPrice: 340,
      amenities: [
        { name: 'Free WiFi', icon: Wifi },
        { name: 'Business Center', icon: Coffee },
        { name: 'Fitness Center', icon: Dumbbell },
        { name: 'Restaurant', icon: Coffee }
      ],
      rooms: [
        {
          id: 'modern-room',
          type: 'Modern Room',
          price: 280,
          originalPrice: 340,
          size: '30 m²',
          occupancy: '2 guests',
          bedType: 'Queen Bed',
          image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
          description: 'Contemporary room with city views, featuring Japanese design elements and high-tech amenities.',
          amenities: ['Free WiFi', 'Japanese Soaking Tub', 'City View', 'Smart TV', 'Tech Panel', 'Minibar'],
          features: ['High-Speed Internet', 'Digital Concierge', 'Japanese Toiletries', 'Yukata Robes']
        },
        {
          id: 'executive-suite',
          type: 'Executive Suite',
          price: 450,
          originalPrice: 580,
          size: '55 m²',
          occupancy: '3 guests',
          bedType: 'King Bed + Daybed',
          image: 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
          description: 'Spacious suite with panoramic Tokyo views, separate living area, and executive lounge access.',
          amenities: ['Panoramic Views', 'Separate Living Area', 'Executive Lounge Access', 'Premium Minibar', 'Work Desk', 'Balcony'],
          features: ['Business Services', 'Priority Check-in', 'Complimentary Breakfast', 'Evening Cocktails']
        },
        {
          id: 'penthouse-suite',
          type: 'Penthouse Suite',
          price: 800,
          originalPrice: 1000,
          size: '90 m²',
          occupancy: '4 guests',
          bedType: 'Master Bedroom + Living Room',
          image: 'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg',
          description: 'Luxurious penthouse with 360-degree Tokyo views, private terrace, and personalized service.',
          amenities: ['360° City Views', 'Private Terrace', 'Master Bedroom', 'Dining Area', 'Kitchen', 'Premium Bar'],
          features: ['Personal Butler', 'Private Elevator Access', 'Helicopter Transfer', 'Exclusive Experiences']
        }
      ]
    },
    'sydney-harbor-resort': {
      name: 'Sydney Harbor Resort',
      location: 'Sydney, Australia',
      images: [
        'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
        'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
        'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg'
      ],
      description: 'Discover luxury redefined at Sydney Harbor Resort, where breathtaking harbor views meet world-class amenities. Located in the heart of Sydney with direct access to the Opera House and Harbor Bridge.',
      rating: 4.9,
      reviews: 2100,
      price: 410,
      originalPrice: 520,
      amenities: [
        { name: 'Free WiFi', icon: Wifi },
        { name: 'Harbor Marina', icon: Waves },
        { name: 'Infinity Pool', icon: Waves },
        { name: 'Award-winning Spa', icon: Waves },
        { name: 'Fine Dining', icon: Coffee }
      ],
      rooms: [
        {
          id: 'harbor-view-room',
          type: 'Harbor View Room',
          price: 410,
          originalPrice: 520,
          size: '40 m²',
          occupancy: '2 guests',
          bedType: 'King Bed',
          image: 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
          description: 'Elegant room with stunning harbor views, featuring premium bedding and marble bathroom with harbor glimpses.',
          amenities: ['Harbor View', 'Marble Bathroom', 'Premium Bedding', 'Minibar', 'Safe', 'Balcony'],
          features: ['Opera House Views', 'Harbor Bridge Views', 'Premium Toiletries', 'Turndown Service']
        },
        {
          id: 'executive-harbor-suite',
          type: 'Executive Harbor Suite',
          price: 680,
          originalPrice: 850,
          size: '70 m²',
          occupancy: '4 guests',
          bedType: 'King Bed + Sofa Bed',
          image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
          description: 'Spacious suite with panoramic harbor views, separate living area, and personalized butler service.',
          amenities: ['Panoramic Harbor Views', 'Separate Living Area', 'Butler Service', 'Premium Bar', 'Jacuzzi', 'Private Balcony'],
          features: ['Personal Butler', 'Priority Dining', 'Spa Access', 'Complimentary Breakfast']
        },
        {
          id: 'presidential-harbor-suite',
          type: 'Presidential Harbor Suite',
          price: 1500,
          originalPrice: 1900,
          size: '150 m²',
          occupancy: '6 guests',
          bedType: 'Master Bedroom + 2 Bedrooms',
          image: 'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg',
          description: 'Ultimate luxury with 360-degree harbor views, private terrace, and dedicated concierge service.',
          amenities: ['360° Harbor Views', 'Private Terrace', 'Master Suite', 'Dining Room', 'Kitchen', 'Wine Cellar'],
          features: ['Personal Concierge', 'Private Chef', 'Yacht Access', 'Helicopter Transfer']
        }
      ]
    },
    'london-heritage-hotel': {
      name: 'London Heritage Hotel',
      location: 'London, England',
      images: [
        'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
        'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
        'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg'
      ],
      description: 'Step into British elegance at London Heritage Hotel, a beautifully restored Victorian mansion in the heart of Mayfair. Experience traditional luxury with modern comforts.',
      rating: 4.7,
      reviews: 1680,
      price: 290,
      originalPrice: 380,
      amenities: [
        { name: 'Free WiFi', icon: Wifi },
        { name: 'Traditional Library', icon: Coffee },
        { name: 'English Garden', icon: Waves },
        { name: 'Afternoon Tea Service', icon: Coffee }
      ],
      rooms: [
        {
          id: 'classic-room',
          type: 'Classic Room',
          price: 290,
          originalPrice: 380,
          size: '32 m²',
          occupancy: '2 guests',
          bedType: 'Queen Bed',
          image: 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
          description: 'Charming room with garden views, featuring period furnishings and modern amenities in Victorian elegance.',
          amenities: ['Garden View', 'Period Furnishings', 'Modern Amenities', 'Marble Bathroom', 'Minibar', 'Safe'],
          features: ['Traditional Décor', 'Modern Comfort', 'Afternoon Tea', 'Library Access']
        },
        {
          id: 'heritage-suite',
          type: 'Heritage Suite',
          price: 480,
          originalPrice: 620,
          size: '60 m²',
          occupancy: '3 guests',
          bedType: 'King Bed + Daybed',
          image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
          description: 'Elegant suite with historic details, separate sitting area, and premium service in authentic Victorian style.',
          amenities: ['Historic Details', 'Separate Sitting Area', 'Premium Service', 'Garden Views', 'Fireplace', 'Antique Furnishings'],
          features: ['Personal Butler', 'Historic Charm', 'Premium Afternoon Tea', 'Concierge Service']
        },
        {
          id: 'royal-suite',
          type: 'Royal Heritage Suite',
          price: 750,
          originalPrice: 950,
          size: '90 m²',
          occupancy: '4 guests',
          bedType: 'Master Bedroom + Living Room',
          image: 'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg',
          description: 'Magnificent suite with royal heritage, private library access, and exclusive garden terrace.',
          amenities: ['Royal Heritage', 'Private Library', 'Garden Terrace', 'Master Bedroom', 'Dining Area', 'Wine Collection'],
          features: ['Royal Treatment', 'Private Garden Access', 'Exclusive Experiences', 'Historical Tours']
        }
      ]
    }
  };

  const hotel = hotelData[hotelId] || hotelData['grand-palace-paris'];

  return (
    <div className="min-h-screen bg-white animate-fade-in">
      {/* Header */}
      <div className="relative h-96 overflow-hidden">
        <img
          src={hotel.images[0]}
          alt={hotel.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black bg-opacity-30"></div>
        <button
          onClick={() => navigate('hotels')}
          className="absolute top-8 left-8 bg-white bg-opacity-90 p-3 rounded-full hover:bg-opacity-100 transition-all duration-300 group"
        >
          <ArrowLeft className="h-6 w-6 text-gray-900 group-hover:text-red-600" />
        </button>
        <div className="absolute bottom-8 left-8 text-white">
          <div className="flex items-center mb-2">
            <MapPin className="h-5 w-5 mr-2" />
            <span className="text-lg">{hotel.location}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{hotel.name}</h1>
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <Star className="h-5 w-5 text-yellow-400 fill-current mr-1" />
              <span className="text-lg font-semibold">{hotel.rating}</span>
              <span className="text-sm opacity-90 ml-1">({hotel.reviews} reviews)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            {/* Room Types Section */}
            <section className="mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Available Room Types</h2>
              <div className="space-y-8">
                {hotel.rooms.map((room: any, index: number) => (
                  <div
                    key={room.id}
                    className={`bg-white border-2 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 ${
                      selectedRoom === room.id ? 'border-red-500 ring-2 ring-red-200' : 'border-gray-200 hover:border-red-300'
                    }`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                      {/* Room Image */}
                      <div className="relative h-64 md:h-80">
                        <img
                          src={room.image}
                          alt={room.type}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                          {room.type}
                        </div>
                        {room.originalPrice && (
                          <div className="absolute top-4 right-4 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                            Save ₹{((room.originalPrice - room.price) * 83).toLocaleString()}
                          </div>
                        )}
                      </div>

                      {/* Room Details */}
                      <div className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">{room.type}</h3>
                            <p className="text-gray-600 text-sm leading-relaxed">{room.description}</p>
                          </div>
                        </div>

                        {/* Room Specs */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                          <div className="flex items-center text-sm text-gray-600">
                            <Maximize className="h-4 w-4 mr-2 text-red-600" />
                            <span>{room.size}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <Users className="h-4 w-4 mr-2 text-red-600" />
                            <span>{room.occupancy}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <Bed className="h-4 w-4 mr-2 text-red-600" />
                            <span>{room.bedType}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <Bath className="h-4 w-4 mr-2 text-red-600" />
                            <span>Private Bathroom</span>
                          </div>
                        </div>

                        {/* Amenities */}
                        <div className="mb-6">
                          <h4 className="font-semibold text-gray-900 mb-3">Room Amenities</h4>
                          <div className="flex flex-wrap gap-2">
                            {room.amenities.slice(0, 4).map((amenity: string, idx: number) => (
                              <span key={idx} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                                {amenity}
                              </span>
                            ))}
                            {room.amenities.length > 4 && (
                              <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs">
                                +{room.amenities.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Features */}
                        <div className="mb-6">
                          <h4 className="font-semibold text-gray-900 mb-3">Special Features</h4>
                          <div className="flex flex-wrap gap-2">
                            {room.features.slice(0, 3).map((feature: string, idx: number) => (
                              <span key={idx} className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-xs">
                                {feature}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Pricing and Book Button */}
                        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                          <div className="flex flex-col">
                            {room.originalPrice && (
                              <span className="text-sm text-gray-400 line-through">
                                ₹{(room.originalPrice * 83).toLocaleString()}/night
                              </span>
                            )}
                            <div className="text-2xl font-bold text-red-600">
                              ₹{(room.price * 83).toLocaleString()}
                              <span className="text-sm text-gray-500 font-normal">/night</span>
                            </div>
                          </div>
                          <button
                            onClick={() => setSelectedRoom(selectedRoom === room.id ? null : room.id)}
                            className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                              selectedRoom === room.id
                                ? 'bg-red-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-600'
                            }`}
                          >
                            {selectedRoom === room.id ? 'Selected' : 'Select Room'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Hotel Description */}
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">About This Hotel</h2>
              <p className="text-lg text-gray-600 leading-relaxed">{hotel.description}</p>
            </section>

            {/* Amenities */}
            <section className="mb-12">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Hotel Amenities</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {hotel.amenities.map((amenity: any, index: number) => (
                  <div key={index} className="flex items-center p-4 bg-gray-50 rounded-lg">
                    <amenity.icon className="h-6 w-6 text-red-600 mr-3" />
                    <span className="font-medium text-gray-900">{amenity.name}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-2xl p-6 sticky top-24">
              <div className="text-center mb-6">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <span className="text-3xl font-bold text-gray-900">₹{(hotel.price * 83).toLocaleString()}</span>
                  <span className="text-lg text-gray-600">/night</span>
                </div>
                {hotel.originalPrice && (
                  <div className="text-gray-500">
                    <span className="line-through">₹{(hotel.originalPrice * 83).toLocaleString()}</span>
                    <span className="ml-2 bg-red-600 text-white px-2 py-1 rounded-full text-sm">
                      Save ₹{((hotel.originalPrice - hotel.price) * 83).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Check-in</label>
                  <input
                    type="date"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Check-out</label>
                  <input
                    type="date"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Guests</label>
                  <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500">
                    <option>1 Adult</option>
                    <option>2 Adults</option>
                    <option>3 Adults</option>
                    <option>4 Adults</option>
                  </select>
                </div>
              </div>

              <button className="w-full bg-red-600 text-white py-4 rounded-xl font-semibold hover:bg-red-700 transition-colors duration-300 mb-4">
                Book Now
              </button>

              <div className="text-center text-sm text-gray-600">
                Free cancellation • No booking fees
              </div>
            </div>

            {/* Room Types */}
            <div className="mt-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Room Types</h3>
              <div className="space-y-4">
                {hotel.rooms.map((room: any, index: number) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-900">{room.type}</h4>
                      <span className="text-lg font-bold text-red-600">₹{(room.price * 83).toLocaleString()}</span>
                    </div>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {room.features.map((feature: string, featureIndex: number) => (
                        <li key={featureIndex}>• {feature}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';
import { ArrowRight, Star, MapPin, Wifi, Car, Coffee, Crown, Briefcase, Palmtree, Gem, Search, Filter } from 'lucide-react';
import { Page } from '../App';

interface HotelsPageProps {
  navigate: (page: Page, options?: { id?: string; email?: string; isSignup?: boolean }) => void;
}

export function HotelsPage({ navigate }: HotelsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDestination, setSelectedDestination] = useState<string>('All Destinations');
  const hotels = [
    // Luxury Hotels
    {
      id: 'grand-palace-paris',
      name: 'Grand Palace Hotel Paris',
      location: 'Paris, France',
      image: 'https://images.pexels.com/photos/1134176/pexels-photo-1134176.jpeg',
      description: 'Luxury hotel in the heart of Paris with stunning views of the Eiffel Tower and world-class amenities.',
      rating: 4.9,
      price: 850,
      originalPrice: 1200,
      amenities: ['Michelin Star Restaurant', 'Butler Service', 'Spa & Wellness', 'Chauffeur Service', 'Private Balcony'],
      category: 'Luxury',
      features: ['24/7 Concierge', 'Marble Bathrooms', 'Egyptian Cotton Linens', 'Champagne Welcome']
    },
    {
      id: 'dubai-luxury-tower',
      name: 'Burj Al Arab Dubai',
      location: 'Dubai, UAE',
      image: 'https://images.pexels.com/photos/2598638/pexels-photo-2598638.jpeg',
      description: 'Ultra-luxury sail-shaped hotel with panoramic views of Dubai\'s skyline and Arabian Gulf.',
      rating: 4.9,
      price: 1200,
      originalPrice: 1800,
      amenities: ['Private Beach', 'Helicopter Landing', 'Rolls-Royce Fleet', 'Personal Butler', 'Gold-plated Fixtures'],
      category: 'Luxury',
      features: ['All-Suite Accommodation', 'Private Beach Club', 'Skyview Bar', 'Submarine Rides']
    },
    {
      id: 'dubai-business-tower',
      name: 'Dubai Business Tower',
      location: 'Dubai, UAE',
      image: 'https://images.pexels.com/photos/2598638/pexels-photo-2598638.jpeg',
      description: 'Modern business hotel in DIFC with state-of-the-art meeting facilities and city connectivity.',
      rating: 4.6,
      price: 420,
      originalPrice: 550,
      amenities: ['Business Center', 'Meeting Rooms', 'DIFC Location', 'High-Speed WiFi', 'Executive Lounge'],
      category: 'Business',
      features: ['Financial District', 'Corporate Services', 'Metro Access', 'Business Excellence']
    },
    {
      id: 'dubai-palm-resort',
      name: 'Dubai Palm Jumeirah Resort',
      location: 'Dubai, UAE',
      image: 'https://images.pexels.com/photos/2598638/pexels-photo-2598638.jpeg',
      description: 'Luxury resort on Palm Jumeirah with private beach, multiple pools, and world-class amenities.',
      rating: 4.8,
      price: 680,
      originalPrice: 850,
      amenities: ['Palm Jumeirah', 'Private Beach', 'Multiple Pools', 'Spa & Wellness', 'Water Sports'],
      category: 'Resort',
      features: ['Iconic Location', 'Beach Paradise', 'Luxury Resort', 'Water Activities']
    },
    {
      id: 'dubai-marina-boutique',
      name: 'Dubai Marina Boutique',
      location: 'Dubai, UAE',
      image: 'https://images.pexels.com/photos/2598638/pexels-photo-2598638.jpeg',
      description: 'Contemporary boutique hotel in Dubai Marina with yacht access and modern amenities.',
      rating: 4.5,
      price: 380,
      originalPrice: 480,
      amenities: ['Marina Views', 'Yacht Access', 'Contemporary Design', 'Rooftop Pool', 'Fine Dining'],
      category: 'Boutique',
      features: ['Marina Lifestyle', 'Yacht Culture', 'Modern Design', 'Waterfront Living']
    },
    {
      id: 'ritz-london',
      name: 'The Ritz London',
      location: 'London, England',
      image: 'https://images.pexels.com/photos/1579253/pexels-photo-1579253.jpeg',
      description: 'Iconic luxury hotel offering traditional British elegance with modern five-star amenities.',
      rating: 4.8,
      price: 750,
      originalPrice: 950,
      amenities: ['Afternoon Tea', 'Michelin Dining', 'Valet Service', 'Luxury Spa', 'Royal Suite'],
      category: 'Luxury',
      features: ['Historic Elegance', 'Royal Connections', 'Fine Art Collection', 'Personal Shopping']
    },

    // Business Hotels
    {
      id: 'tokyo-modern-suites',
      name: 'Tokyo Business Tower',
      location: 'Tokyo, Japan',
      image: 'https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg',
      description: 'Contemporary business hotel in Shibuya with state-of-the-art meeting facilities and executive services.',
      rating: 4.7,
      price: 320,
      originalPrice: 450,
      amenities: ['Business Center', 'Meeting Rooms', 'Executive Lounge', 'High-Speed WiFi', 'Airport Shuttle'],
      category: 'Business',
      features: ['24/7 Business Support', 'Translation Services', 'Video Conferencing', 'Express Check-in']
    },
    {
      id: 'manhattan-executive',
      name: 'Manhattan Executive Hotel',
      location: 'New York, USA',
      image: 'https://images.pexels.com/photos/1838547/pexels-photo-1838547.jpeg',
      description: 'Premium business hotel in Financial District with executive amenities and corporate packages.',
      rating: 4.6,
      price: 380,
      originalPrice: 520,
      amenities: ['Executive Floors', 'Business Lounge', 'Meeting Facilities', 'Fitness Center', 'Express Laundry'],
      category: 'Business',
      features: ['Wall Street Location', 'Corporate Rates', 'Event Spaces', 'Tech Support']
    },
    {
      id: 'singapore-business-hub',
      name: 'Singapore Business Hub',
      location: 'Singapore',
      image: 'https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg',
      description: 'Modern business hotel in CBD with cutting-edge technology and professional services.',
      rating: 4.5,
      price: 280,
      originalPrice: 380,
      amenities: ['Smart Rooms', 'Co-working Spaces', 'Business Concierge', 'Tech Support', 'Airport Express'],
      category: 'Business',
      features: ['Digital Check-in', 'Smart Room Controls', 'Networking Events', 'Corporate Packages']
    },
    // Resort Hotels
    {
      id: 'santorini-sunset-resort',
      name: 'Santorini Sunset Resort',
      location: 'Santorini, Greece',
      image: 'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg',
      description: 'Breathtaking clifftop resort with infinity pools overlooking the Aegean Sea and volcanic caldera.',
      rating: 4.8,
      price: 650,
      originalPrice: 850,
      amenities: ['Infinity Pool', 'Private Beach', 'Spa Treatments', 'Sunset Dining', 'Water Sports'],
      category: 'Resort',
      features: ['Caldera Views', 'Sunset Suites', 'Wine Tasting', 'Helicopter Tours']
    },
    {
      id: 'bali-beachfront-resort',
      name: 'Bali Tropical Paradise Resort',
      location: 'Bali, Indonesia',
      image: 'https://images.pexels.com/photos/1838554/pexels-photo-1838554.jpeg',
      description: 'Luxury beachfront resort surrounded by tropical gardens with traditional Balinese architecture.',
      rating: 4.9,
      price: 480,
      originalPrice: 680,
      amenities: ['Private Beach', 'Spa Village', 'Multiple Pools', 'Cultural Activities', 'Diving Center'],
      category: 'Resort',
      features: ['Balinese Culture', 'Yoga Pavilion', 'Cooking Classes', 'Temple Tours']
    },
    {
      id: 'maldives-overwater-resort',
      name: 'Maldives Overwater Resort',
      location: 'Maldives',
      image: 'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg',
      description: 'Exclusive overwater villas with direct lagoon access and world-class diving experiences.',
      rating: 4.9,
      price: 1100,
      originalPrice: 1500,
      amenities: ['Overwater Villas', 'Private Lagoon', 'Diving Center', 'Spa on Water', 'Seaplane Transfers'],
      category: 'Resort',
      features: ['Glass Floor Panels', 'Private Decks', 'Snorkeling', 'Dolphin Watching']
    },
    {
      id: 'sydney-harbor-resort',
      name: 'Sydney Harbor Resort',
      location: 'Sydney, Australia',
      image: 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
      description: 'Waterfront resort with spectacular harbor views, marina access, and world-class dining.',
      rating: 4.7,
      price: 520,
      originalPrice: 720,
      amenities: ['Harbor Views', 'Private Marina', 'Multiple Restaurants', 'Spa & Wellness', 'Pool Deck'],
      category: 'Resort',
      features: ['Opera House Views', 'Yacht Charters', 'Harbour Bridge Access', 'Fine Dining']
    },
    // Boutique Hotels
    {
      id: 'paris-boutique-marais',
      name: 'Le Marais Boutique Hotel',
      location: 'Paris, France',
      image: 'https://images.pexels.com/photos/1838547/pexels-photo-1838547.jpeg',
      description: 'Intimate boutique hotel in historic Marais district with unique French design and personalized service.',
      rating: 4.6,
      price: 420,
      originalPrice: 580,
      amenities: ['Designer Interiors', 'Artisan Breakfast', 'Personal Concierge', 'Rooftop Terrace', 'Art Gallery'],
      category: 'Boutique',
      features: ['Historic Building', 'Local Art', 'Curated Experiences', 'Intimate Atmosphere']
    },
    {
      id: 'tokyo-design-hotel',
      name: 'Tokyo Design Boutique',
      location: 'Tokyo, Japan',
      image: 'https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg',
      description: 'Contemporary boutique hotel in Harajuku featuring cutting-edge Japanese design and technology.',
      rating: 4.5,
      price: 350,
      originalPrice: 480,
      amenities: ['Smart Rooms', 'Design Gallery', 'Sake Bar', 'Cultural Tours', 'Tech Amenities'],
      category: 'Boutique',
      features: ['Japanese Aesthetics', 'Tech Integration', 'Cultural Immersion', 'Designer Collaboration']
    },
    {
      id: 'istanbul-boutique-palace',
      name: 'Istanbul Heritage Boutique',
      location: 'Istanbul, Turkey',
      image: 'https://images.pexels.com/photos/2373201/pexels-photo-2373201.jpeg',
      description: 'Luxurious boutique hotel in restored Ottoman mansion with Bosphorus views and Turkish hospitality.',
      rating: 4.7,
      price: 280,
      originalPrice: 380,
      amenities: ['Ottoman Architecture', 'Bosphorus Views', 'Turkish Bath', 'Rooftop Restaurant', 'Cultural Tours'],
      category: 'Boutique',
      features: ['Historic Restoration', 'Turkish Culture', 'Personalized Service', 'Authentic Experience']
    },
    {
      id: 'amsterdam-canal-boutique',
      name: 'Amsterdam Canal House Boutique',
      location: 'Amsterdam, Netherlands',
      image: 'https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg',
      description: 'Charming boutique hotel in 17th-century canal house with authentic Dutch character and modern luxury.',
      rating: 4.4,
      price: 320,
      originalPrice: 420,
      amenities: ['Canal Views', 'Historic Architecture', 'Bike Rentals', 'Local Experiences', 'Artisan Breakfast'],
      category: 'Boutique',
      features: ['Historic Charm', 'Canal Location', 'Dutch Heritage', 'Intimate Setting']
    },

    // Rome, Italy Hotels
    {
      id: 'rome-luxury-palazzo',
      name: 'Rome Luxury Palazzo',
      location: 'Rome, Italy',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Magnificent palazzo near the Colosseum with Renaissance architecture and world-class amenities.',
      rating: 4.8,
      price: 680,
      originalPrice: 850,
      amenities: ['Colosseum Views', 'Renaissance Architecture', 'Michelin Dining', 'Spa & Wellness', 'Rooftop Terrace'],
      category: 'Luxury',
      features: ['Historic Palazzo', 'Art Collection', 'Personal Butler', 'VIP Access']
    },
    {
      id: 'rome-business-center',
      name: 'Rome Business Center Hotel',
      location: 'Rome, Italy',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Modern business hotel near Termini Station with excellent conference facilities and city access.',
      rating: 4.5,
      price: 280,
      originalPrice: 350,
      amenities: ['Business Center', 'Meeting Rooms', 'High-Speed WiFi', 'Airport Shuttle', 'Executive Lounge'],
      category: 'Business',
      features: ['Central Location', 'Conference Facilities', 'Express Services', 'Corporate Rates']
    },
    {
      id: 'rome-trastevere-boutique',
      name: 'Rome Trastevere Boutique',
      location: 'Rome, Italy',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Charming boutique hotel in historic Trastevere with cobblestone streets and authentic Roman atmosphere.',
      rating: 4.6,
      price: 320,
      originalPrice: 420,
      amenities: ['Trastevere Location', 'Historic Charm', 'Rooftop Terrace', 'Local Cuisine', 'Walking Tours'],
      category: 'Boutique',
      features: ['Historic District', 'Authentic Rome', 'Local Culture', 'Cobblestone Streets']
    },
    {
      id: 'rome-villa-resort',
      name: 'Rome Villa Resort',
      location: 'Rome, Italy',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Luxury villa resort on the outskirts of Rome with gardens, spa, and easy access to city center.',
      rating: 4.7,
      price: 480,
      originalPrice: 620,
      amenities: ['Villa Gardens', 'Spa & Wellness', 'City Access', 'Fine Dining', 'Cultural Tours'],
      category: 'Resort',
      features: ['Villa Luxury', 'Garden Paradise', 'Spa Retreat', 'Cultural Access']
    },

    // Barcelona, Spain Hotels
    {
      id: 'barcelona-beach-resort',
      name: 'Barcelona Beach Resort',
      location: 'Barcelona, Spain',
      image: 'https://images.pexels.com/photos/1388030/pexels-photo-1388030.jpeg',
      description: 'Beachfront resort with Mediterranean views, spa facilities, and easy access to Gaudí attractions.',
      rating: 4.7,
      price: 450,
      originalPrice: 580,
      amenities: ['Beach Access', 'Mediterranean Views', 'Spa & Wellness', 'Multiple Pools', 'Gaudí Tours'],
      category: 'Resort',
      features: ['Beachfront Location', 'Cultural Tours', 'Wellness Center', 'Family Friendly']
    },
    {
      id: 'barcelona-gothic-boutique',
      name: 'Barcelona Gothic Quarter Boutique',
      location: 'Barcelona, Spain',
      image: 'https://images.pexels.com/photos/1388030/pexels-photo-1388030.jpeg',
      description: 'Stylish boutique hotel in the heart of Gothic Quarter with contemporary design and historic charm.',
      rating: 4.4,
      price: 320,
      originalPrice: 420,
      amenities: ['Gothic Quarter Location', 'Contemporary Design', 'Rooftop Bar', 'Local Art', 'Walking Tours'],
      category: 'Boutique',
      features: ['Historic Location', 'Modern Design', 'Cultural Immersion', 'Artistic Atmosphere']
    },

    // Cape Town, South Africa Hotels
    {
      id: 'cape-town-mountain-luxury',
      name: 'Cape Town Table Mountain Luxury',
      location: 'Cape Town, South Africa',
      image: 'https://images.pexels.com/photos/1450360/pexels-photo-1450360.jpeg',
      description: 'Luxury hotel with stunning Table Mountain views, wine cellar, and safari tour arrangements.',
      rating: 4.9,
      price: 520,
      originalPrice: 680,
      amenities: ['Table Mountain Views', 'Wine Cellar', 'Safari Tours', 'Spa & Wellness', 'Fine Dining'],
      category: 'Luxury',
      features: ['Mountain Views', 'Wine Experiences', 'Safari Access', 'Luxury Service']
    },
    {
      id: 'cape-town-waterfront-resort',
      name: 'Cape Town V&A Waterfront Resort',
      location: 'Cape Town, South Africa',
      image: 'https://images.pexels.com/photos/1450360/pexels-photo-1450360.jpeg',
      description: 'Waterfront resort with harbor views, multiple restaurants, and easy access to attractions.',
      rating: 4.6,
      price: 380,
      originalPrice: 480,
      amenities: ['Harbor Views', 'Multiple Restaurants', 'Shopping Access', 'Aquarium Tours', 'Boat Trips'],
      category: 'Resort',
      features: ['Waterfront Location', 'Entertainment Hub', 'Family Activities', 'Shopping Access']
    },

    // Rio de Janeiro, Brazil Hotels
    {
      id: 'rio-copacabana-luxury',
      name: 'Rio Copacabana Palace',
      location: 'Rio de Janeiro, Brazil',
      image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
      description: 'Iconic luxury hotel on Copacabana Beach with Art Deco elegance and world-class service.',
      rating: 4.8,
      price: 580,
      originalPrice: 750,
      amenities: ['Copacabana Beach', 'Art Deco Design', 'Michelin Dining', 'Spa & Wellness', 'Rooftop Pool'],
      category: 'Luxury',
      features: ['Beachfront Luxury', 'Historic Elegance', 'Celebrity Clientele', 'Exclusive Access']
    },
    {
      id: 'rio-ipanema-resort',
      name: 'Rio Ipanema Beach Resort',
      location: 'Rio de Janeiro, Brazil',
      image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg',
      description: 'Beachfront resort on famous Ipanema Beach with carnival-themed suites and Brazilian culture.',
      rating: 4.6,
      price: 420,
      originalPrice: 550,
      amenities: ['Ipanema Beach', 'Carnival Suites', 'Brazilian Culture', 'Beach Activities', 'Samba Lounge'],
      category: 'Resort',
      features: ['Beach Paradise', 'Cultural Experience', 'Carnival Spirit', 'Local Immersion']
    },

    // Maldives Hotels
    {
      id: 'maldives-overwater-luxury',
      name: 'Maldives Overwater Paradise',
      location: 'Maldives',
      image: 'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg',
      description: 'Ultimate luxury with overwater villas, private lagoons, and world-class diving experiences.',
      rating: 4.9,
      price: 1200,
      originalPrice: 1500,
      amenities: ['Overwater Villas', 'Private Lagoon', 'World-Class Diving', 'Spa on Water', 'Seaplane Access'],
      category: 'Luxury',
      features: ['Overwater Living', 'Marine Paradise', 'Ultimate Privacy', 'Underwater Restaurant']
    },
    {
      id: 'maldives-island-resort',
      name: 'Maldives Tropical Island Resort',
      location: 'Maldives',
      image: 'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg',
      description: 'All-inclusive island resort with pristine beaches, coral reefs, and luxury amenities.',
      rating: 4.7,
      price: 850,
      originalPrice: 1100,
      amenities: ['All-Inclusive', 'Pristine Beaches', 'Coral Reefs', 'Water Sports', 'Sunset Cruises'],
      category: 'Resort',
      features: ['Island Paradise', 'All-Inclusive Luxury', 'Marine Activities', 'Romantic Setting']
    },

    // Machu Picchu, Peru Hotels
    {
      id: 'machu-picchu-luxury-lodge',
      name: 'Machu Picchu Sanctuary Lodge',
      location: 'Machu Picchu, Peru',
      image: 'https://images.pexels.com/photos/2356045/pexels-photo-2356045.jpeg',
      description: 'Exclusive luxury lodge at the entrance to Machu Picchu with unparalleled access to the ancient citadel.',
      rating: 4.8,
      price: 950,
      originalPrice: 1200,
      amenities: ['Machu Picchu Access', 'Mountain Views', 'Luxury Service', 'Cultural Tours', 'Fine Dining'],
      category: 'Luxury',
      features: ['Exclusive Location', 'Ancient Wonder Access', 'Cultural Immersion', 'Mountain Luxury']
    },
    {
      id: 'cusco-boutique-hotel',
      name: 'Cusco Sacred Valley Boutique',
      location: 'Machu Picchu, Peru',
      image: 'https://images.pexels.com/photos/2356045/pexels-photo-2356045.jpeg',
      description: 'Charming boutique hotel in Sacred Valley with traditional Andean architecture and modern comfort.',
      rating: 4.5,
      price: 280,
      originalPrice: 350,
      amenities: ['Sacred Valley Views', 'Andean Architecture', 'Cultural Activities', 'Local Cuisine', 'Hiking Tours'],
      category: 'Boutique',
      features: ['Andean Culture', 'Sacred Valley', 'Traditional Design', 'Adventure Base']
    },

    // Marrakech, Morocco Hotels
    {
      id: 'marrakech-riad-luxury',
      name: 'Marrakech Royal Riad',
      location: 'Marrakech, Morocco',
      image: 'https://images.pexels.com/photos/2373201/pexels-photo-2373201.jpeg',
      description: 'Luxurious riad in the medina with traditional Moroccan architecture and modern amenities.',
      rating: 4.7,
      price: 420,
      originalPrice: 550,
      amenities: ['Traditional Riad', 'Medina Location', 'Moroccan Spa', 'Rooftop Terrace', 'Cultural Tours'],
      category: 'Luxury',
      features: ['Authentic Riad', 'Medina Experience', 'Moroccan Luxury', 'Cultural Heritage']
    },
    {
      id: 'marrakech-desert-resort',
      name: 'Marrakech Desert Resort',
      location: 'Marrakech, Morocco',
      image: 'https://images.pexels.com/photos/2373201/pexels-photo-2373201.jpeg',
      description: 'Desert resort with luxury tents, camel treks, and authentic Berber experiences.',
      rating: 4.6,
      price: 380,
      originalPrice: 480,
      amenities: ['Luxury Tents', 'Desert Experience', 'Camel Treks', 'Berber Culture', 'Stargazing'],
      category: 'Resort',
      features: ['Desert Adventure', 'Glamping Luxury', 'Cultural Immersion', 'Unique Experience']
    },

    // Reykjavik, Iceland Hotels
    {
      id: 'reykjavik-northern-lights-hotel',
      name: 'Reykjavik Northern Lights Hotel',
      location: 'Reykjavik, Iceland',
      image: 'https://images.pexels.com/photos/1586298/pexels-photo-1586298.jpeg',
      description: 'Modern hotel with Northern Lights viewing, geothermal spa, and glacier tour arrangements.',
      rating: 4.6,
      price: 380,
      originalPrice: 480,
      amenities: ['Northern Lights Viewing', 'Geothermal Spa', 'Glacier Tours', 'Modern Design', 'Local Cuisine'],
      category: 'Business',
      features: ['Aurora Views', 'Geothermal Wellness', 'Adventure Access', 'Nordic Design']
    },
    {
      id: 'iceland-blue-lagoon-resort',
      name: 'Iceland Blue Lagoon Resort',
      location: 'Reykjavik, Iceland',
      image: 'https://images.pexels.com/photos/1586298/pexels-photo-1586298.jpeg',
      description: 'Luxury resort near Blue Lagoon with geothermal pools, spa treatments, and volcanic landscapes.',
      rating: 4.8,
      price: 650,
      originalPrice: 820,
      amenities: ['Blue Lagoon Access', 'Geothermal Pools', 'Volcanic Views', 'Spa Treatments', 'Fine Dining'],
      category: 'Resort',
      features: ['Geothermal Paradise', 'Volcanic Landscape', 'Wellness Focus', 'Natural Wonder']
    },

    // Cairo, Egypt Hotels
    {
      id: 'cairo-pyramid-luxury',
      name: 'Cairo Pyramid View Luxury',
      location: 'Cairo, Egypt',
      image: 'https://images.pexels.com/photos/2373201/pexels-photo-2373201.jpeg',
      description: 'Luxury hotel with direct pyramid views, Egyptian museum access, and world-class amenities.',
      rating: 4.7,
      price: 480,
      originalPrice: 620,
      amenities: ['Pyramid Views', 'Egyptian Museum Access', 'Luxury Service', 'Cultural Tours', 'Fine Dining'],
      category: 'Luxury',
      features: ['Pyramid Views', 'Ancient Wonder Access', 'Egyptian Heritage', 'Luxury Comfort']
    },
    {
      id: 'cairo-nile-boutique',
      name: 'Cairo Nile Boutique Hotel',
      location: 'Cairo, Egypt',
      image: 'https://images.pexels.com/photos/2373201/pexels-photo-2373201.jpeg',
      description: 'Boutique hotel on the Nile with traditional Egyptian décor and modern comfort.',
      rating: 4.4,
      price: 220,
      originalPrice: 280,
      amenities: ['Nile Views', 'Egyptian Décor', 'Cultural Activities', 'Local Cuisine', 'Boat Tours'],
      category: 'Boutique',
      features: ['Nile Location', 'Egyptian Culture', 'Traditional Design', 'River Views']
    },

    // Prague, Czech Republic Hotels
    {
      id: 'prague-castle-luxury',
      name: 'Prague Castle View Luxury',
      location: 'Prague, Czech Republic',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Luxury hotel with Prague Castle views, historic architecture, and world-class amenities.',
      rating: 4.8,
      price: 420,
      originalPrice: 550,
      amenities: ['Castle Views', 'Historic Architecture', 'Luxury Service', 'Cultural Tours', 'Fine Dining'],
      category: 'Luxury',
      features: ['Castle Views', 'Historic Charm', 'European Elegance', 'Cultural Heritage']
    },
    {
      id: 'prague-old-town-boutique',
      name: 'Prague Old Town Boutique',
      location: 'Prague, Czech Republic',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Charming boutique hotel in Old Town Square with medieval architecture and modern comfort.',
      rating: 4.5,
      price: 280,
      originalPrice: 350,
      amenities: ['Old Town Location', 'Medieval Architecture', 'Cultural Activities', 'Local Cuisine', 'Walking Tours'],
      category: 'Boutique',
      features: ['Medieval Charm', 'Historic Location', 'Cultural Immersion', 'Authentic Experience']
    },

    // Banff, Canada Hotels
    {
      id: 'banff-mountain-luxury',
      name: 'Banff Mountain Lodge Luxury',
      location: 'Banff, Canada',
      image: 'https://images.pexels.com/photos/1586298/pexels-photo-1586298.jpeg',
      description: 'Luxury mountain lodge with stunning Rocky Mountain views and world-class ski access.',
      rating: 4.9,
      price: 680,
      originalPrice: 850,
      amenities: ['Mountain Views', 'Ski Access', 'Luxury Service', 'Spa & Wellness', 'Fine Dining'],
      category: 'Luxury',
      features: ['Mountain Paradise', 'Ski Resort Access', 'Alpine Luxury', 'Natural Beauty']
    },
    {
      id: 'banff-lake-louise-resort',
      name: 'Banff Lake Louise Resort',
      location: 'Banff, Canada',
      image: 'https://images.pexels.com/photos/1586298/pexels-photo-1586298.jpeg',
      description: 'Mountain resort on Lake Louise with outdoor activities, spa facilities, and breathtaking views.',
      rating: 4.7,
      price: 520,
      originalPrice: 680,
      amenities: ['Lake Louise Views', 'Outdoor Activities', 'Spa & Wellness', 'Mountain Adventures', 'Wildlife Tours'],
      category: 'Resort',
      features: ['Lake Paradise', 'Adventure Hub', 'Natural Wonder', 'Outdoor Activities']
    },

    // Phuket, Thailand Hotels
    {
      id: 'phuket-beach-luxury',
      name: 'Phuket Beach Luxury Resort',
      location: 'Phuket, Thailand',
      image: 'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg',
      description: 'Luxury beachfront resort with private beach, Thai spa, and world-class dining.',
      rating: 4.8,
      price: 450,
      originalPrice: 580,
      amenities: ['Private Beach', 'Thai Spa', 'World-Class Dining', 'Water Sports', 'Cultural Tours'],
      category: 'Luxury',
      features: ['Beachfront Paradise', 'Thai Hospitality', 'Tropical Luxury', 'Cultural Experience']
    },
    {
      id: 'phuket-island-resort',
      name: 'Phuket Tropical Island Resort',
      location: 'Phuket, Thailand',
      image: 'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg',
      description: 'All-inclusive island resort with multiple pools, Thai cuisine, and island hopping tours.',
      rating: 4.6,
      price: 320,
      originalPrice: 420,
      amenities: ['All-Inclusive', 'Multiple Pools', 'Thai Cuisine', 'Island Tours', 'Snorkeling'],
      category: 'Resort',
      features: ['Island Paradise', 'All-Inclusive Fun', 'Thai Culture', 'Water Activities']
    },

    // Buenos Aires, Argentina Hotels
    {
      id: 'buenos-aires-tango-luxury',
      name: 'Buenos Aires Tango Palace',
      location: 'Buenos Aires, Argentina',
      image: 'https://images.pexels.com/photos/1388030/pexels-photo-1388030.jpeg',
      description: 'Luxury hotel in Palermo with tango shows, Argentine cuisine, and elegant European architecture.',
      rating: 4.7,
      price: 380,
      originalPrice: 480,
      amenities: ['Tango Shows', 'Argentine Cuisine', 'European Architecture', 'Cultural Tours', 'Wine Tastings'],
      category: 'Luxury',
      features: ['Tango Culture', 'European Elegance', 'Cultural Immersion', 'Wine Experience']
    },
    {
      id: 'buenos-aires-boutique',
      name: 'Buenos Aires San Telmo Boutique',
      location: 'Buenos Aires, Argentina',
      image: 'https://images.pexels.com/photos/1388030/pexels-photo-1388030.jpeg',
      description: 'Boutique hotel in historic San Telmo with colonial architecture and modern amenities.',
      rating: 4.4,
      price: 220,
      originalPrice: 280,
      amenities: ['Colonial Architecture', 'Historic Location', 'Cultural Activities', 'Local Cuisine', 'Art Galleries'],
      category: 'Boutique',
      features: ['Historic Charm', 'Colonial Heritage', 'Art District', 'Cultural Hub']
    },

    // Zurich, Switzerland Hotels
    {
      id: 'zurich-lake-luxury',
      name: 'Zurich Lake Luxury Hotel',
      location: 'Zurich, Switzerland',
      image: 'https://images.pexels.com/photos/1586298/pexels-photo-1586298.jpeg',
      description: 'Luxury hotel on Lake Zurich with Alpine views, Swiss hospitality, and world-class amenities.',
      rating: 4.8,
      price: 650,
      originalPrice: 820,
      amenities: ['Lake Views', 'Alpine Scenery', 'Swiss Hospitality', 'Luxury Service', 'Fine Dining'],
      category: 'Luxury',
      features: ['Lake Paradise', 'Alpine Beauty', 'Swiss Excellence', 'Mountain Access']
    },
    {
      id: 'zurich-business-center',
      name: 'Zurich Business Center Hotel',
      location: 'Zurich, Switzerland',
      image: 'https://images.pexels.com/photos/1586298/pexels-photo-1586298.jpeg',
      description: 'Modern business hotel in financial district with conference facilities and city access.',
      rating: 4.6,
      price: 420,
      originalPrice: 550,
      amenities: ['Business Center', 'Conference Facilities', 'Financial District', 'High-Speed WiFi', 'Executive Lounge'],
      category: 'Business',
      features: ['Financial Hub', 'Business Excellence', 'Swiss Efficiency', 'Corporate Services']
    },

    // Mumbai, India Hotels
    {
      id: 'mumbai-taj-luxury',
      name: 'Mumbai Heritage Taj Hotel',
      location: 'Mumbai, India',
      image: 'https://images.pexels.com/photos/2373201/pexels-photo-2373201.jpeg',
      description: 'Iconic luxury hotel overlooking Gateway of India with colonial architecture and modern amenities.',
      rating: 4.7,
      price: 320,
      originalPrice: 420,
      amenities: ['Gateway Views', 'Colonial Architecture', 'Indian Hospitality', 'Cultural Tours', 'Spa & Wellness'],
      category: 'Luxury',
      features: ['Historic Icon', 'Gateway Location', 'Colonial Elegance', 'Indian Heritage']
    },
    {
      id: 'mumbai-business-tower',
      name: 'Mumbai Business Tower',
      location: 'Mumbai, India',
      image: 'https://images.pexels.com/photos/2373201/pexels-photo-2373201.jpeg',
      description: 'Modern business hotel in Bandra-Kurla Complex with corporate facilities and city connectivity.',
      rating: 4.5,
      price: 180,
      originalPrice: 240,
      amenities: ['Business Complex', 'Corporate Facilities', 'City Connectivity', 'Modern Amenities', 'Conference Rooms'],
      category: 'Business',
      features: ['Business Hub', 'Modern Efficiency', 'Corporate Excellence', 'City Access']
    },

    // Lisbon, Portugal Hotels
    {
      id: 'lisbon-historic-luxury',
      name: 'Lisbon Historic Luxury Hotel',
      location: 'Lisbon, Portugal',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Luxury hotel in historic Alfama district with Tagus River views and Portuguese elegance.',
      rating: 4.6,
      price: 380,
      originalPrice: 480,
      amenities: ['River Views', 'Historic Location', 'Portuguese Elegance', 'Cultural Tours', 'Fine Dining'],
      category: 'Luxury',
      features: ['Historic Charm', 'River Views', 'Portuguese Culture', 'Elegant Design']
    },
    {
      id: 'lisbon-tram-boutique',
      name: 'Lisbon Tram 28 Boutique',
      location: 'Lisbon, Portugal',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Charming boutique hotel near Tram 28 route with traditional tiles and modern comfort.',
      rating: 4.4,
      price: 220,
      originalPrice: 280,
      amenities: ['Traditional Tiles', 'Tram Access', 'Cultural Activities', 'Local Cuisine', 'Walking Tours'],
      category: 'Boutique',
      features: ['Traditional Design', 'Cultural Access', 'Local Experience', 'Historic Routes']
    },

    // Seoul, South Korea Hotels
    {
      id: 'seoul-gangnam-luxury',
      name: 'Seoul Gangnam Luxury Tower',
      location: 'Seoul, South Korea',
      image: 'https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg',
      description: 'Ultra-modern luxury hotel in Gangnam with city views, Korean spa, and high-tech amenities.',
      rating: 4.8,
      price: 480,
      originalPrice: 620,
      amenities: ['City Views', 'Korean Spa', 'High-Tech Amenities', 'K-Culture Tours', 'Fine Dining'],
      category: 'Luxury',
      features: ['Modern Luxury', 'K-Culture', 'Tech Innovation', 'City Skyline']
    },
    {
      id: 'seoul-hanok-boutique',
      name: 'Seoul Traditional Hanok Boutique',
      location: 'Seoul, South Korea',
      image: 'https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg',
      description: 'Traditional hanok-style boutique hotel in Bukchon with Korean architecture and modern amenities.',
      rating: 4.5,
      price: 280,
      originalPrice: 350,
      amenities: ['Hanok Architecture', 'Traditional Design', 'Cultural Activities', 'Korean Cuisine', 'Palace Tours'],
      category: 'Boutique',
      features: ['Traditional Korea', 'Hanok Experience', 'Cultural Heritage', 'Authentic Design']
    },

    // Vancouver, Canada Hotels
    {
      id: 'vancouver-harbor-luxury',
      name: 'Vancouver Harbor Luxury Hotel',
      location: 'Vancouver, Canada',
      image: 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
      description: 'Luxury hotel with harbor views, mountain backdrop, and access to Stanley Park.',
      rating: 4.7,
      price: 520,
      originalPrice: 680,
      amenities: ['Harbor Views', 'Mountain Backdrop', 'Stanley Park Access', 'Luxury Service', 'Fine Dining'],
      category: 'Luxury',
      features: ['Harbor Paradise', 'Mountain Views', 'Park Access', 'Natural Beauty']
    },
    {
      id: 'vancouver-mountain-resort',
      name: 'Vancouver Mountain Resort',
      location: 'Vancouver, Canada',
      image: 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
      description: 'Mountain resort with ski access, outdoor activities, and breathtaking Pacific views.',
      rating: 4.6,
      price: 380,
      originalPrice: 480,
      amenities: ['Ski Access', 'Outdoor Activities', 'Pacific Views', 'Mountain Adventures', 'Spa & Wellness'],
      category: 'Resort',
      features: ['Mountain Adventure', 'Ski Resort', 'Pacific Beauty', 'Outdoor Paradise']
    },

    // Stockholm, Sweden Hotels
    {
      id: 'stockholm-gamla-stan-luxury',
      name: 'Stockholm Gamla Stan Luxury',
      location: 'Stockholm, Sweden',
      image: 'https://images.pexels.com/photos/1139556/pexels-photo-1139556.jpeg',
      description: 'Luxury hotel in Old Town with medieval architecture, Nordic design, and archipelago views.',
      rating: 4.8,
      price: 480,
      originalPrice: 620,
      amenities: ['Medieval Architecture', 'Nordic Design', 'Archipelago Views', 'Scandinavian Spa', 'Fine Dining'],
      category: 'Luxury',
      features: ['Medieval Charm', 'Nordic Elegance', 'Archipelago Access', 'Scandinavian Design']
    },
    {
      id: 'stockholm-design-boutique',
      name: 'Stockholm Design Boutique',
      location: 'Stockholm, Sweden',
      image: 'https://images.pexels.com/photos/1139556/pexels-photo-1139556.jpeg',
      description: 'Contemporary design hotel with Swedish aesthetics, local art, and sustainable practices.',
      rating: 4.5,
      price: 320,
      originalPrice: 420,
      amenities: ['Swedish Design', 'Local Art', 'Sustainable Practices', 'Cultural Activities', 'Design Tours'],
      category: 'Boutique',
      features: ['Swedish Aesthetics', 'Design Excellence', 'Sustainability', 'Cultural Hub']
    },

    // Hong Kong Hotels
    {
      id: 'hong-kong-harbor-luxury',
      name: 'Hong Kong Harbor Luxury',
      location: 'Hong Kong',
      image: 'https://images.pexels.com/photos/1059078/pexels-photo-1059078.jpeg',
      description: 'Luxury hotel with Victoria Harbor views, world-class dining, and shopping access.',
      rating: 4.9,
      price: 680,
      originalPrice: 850,
      amenities: ['Harbor Views', 'World-Class Dining', 'Shopping Access', 'Luxury Service', 'Cultural Tours'],
      category: 'Luxury',
      features: ['Harbor Paradise', 'Dining Excellence', 'Shopping Hub', 'Cultural Fusion']
    },
    {
      id: 'hong-kong-business-tower',
      name: 'Hong Kong Business Tower',
      location: 'Hong Kong',
      image: 'https://images.pexels.com/photos/1059078/pexels-photo-1059078.jpeg',
      description: 'Modern business hotel in Central District with financial access and corporate facilities.',
      rating: 4.6,
      price: 420,
      originalPrice: 550,
      amenities: ['Central Location', 'Financial Access', 'Corporate Facilities', 'High-Speed WiFi', 'Executive Lounge'],
      category: 'Business',
      features: ['Financial Hub', 'Business Excellence', 'Corporate Services', 'City Access']
    },

    // Florence, Italy Hotels
    {
      id: 'florence-renaissance-luxury',
      name: 'Florence Renaissance Palace',
      location: 'Florence, Italy',
      image: 'https://images.pexels.com/photos/1010657/pexels-photo-1010657.jpeg',
      description: 'Luxury palace hotel with Renaissance art, Duomo views, and Tuscan elegance.',
      rating: 4.8,
      price: 580,
      originalPrice: 750,
      amenities: ['Renaissance Art', 'Duomo Views', 'Tuscan Elegance', 'Art Tours', 'Fine Dining'],
      category: 'Luxury',
      features: ['Renaissance Heritage', 'Art Paradise', 'Tuscan Culture', 'Historic Elegance']
    },
    {
      id: 'florence-artisan-boutique',
      name: 'Florence Artisan Boutique',
      location: 'Florence, Italy',
      image: 'https://images.pexels.com/photos/1010657/pexels-photo-1010657.jpeg',
      description: 'Boutique hotel near Ponte Vecchio with artisan workshops and traditional Florentine charm.',
      rating: 4.5,
      price: 320,
      originalPrice: 420,
      amenities: ['Ponte Vecchio Views', 'Artisan Workshops', 'Traditional Charm', 'Art Activities', 'Local Cuisine'],
      category: 'Boutique',
      features: ['Artisan Culture', 'Historic Location', 'Traditional Craft', 'Florentine Charm']
    },

    // Tel Aviv, Israel Hotels
    {
      id: 'tel-aviv-beach-luxury',
      name: 'Tel Aviv Beach Luxury Hotel',
      location: 'Tel Aviv, Israel',
      image: 'https://images.pexels.com/photos/3214982/pexels-photo-3214982.jpeg',
      description: 'Luxury beachfront hotel with Mediterranean views, modern design, and vibrant nightlife access.',
      rating: 4.7,
      price: 450,
      originalPrice: 580,
      amenities: ['Mediterranean Beach', 'Modern Design', 'Nightlife Access', 'Rooftop Pool', 'Fine Dining'],
      category: 'Luxury',
      features: ['Beach Paradise', 'Modern Luxury', 'Vibrant Culture', 'Mediterranean Life']
    },
    {
      id: 'tel-aviv-bauhaus-boutique',
      name: 'Tel Aviv Bauhaus Boutique',
      location: 'Tel Aviv, Israel',
      image: 'https://images.pexels.com/photos/3214982/pexels-photo-3214982.jpeg',
      description: 'Boutique hotel in White City with Bauhaus architecture and contemporary Israeli design.',
      rating: 4.4,
      price: 280,
      originalPrice: 350,
      amenities: ['Bauhaus Architecture', 'Israeli Design', 'Cultural Activities', 'Local Cuisine', 'Art Tours'],
      category: 'Boutique',
      features: ['Bauhaus Heritage', 'Israeli Culture', 'Architectural Wonder', 'Design Excellence']
    },

    // Edinburgh, Scotland Hotels
    {
      id: 'edinburgh-castle-luxury',
      name: 'Edinburgh Castle View Luxury',
      location: 'Edinburgh, Scotland',
      image: 'https://images.pexels.com/photos/1234853/pexels-photo-1234853.jpeg',
      description: 'Luxury hotel with Edinburgh Castle views, Scottish heritage, and whisky experiences.',
      rating: 4.8,
      price: 520,
      originalPrice: 680,
      amenities: ['Castle Views', 'Scottish Heritage', 'Whisky Experiences', 'Highland Tours', 'Fine Dining'],
      category: 'Luxury',
      features: ['Castle Paradise', 'Scottish Culture', 'Whisky Heritage', 'Highland Access']
    },
    {
      id: 'edinburgh-royal-mile-boutique',
      name: 'Edinburgh Royal Mile Boutique',
      location: 'Edinburgh, Scotland',
      image: 'https://images.pexels.com/photos/1234853/pexels-photo-1234853.jpeg',
      description: 'Boutique hotel on Royal Mile with Scottish traditions, tartan design, and cultural activities.',
      rating: 4.5,
      price: 320,
      originalPrice: 420,
      amenities: ['Royal Mile Location', 'Scottish Traditions', 'Tartan Design', 'Cultural Activities', 'Highland Tours'],
      category: 'Boutique',
      features: ['Royal Heritage', 'Scottish Tradition', 'Cultural Hub', 'Historic Charm']
    },

    // Kyoto, Japan Hotels
    {
      id: 'kyoto-temple-luxury',
      name: 'Kyoto Temple Garden Luxury',
      location: 'Kyoto, Japan',
      image: 'https://images.pexels.com/photos/2409022/pexels-photo-2409022.jpeg',
      description: 'Luxury ryokan with temple gardens, traditional architecture, and authentic Japanese experiences.',
      rating: 4.9,
      price: 750,
      originalPrice: 950,
      amenities: ['Temple Gardens', 'Traditional Architecture', 'Japanese Experiences', 'Kaiseki Dining', 'Tea Ceremony'],
      category: 'Luxury',
      features: ['Temple Paradise', 'Traditional Japan', 'Cultural Immersion', 'Zen Experience']
    },
    {
      id: 'kyoto-geisha-boutique',
      name: 'Kyoto Geisha District Boutique',
      location: 'Kyoto, Japan',
      image: 'https://images.pexels.com/photos/2409022/pexels-photo-2409022.jpeg',
      description: 'Boutique hotel in Gion district with geisha culture, traditional design, and cultural activities.',
      rating: 4.6,
      price: 420,
      originalPrice: 550,
      amenities: ['Gion District', 'Geisha Culture', 'Traditional Design', 'Cultural Activities', 'Temple Tours'],
      category: 'Boutique',
      features: ['Geisha Culture', 'Traditional Japan', 'Cultural Heritage', 'Authentic Experience']
    }
  ];

  // All 35 destinations with hotels
  const destinations = [
    'All Destinations',
    'Paris, France',
    'Tokyo, Japan',
    'Santorini, Greece',
    'Bali, Indonesia',
    'New York, USA',
    'Dubai, UAE',
    'London, England',
    'Rome, Italy',
    'Barcelona, Spain',
    'Sydney, Australia',
    'Istanbul, Turkey',
    'Singapore',
    'Amsterdam, Netherlands',
    'Cape Town, South Africa',
    'Rio de Janeiro, Brazil',
    'Maldives',
    'Machu Picchu, Peru',
    'Marrakech, Morocco',
    'Reykjavik, Iceland',
    'Cairo, Egypt',
    'Prague, Czech Republic',
    'Banff, Canada',
    'Phuket, Thailand',
    'Buenos Aires, Argentina',
    'Zurich, Switzerland',
    'Mumbai, India',
    'Lisbon, Portugal',
    'Seoul, South Korea',
    'Vancouver, Canada',
    'Stockholm, Sweden',
    'Hong Kong',
    'Florence, Italy',
    'Tel Aviv, Israel',
    'Edinburgh, Scotland',
    'Kyoto, Japan'
  ];

  // Enhanced filtering logic with smart location detection
  const searchAndDestinationFiltered = hotels.filter(hotel => {
    const destinationMatch = selectedDestination === 'All Destinations' || hotel.location === selectedDestination;

    // Smart search logic
    let searchMatch = true;
    if (searchQuery !== '') {
      const query = searchQuery.toLowerCase();

      // Check if search query looks like a location (contains common location indicators)
      const locationIndicators = [',', 'france', 'italy', 'japan', 'usa', 'uae', 'england', 'spain', 'australia', 'turkey', 'singapore', 'netherlands', 'south africa', 'brazil', 'maldives', 'peru', 'morocco', 'iceland', 'egypt', 'czech republic', 'canada', 'thailand', 'argentina', 'switzerland', 'india', 'portugal', 'south korea', 'sweden', 'hong kong', 'israel', 'scotland'];
      const isLocationSearch = locationIndicators.some(indicator => query.includes(indicator)) ||
                              destinations.some(dest => dest.toLowerCase().includes(query));

      if (isLocationSearch) {
        // For location searches, only match against hotel location
        searchMatch = hotel.location.toLowerCase().includes(query);
      } else {
        // For non-location searches, search across all fields except location
        searchMatch = hotel.name.toLowerCase().includes(query) ||
                     hotel.description.toLowerCase().includes(query) ||
                     hotel.amenities.some(amenity => amenity.toLowerCase().includes(query)) ||
                     (hotel.features && hotel.features.some(feature => feature.toLowerCase().includes(query)));
      }
    }

    return destinationMatch && searchMatch;
  });

  const categories = [
    { name: 'All', icon: Star, count: searchAndDestinationFiltered.length },
    { name: 'Luxury', icon: Crown, count: searchAndDestinationFiltered.filter(h => h.category === 'Luxury').length },
    { name: 'Business', icon: Briefcase, count: searchAndDestinationFiltered.filter(h => h.category === 'Business').length },
    { name: 'Resort', icon: Palmtree, count: searchAndDestinationFiltered.filter(h => h.category === 'Resort').length },
    { name: 'Boutique', icon: Gem, count: searchAndDestinationFiltered.filter(h => h.category === 'Boutique').length }
  ];

  // Final filtering: apply category filter to already search/destination filtered results
  const filteredHotels = selectedCategory === 'All'
    ? searchAndDestinationFiltered
    : searchAndDestinationFiltered.filter(hotel => hotel.category === selectedCategory);

  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case 'wifi': return Wifi;
      case 'parking': return Car;
      case 'restaurant': return Coffee;
      default: return Coffee;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 animate-fade-in">
      {/* Header */}
      <section className="relative text-white py-20">
        <img
          src="https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Premium Hotels Worldwide</h1>
          <p className="text-xl opacity-90 max-w-2xl mx-auto">
            Discover and book exceptional accommodations for your perfect stay.
          </p>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="py-8 bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Search Box */}
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search hotels by name, location, or amenities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Destination Filter */}
            <div>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  value={selectedDestination}
                  onChange={(e) => setSelectedDestination(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg appearance-none bg-white"
                >
                  {destinations.map((destination) => (
                    <option key={destination} value={destination}>
                      {destination}
                    </option>
                  ))}
                </select>
                <Filter className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Popular Destinations Quick Search */}
          {!searchQuery && selectedDestination === 'All Destinations' && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Popular Destinations</h3>
              <div className="flex flex-wrap gap-2">
                {['Paris, France', 'Tokyo, Japan', 'Dubai, UAE', 'London, England', 'New York, USA'].map((destination) => (
                  <button
                    key={destination}
                    onClick={() => setSelectedDestination(destination)}
                    className="px-4 py-2 bg-white border border-gray-300 rounded-full text-sm font-medium text-gray-700 hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-colors"
                  >
                    {destination.split(',')[0]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search Results Summary */}
          {(searchQuery || selectedDestination !== 'All Destinations') && (
            <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Search className="h-5 w-5 text-blue-600" />
                  <span className="text-blue-800 font-medium">
                    {filteredHotels.length} {filteredHotels.length === 1 ? 'hotel' : 'hotels'} found
                    {searchQuery && ` for "${searchQuery}"`}
                    {selectedDestination !== 'All Destinations' && ` in ${selectedDestination}`}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDestination('All Destinations');
                  }}
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  Clear filters
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Category Filter Bar */}
      <section className="py-8 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-4">
            {categories.map((category) => {
              const IconComponent = category.icon;
              const isActive = selectedCategory === category.name;
              return (
                <button
                  key={category.name}
                  onClick={() => setSelectedCategory(category.name)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 ${
                    isActive
                      ? 'bg-red-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <IconComponent className="h-5 w-5" />
                  <span>{category.name}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    isActive ? 'bg-white/20' : 'bg-gray-300'
                  }`}>
                    {category.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Hotels Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {selectedCategory === 'All' ? 'All Hotels' : `${selectedCategory} Hotels`}
            </h2>
            <p className="text-gray-600">
              {filteredHotels.length} {filteredHotels.length === 1 ? 'hotel' : 'hotels'} available
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredHotels.map((hotel, index) => (
              <div
                key={hotel.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-105 animate-fade-in group overflow-hidden"
                style={{ animationDelay: `${index * 150}ms` }}
                onClick={() => navigate('hotel-detail', { id: hotel.id })}
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-4 right-4 bg-white bg-opacity-90 px-3 py-1 rounded-full flex items-center space-x-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-semibold">{hotel.rating}</span>
                  </div>
                  <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    {hotel.category}
                  </div>
                  {hotel.originalPrice && (
                    <div className="absolute bottom-4 left-4 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-md">
                      Save ₹{((hotel.originalPrice - hotel.price) * 83).toLocaleString()}
                    </div>
                  )}
                </div>
                
                <div className="p-6">
                  <div className="flex items-center mb-2">
                    <MapPin className="h-4 w-4 text-red-600 mr-1" />
                    <span className="text-sm text-gray-600">{hotel.location}</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-red-600 transition-colors duration-300">
                    {hotel.name}
                  </h3>
                  <p className="text-gray-600 mb-4 leading-relaxed">{hotel.description}</p>
                  
                  {/* Amenities */}
                  <div className="flex items-center space-x-2 mb-4">
                    {hotel.amenities.slice(0, 4).map((amenity, amenityIndex) => {
                      const Icon = getAmenityIcon(amenity);
                      return (
                        <div
                          key={amenityIndex}
                          className="flex items-center bg-gray-100 px-2 py-1 rounded-full"
                          title={amenity}
                        >
                          <Icon className="h-3 w-3 text-gray-600" />
                          <span className="text-xs text-gray-600 ml-1">{amenity}</span>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Features */}
                  {hotel.features && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {hotel.features.slice(0, 2).map((feature, idx) => (
                        <span key={idx} className="bg-purple-50 text-purple-700 px-2 py-1 rounded-full text-xs">
                          {feature}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      {hotel.originalPrice && (
                        <span className="text-sm text-gray-400 line-through">
                          ₹{(hotel.originalPrice * 83).toLocaleString()}/night
                        </span>
                      )}
                      <div className="text-2xl font-bold text-red-600">
                        ₹{(hotel.price * 83).toLocaleString()}
                        <span className="text-sm text-gray-500 font-normal">/night</span>
                      </div>
                    </div>
                    <div className="flex items-center text-red-600 font-semibold group-hover:translate-x-2 transition-transform duration-300">
                      Book Now <ArrowRight className="h-4 w-4 ml-1" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
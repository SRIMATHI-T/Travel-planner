import { useEffect, useState } from 'react';

import { ArrowRight, ArrowLeft, MapPin, Star, Search } from 'lucide-react';
import { Page } from '../App';

interface DestinationsPageProps {
  navigate: (page: Page, options?: { id?: string; email?: string; isSignup?: boolean }) => void;
}



export function DestinationsPage({ navigate }: DestinationsPageProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const [isLoadingDestinations, setIsLoadingDestinations] = useState(false);

  // New: dynamic search state
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Original static destinations data
  useEffect(() => {
    // Simulate loading for smooth UX
    setIsLoadingDestinations(true);
    setTimeout(() => {
      setIsLoadingDestinations(false);
    }, 500);
  }, []);

  // Debounced search to backend for real places/images
  useEffect(() => {
    const controller = new AbortController();

    async function run() {
      const q = searchTerm.trim();
      if (!q) {
        setResults([]);
        setErrorMsg('');
        return;
      }
      setIsSearching(true);
      setErrorMsg('');
      try {
        const res = await fetch(`/api/places/search?query=${encodeURIComponent(q)}`, {
          signal: controller.signal
        });
        
        if (!res.ok) {
          const errorText = await res.text();
          console.error('API Error Response:', res.status, errorText);
          throw new Error(`Search failed: ${res.status} ${res.statusText}`);
        }
        
        const data = await res.json();
        console.log('API Response:', data);
        
        if (data.success === false) {
          throw new Error(data.error || 'Search failed');
        }
        
        if (data.success && Array.isArray(data.data)) {
          // Backend returns { success: true, data: [...places] }
          setResults(data.data.slice(0, 10));
        } else {
          // Fallback for other response formats
          const places = Array.isArray(data.places) ? data.places : [];
          setResults(places.slice(0, 10));
        }
      } catch (e: any) {
        if (e.name !== 'AbortError') {
          console.error('Search error:', e);
          setErrorMsg(e.message || 'Search failed');
        }
      } finally {
        setIsSearching(false);
      }
    }

    const t = setTimeout(run, 400);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [searchTerm]);

  function getPlaceImage(p: any): string {
    // Mock data path: direct imageUrl
    const mockUrl = p?.photos?.[0]?.imageUrl;
    if (mockUrl) return mockUrl;
    // Fallback image
    return 'https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg?auto=compress&cs=tinysrgb&w=800';
  }

  // Comprehensive Global Destinations Collection
  const destinations = [
    // EUROPE - Western Europe
    {
      id: 'paris',
      name: 'Paris, France',
      image: 'https://images.pexels.com/photos/460672/pexels-photo-460672.jpeg',
      description: 'The City of Light offers romance, culture, and world-class cuisine.',
      rating: 4.9,
      attractions: 25
    },
    {
      id: 'london',
      name: 'London, England',
      image: 'https://images.pexels.com/photos/460672/pexels-photo-460672.jpeg',
      description: 'Historic capital with royal palaces, world-class museums, and charming pubs.',
      rating: 4.7,
      attractions: 40
    },
    {
      id: 'rome',
      name: 'Rome, Italy',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Eternal City with ancient ruins, Vatican treasures, and incredible cuisine.',
      rating: 4.8,
      attractions: 28
    },
    {
      id: 'barcelona',
      name: 'Barcelona, Spain',
      image: 'https://images.pexels.com/photos/1388030/pexels-photo-1388030.jpeg',
      description: 'Vibrant city with Gaudí architecture, beautiful beaches, and lively culture.',
      rating: 4.6,
      attractions: 24
    },
    {
      id: 'amsterdam',
      name: 'Amsterdam, Netherlands',
      image: 'https://images.pexels.com/photos/2031706/pexels-photo-2031706.jpeg',
      description: 'Charming canals, world-class museums, and vibrant cycling culture.',
      rating: 4.6,
      attractions: 21
    },
    {
      id: 'santorini',
      name: 'Santorini, Greece',
      image: 'https://images.pexels.com/photos/1024960/pexels-photo-1024960.jpeg',
      description: 'Stunning sunsets, white-washed buildings, and crystal-clear waters.',
      rating: 4.9,
      attractions: 18
    },
    {
      id: 'vienna',
      name: 'Vienna, Austria',
      image: 'https://images.pexels.com/photos/1036936/pexels-photo-1036936.jpeg',
      description: 'Imperial city with grand palaces, classical music, and coffeehouse culture.',
      rating: 4.7,
      attractions: 22
    },
    {
      id: 'prague',
      name: 'Prague, Czech Republic',
      image: 'https://images.pexels.com/photos/1845331/pexels-photo-1845331.jpeg',
      description: 'Fairy-tale city with medieval architecture and charming cobblestone streets.',
      rating: 4.6,
      attractions: 19
    },
    {
      id: 'budapest',
      name: 'Budapest, Hungary',
      image: 'https://images.pexels.com/photos/1701595/pexels-photo-1701595.jpeg',
      description: 'Pearl of the Danube with thermal baths, stunning architecture, and vibrant nightlife.',
      rating: 4.5,
      attractions: 17
    },
    {
      id: 'lisbon',
      name: 'Lisbon, Portugal',
      image: 'https://images.pexels.com/photos/1534560/pexels-photo-1534560.jpeg',
      description: 'Colorful coastal capital with historic trams, fado music, and delicious pastries.',
      rating: 4.6,
      attractions: 16
    },
    {
      id: 'zurich',
      name: 'Zurich, Switzerland',
      image: 'https://images.pexels.com/photos/1586298/pexels-photo-1586298.jpeg',
      description: 'Alpine city with pristine lakes, luxury shopping, and stunning mountain views.',
      rating: 4.7,
      attractions: 14
    },
    {
      id: 'stockholm',
      name: 'Stockholm, Sweden',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Nordic capital built on 14 islands with medieval charm and modern design.',
      rating: 4.6,
      attractions: 18
    },
    {
      id: 'copenhagen',
      name: 'Copenhagen, Denmark',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Hygge capital with colorful harbors, royal palaces, and bicycle-friendly streets.',
      rating: 4.6,
      attractions: 15
    },
    {
      id: 'oslo',
      name: 'Oslo, Norway',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Fjord city with modern architecture, Viking history, and stunning natural beauty.',
      rating: 4.5,
      attractions: 13
    },
    {
      id: 'helsinki',
      name: 'Helsinki, Finland',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Design capital with saunas, archipelago islands, and Nordic minimalism.',
      rating: 4.4,
      attractions: 12
    },
    {
      id: 'brussels',
      name: 'Brussels, Belgium',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'European capital famous for chocolates, waffles, and stunning Grand Place.',
      rating: 4.3,
      attractions: 14
    },
    {
      id: 'dublin',
      name: 'Dublin, Ireland',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Literary city with friendly pubs, Georgian architecture, and rich cultural heritage.',
      rating: 4.5,
      attractions: 16
    },
    {
      id: 'edinburgh',
      name: 'Edinburgh, Scotland',
      image: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg',
      description: 'Historic city with medieval castle, Royal Mile, and annual festival scene.',
      rating: 4.6,
      attractions: 17
    },

    // ASIA - East Asia
    {
      id: 'tokyo',
      name: 'Tokyo, Japan',
      image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg',
      description: 'Modern metropolis blending ancient traditions with cutting-edge technology.',
      rating: 4.8,
      attractions: 30
    },
    {
      id: 'kyoto',
      name: 'Kyoto, Japan',
      image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg',
      description: 'Ancient capital with thousands of temples, geishas, and traditional gardens.',
      rating: 4.8,
      attractions: 25
    },
    {
      id: 'osaka',
      name: 'Osaka, Japan',
      image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg',
      description: 'Food capital of Japan with street food culture and vibrant nightlife.',
      rating: 4.6,
      attractions: 18
    },
    {
      id: 'seoul',
      name: 'Seoul, South Korea',
      image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg',
      description: 'Dynamic city with K-pop culture, palaces, and innovative technology.',
      rating: 4.6,
      attractions: 22
    },
    {
      id: 'beijing',
      name: 'Beijing, China',
      image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg',
      description: 'Historic capital with Forbidden City, Great Wall, and imperial heritage.',
      rating: 4.5,
      attractions: 28
    },
    {
      id: 'shanghai',
      name: 'Shanghai, China',
      image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg',
      description: 'Futuristic skyline with historic Bund, shopping, and culinary delights.',
      rating: 4.6,
      attractions: 24
    },
    {
      id: 'hong-kong',
      name: 'Hong Kong',
      image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg',
      description: 'Vertical city with stunning harbor views, dim sum, and East-meets-West culture.',
      rating: 4.7,
      attractions: 20
    },

    // ASIA - Southeast Asia
    {
      id: 'singapore',
      name: 'Singapore',
      image: 'https://images.pexels.com/photos/1878293/pexels-photo-1878293.jpeg',
      description: 'Modern city-state with futuristic architecture and incredible food scene.',
      rating: 4.8,
      attractions: 19
    },
    {
      id: 'bali',
      name: 'Bali, Indonesia',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Tropical paradise with beautiful beaches, temples, and rice terraces.',
      rating: 4.7,
      attractions: 22
    },
    {
      id: 'bangkok',
      name: 'Bangkok, Thailand',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Vibrant capital with golden temples, street food, and floating markets.',
      rating: 4.5,
      attractions: 26
    },
    {
      id: 'phuket',
      name: 'Phuket, Thailand',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Island paradise with pristine beaches, luxury resorts, and vibrant nightlife.',
      rating: 4.6,
      attractions: 15
    },
    {
      id: 'kuala-lumpur',
      name: 'Kuala Lumpur, Malaysia',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Modern metropolis with Petronas Towers, diverse culture, and amazing cuisine.',
      rating: 4.4,
      attractions: 18
    },
    {
      id: 'ho-chi-minh',
      name: 'Ho Chi Minh City, Vietnam',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Dynamic city with French colonial architecture, street food, and rich history.',
      rating: 4.3,
      attractions: 16
    },
    {
      id: 'manila',
      name: 'Manila, Philippines',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Historic capital with Spanish colonial heritage and vibrant local culture.',
      rating: 4.2,
      attractions: 14
    },
    {
      id: 'jakarta',
      name: 'Jakarta, Indonesia',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Bustling megacity with diverse culture, historic sites, and modern attractions.',
      rating: 4.1,
      attractions: 17
    },

    // ASIA - South Asia & Middle East
    {
      id: 'mumbai',
      name: 'Mumbai, India',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Bollywood capital with colonial architecture, street food, and vibrant markets.',
      rating: 4.3,
      attractions: 24
    },
    {
      id: 'delhi',
      name: 'New Delhi, India',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Historic capital with Mughal monuments, bustling bazaars, and rich heritage.',
      rating: 4.4,
      attractions: 28
    },
    {
      id: 'agra',
      name: 'Agra, India',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Home to the iconic Taj Mahal and other magnificent Mughal monuments.',
      rating: 4.7,
      attractions: 12
    },
    {
      id: 'jaipur',
      name: 'Jaipur, India',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Pink City with royal palaces, colorful markets, and Rajasthani culture.',
      rating: 4.5,
      attractions: 18
    },
    {
      id: 'kerala',
      name: 'Kerala, India',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Gods Own Country with backwaters, spice plantations, and Ayurvedic wellness.',
      rating: 4.6,
      attractions: 20
    },
    {
      id: 'goa',
      name: 'Goa, India',
      image: 'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg',
      description: 'Beach paradise with Portuguese heritage, vibrant nightlife, and relaxed vibes.',
      rating: 4.4,
      attractions: 16
    },
    {
      id: 'dubai',
      name: 'Dubai, UAE',
      image: 'https://images.pexels.com/photos/323705/pexels-photo-323705.jpeg',
      description: 'Luxury shopping, ultramodern architecture, and vibrant nightlife.',
      rating: 4.6,
      attractions: 20
    },
    {
      id: 'istanbul',
      name: 'Istanbul, Turkey',
      image: 'https://images.pexels.com/photos/1198817/pexels-photo-1198817.jpeg',
      description: 'Bridge between Europe and Asia with rich history and vibrant bazaars.',
      rating: 4.5,
      attractions: 32
    },

    // AMERICAS - North America
    {
      id: 'new-york',
      name: 'New York, USA',
      image: 'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
      description: 'The city that never sleeps, filled with iconic landmarks and energy.',
      rating: 4.8,
      attractions: 35
    },
    {
      id: 'los-angeles',
      name: 'Los Angeles, USA',
      image: 'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
      description: 'Entertainment capital with Hollywood glamour, beaches, and diverse culture.',
      rating: 4.5,
      attractions: 28
    },
    {
      id: 'san-francisco',
      name: 'San Francisco, USA',
      image: 'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
      description: 'Tech hub with Golden Gate Bridge, cable cars, and Victorian architecture.',
      rating: 4.6,
      attractions: 22
    },
    {
      id: 'las-vegas',
      name: 'Las Vegas, USA',
      image: 'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
      description: 'Entertainment capital with world-class shows, casinos, and desert adventures.',
      rating: 4.4,
      attractions: 18
    },
    {
      id: 'chicago',
      name: 'Chicago, USA',
      image: 'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
      description: 'Windy City with stunning architecture, deep-dish pizza, and lakefront beauty.',
      rating: 4.5,
      attractions: 24
    },
    {
      id: 'miami',
      name: 'Miami, USA',
      image: 'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
      description: 'Art Deco paradise with beautiful beaches, vibrant nightlife, and Latin culture.',
      rating: 4.4,
      attractions: 19
    },
    {
      id: 'boston',
      name: 'Boston, USA',
      image: 'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
      description: 'Historic city with Freedom Trail, prestigious universities, and rich heritage.',
      rating: 4.5,
      attractions: 21
    },
    {
      id: 'toronto',
      name: 'Toronto, Canada',
      image: 'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
      description: 'Multicultural metropolis with CN Tower, diverse neighborhoods, and friendly locals.',
      rating: 4.5,
      attractions: 20
    },
    {
      id: 'vancouver',
      name: 'Vancouver, Canada',
      image: 'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
      description: 'Coastal city with mountains, forests, and outdoor adventure opportunities.',
      rating: 4.6,
      attractions: 17
    },
    {
      id: 'montreal',
      name: 'Montreal, Canada',
      image: 'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
      description: 'French-Canadian charm with cobblestone streets, festivals, and culinary delights.',
      rating: 4.4,
      attractions: 16
    },
    {
      id: 'mexico-city',
      name: 'Mexico City, Mexico',
      image: 'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
      description: 'Vibrant capital with ancient Aztec ruins, colorful markets, and rich culture.',
      rating: 4.3,
      attractions: 26
    },

    // AMERICAS - South America
    {
      id: 'rio-de-janeiro',
      name: 'Rio de Janeiro, Brazil',
      image: 'https://images.pexels.com/photos/2227832/pexels-photo-2227832.jpeg',
      description: 'Vibrant beaches, Christ the Redeemer, and infectious carnival spirit.',
      rating: 4.5,
      attractions: 27
    },
    {
      id: 'sao-paulo',
      name: 'São Paulo, Brazil',
      image: 'https://images.pexels.com/photos/2227832/pexels-photo-2227832.jpeg',
      description: 'Cosmopolitan megacity with world-class museums, dining, and nightlife.',
      rating: 4.3,
      attractions: 22
    },
    {
      id: 'buenos-aires',
      name: 'Buenos Aires, Argentina',
      image: 'https://images.pexels.com/photos/2227832/pexels-photo-2227832.jpeg',
      description: 'Tango capital with European architecture, steakhouses, and passionate culture.',
      rating: 4.4,
      attractions: 24
    },
    {
      id: 'lima',
      name: 'Lima, Peru',
      image: 'https://images.pexels.com/photos/2227832/pexels-photo-2227832.jpeg',
      description: 'Culinary capital with colonial architecture and gateway to Machu Picchu.',
      rating: 4.3,
      attractions: 18
    },
    {
      id: 'machu-picchu',
      name: 'Machu Picchu, Peru',
      image: 'https://images.pexels.com/photos/2356045/pexels-photo-2356045.jpeg',
      description: 'Ancient Incan citadel perched high in the Andes mountains.',
      rating: 4.8,
      attractions: 15
    },
    {
      id: 'santiago',
      name: 'Santiago, Chile',
      image: 'https://images.pexels.com/photos/2227832/pexels-photo-2227832.jpeg',
      description: 'Modern capital surrounded by snow-capped mountains and wine regions.',
      rating: 4.2,
      attractions: 16
    },
    {
      id: 'bogota',
      name: 'Bogotá, Colombia',
      image: 'https://images.pexels.com/photos/2227832/pexels-photo-2227832.jpeg',
      description: 'High-altitude capital with colonial charm, museums, and vibrant street art.',
      rating: 4.1,
      attractions: 17
    },
    {
      id: 'cartagena',
      name: 'Cartagena, Colombia',
      image: 'https://images.pexels.com/photos/2227832/pexels-photo-2227832.jpeg',
      description: 'Colonial coastal gem with colorful buildings and Caribbean beaches.',
      rating: 4.5,
      attractions: 14
    },

    // AFRICA
    {
      id: 'cape-town',
      name: 'Cape Town, South Africa',
      image: 'https://images.pexels.com/photos/1454391/pexels-photo-1454391.jpeg',
      description: 'Stunning landscapes with Table Mountain, wine regions, and rich history.',
      rating: 4.7,
      attractions: 23
    },
    {
      id: 'marrakech',
      name: 'Marrakech, Morocco',
      image: 'https://images.pexels.com/photos/1454391/pexels-photo-1454391.jpeg',
      description: 'Imperial city with bustling souks, palaces, and Sahara Desert gateway.',
      rating: 4.4,
      attractions: 19
    },
    {
      id: 'cairo',
      name: 'Cairo, Egypt',
      image: 'https://images.pexels.com/photos/1454391/pexels-photo-1454391.jpeg',
      description: 'Ancient capital with pyramids, Sphinx, and treasures of pharaohs.',
      rating: 4.3,
      attractions: 21
    },
    {
      id: 'nairobi',
      name: 'Nairobi, Kenya',
      image: 'https://images.pexels.com/photos/1454391/pexels-photo-1454391.jpeg',
      description: 'Safari capital with wildlife parks, cultural sites, and vibrant markets.',
      rating: 4.2,
      attractions: 15
    },
    {
      id: 'victoria-falls',
      name: 'Victoria Falls, Zambia/Zimbabwe',
      image: 'https://images.pexels.com/photos/1454391/pexels-photo-1454391.jpeg',
      description: 'One of the worlds largest waterfalls with adventure activities and wildlife.',
      rating: 4.6,
      attractions: 12
    },

    // OCEANIA
    {
      id: 'sydney',
      name: 'Sydney, Australia',
      image: 'https://images.pexels.com/photos/1878293/pexels-photo-1878293.jpeg',
      description: 'Harbor city with iconic Opera House, stunning beaches, and outdoor lifestyle.',
      rating: 4.7,
      attractions: 26
    },
    {
      id: 'melbourne',
      name: 'Melbourne, Australia',
      image: 'https://images.pexels.com/photos/1878293/pexels-photo-1878293.jpeg',
      description: 'Cultural capital with coffee culture, street art, and sporting events.',
      rating: 4.6,
      attractions: 22
    },
    {
      id: 'queenstown',
      name: 'Queenstown, New Zealand',
      image: 'https://images.pexels.com/photos/1878293/pexels-photo-1878293.jpeg',
      description: 'Adventure capital with stunning alpine scenery and adrenaline activities.',
      rating: 4.7,
      attractions: 16
    },
    {
      id: 'auckland',
      name: 'Auckland, New Zealand',
      image: 'https://images.pexels.com/photos/1878293/pexels-photo-1878293.jpeg',
      description: 'City of sails with harbors, volcanic islands, and Maori culture.',
      rating: 4.5,
      attractions: 18
    },
    {
      id: 'fiji',
      name: 'Fiji Islands',
      image: 'https://images.pexels.com/photos/1878293/pexels-photo-1878293.jpeg',
      description: 'Tropical paradise with crystal-clear waters, coral reefs, and warm hospitality.',
      rating: 4.8,
      attractions: 14
    },

    // ISLAND PARADISES & SPECIAL DESTINATIONS
    {
      id: 'maldives',
      name: 'Maldives',
      image: 'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg',
      description: 'Tropical paradise with overwater bungalows and crystal-clear lagoons.',
      rating: 4.9,
      attractions: 12
    },
    {
      id: 'seychelles',
      name: 'Seychelles',
      image: 'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg',
      description: 'Pristine islands with granite boulders, white beaches, and rare wildlife.',
      rating: 4.8,
      attractions: 10
    },
    {
      id: 'bora-bora',
      name: 'Bora Bora, French Polynesia',
      image: 'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg',
      description: 'Romantic island with turquoise lagoon, luxury resorts, and volcanic peaks.',
      rating: 4.9,
      attractions: 8
    },
    {
      id: 'hawaii',
      name: 'Hawaii, USA',
      image: 'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg',
      description: 'Volcanic islands with diverse landscapes, beaches, and Polynesian culture.',
      rating: 4.7,
      attractions: 25
    },
    {
      id: 'iceland',
      name: 'Reykjavik, Iceland',
      image: 'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg',
      description: 'Land of fire and ice with geysers, waterfalls, and Northern Lights.',
      rating: 4.6,
      attractions: 18
    },
    {
      id: 'antarctica',
      name: 'Antarctica',
      image: 'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg',
      description: 'Last frontier with pristine wilderness, penguins, and breathtaking icebergs.',
      rating: 4.9,
      attractions: 6
    },
    {
      id: 'marrakech',
      name: 'Marrakech, Morocco',
      image: 'https://images.pexels.com/photos/2581922/pexels-photo-2581922.jpeg',
      description: 'Vibrant souks, stunning palaces, and the gateway to the Sahara Desert.',
      rating: 4.6,
      attractions: 31
    },
    {
      id: 'reykjavik',
      name: 'Reykjavik, Iceland',
      image: 'https://images.pexels.com/photos/1433052/pexels-photo-1433052.jpeg',
      description: 'Northern lights, geysers, waterfalls, and unique Nordic culture.',
      rating: 4.7,
      attractions: 18
    },
    {
      id: 'cairo',
      name: 'Cairo, Egypt',
      image: 'https://images.pexels.com/photos/3290068/pexels-photo-3290068.jpeg',
      description: 'Ancient pyramids, sphinx, and treasures of pharaohs.',
      rating: 4.4,
      attractions: 29
    },
    {
      id: 'prague',
      name: 'Prague, Czech Republic',
      image: 'https://images.pexels.com/photos/161901/prague-czech-republic-bridge-river-161901.jpeg',
      description: 'Fairy-tale architecture, medieval castles, and famous beer culture.',
      rating: 4.7,
      attractions: 33
    },
    {
      id: 'banff',
      name: 'Banff, Canada',
      image: 'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg',
      description: 'Stunning Rocky Mountain landscapes, pristine lakes, and outdoor adventures.',
      rating: 4.8,
      attractions: 16
    },
    {
      id: 'phuket',
      name: 'Phuket, Thailand',
      image: 'https://images.pexels.com/photos/1166209/pexels-photo-1166209.jpeg',
      description: 'Beautiful beaches, Buddhist temples, and vibrant street food culture.',
      rating: 4.5,
      attractions: 25
    },
    {
      id: 'buenos-aires',
      name: 'Buenos Aires, Argentina',
      image: 'https://images.pexels.com/photos/5490778/pexels-photo-5490778.jpeg',
      description: 'Passionate tango, delicious steaks, and European-style architecture.',
      rating: 4.6,
      attractions: 34
    },
    {
      id: 'zurich',
      name: 'Zurich, Switzerland',
      image: 'https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg',
      description: 'Alpine beauty, pristine lakes, luxury shopping, and Swiss precision.',
      rating: 4.7,
      attractions: 19
    },
    {
      id: 'mumbai',
      name: 'Mumbai, India',
      image: 'https://images.pexels.com/photos/1007427/pexels-photo-1007427.jpeg',
      description: 'Bollywood capital with vibrant markets, street food, and colonial architecture.',
      rating: 4.3,
      attractions: 28
    },
    {
      id: 'lisbon',
      name: 'Lisbon, Portugal',
      image: 'https://images.pexels.com/photos/1534560/pexels-photo-1534560.jpeg',
      description: 'Colorful tiles, historic trams, fado music, and stunning coastal views.',
      rating: 4.6,
      attractions: 26
    },
    {
      id: 'seoul',
      name: 'Seoul, South Korea',
      image: 'https://images.pexels.com/photos/2346091/pexels-photo-2346091.jpeg',
      description: 'K-pop culture, high-tech innovation, traditional palaces, and amazing food.',
      rating: 4.7,
      attractions: 32
    },
    {
      id: 'vancouver',
      name: 'Vancouver, Canada',
      image: 'https://images.pexels.com/photos/1325837/pexels-photo-1325837.jpeg',
      description: 'Mountain vistas, diverse neighborhoods, and Pacific Northwest beauty.',
      rating: 4.6,
      attractions: 22
    },
    {
      id: 'stockholm',
      name: 'Stockholm, Sweden',
      image: 'https://images.pexels.com/photos/1139556/pexels-photo-1139556.jpeg',
      description: 'Archipelago beauty, Nordic design, and progressive Scandinavian culture.',
      rating: 4.7,
      attractions: 24
    },
    {
      id: 'hong-kong',
      name: 'Hong Kong',
      image: 'https://images.pexels.com/photos/1059078/pexels-photo-1059078.jpeg',
      description: 'Skyscrapers, dim sum, night markets, and East-meets-West culture.',
      rating: 4.5,
      attractions: 30
    },
    {
      id: 'florence',
      name: 'Florence, Italy',
      image: 'https://images.pexels.com/photos/1010657/pexels-photo-1010657.jpeg',
      description: 'Renaissance art, architectural masterpieces, and Tuscan cuisine.',
      rating: 4.8,
      attractions: 35
    },
    {
      id: 'tel-aviv',
      name: 'Tel Aviv, Israel',
      image: 'https://images.pexels.com/photos/3214982/pexels-photo-3214982.jpeg',
      description: 'Mediterranean beaches, vibrant nightlife, and innovative cuisine.',
      rating: 4.5,
      attractions: 20
    },
    {
      id: 'edinburgh',
      name: 'Edinburgh, Scotland',
      image: 'https://images.pexels.com/photos/1234853/pexels-photo-1234853.jpeg',
      description: 'Medieval castle, Royal Mile, Scottish whisky, and festival culture.',
      rating: 4.7,
      attractions: 27
    },
    {
      id: 'kyoto',
      name: 'Kyoto, Japan',
      image: 'https://images.pexels.com/photos/2409022/pexels-photo-2409022.jpeg',
      description: 'Traditional temples, bamboo forests, geisha districts, and tea ceremonies.',
      rating: 4.9,
      attractions: 38
    }
  ];

  // Filter destinations based on search term only
  const filteredDestinations = destinations
    .filter(destination =>
      destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      destination.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

  return (
    <div className="min-h-screen bg-gray-50 animate-fade-in">
      {/* Header */}
      <section className="relative text-white py-20">
        <img
          src="https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-start mb-4">
            <button
              onClick={() => navigate('travel-main')}
              className="inline-flex items-center px-4 py-2 bg-white text-gray-900 rounded-md font-medium hover:bg-gray-100 shadow-sm"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </button>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Discover Amazing Destinations</h1>
          <p className="text-xl opacity-90 max-w-2xl mx-auto mb-8">
            Explore the world's most incredible places with our curated destination guides.
          </p>
          
          {/* Search Box */}
          <div className="max-w-md mx-auto relative">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search destinations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white bg-opacity-90 text-gray-900 rounded-full focus:outline-none focus:bg-white focus:ring-2 focus:ring-white focus:ring-opacity-50 placeholder-gray-500 text-lg"
              />
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm font-semibold"
              >
                Clear
              </button>
            )}


          </div>
        </div>
      </section>



      {/* Destinations Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search Results Info */}
          <div className="mb-8 text-center">
            <p className="text-gray-600 text-lg mb-4">
              {searchTerm ? (
                <span className="inline-flex items-center">
                  <span className="mr-2">🔍</span>
                  Found <strong className="text-red-600 mx-1">{filteredDestinations.length}</strong> destination{filteredDestinations.length !== 1 ? 's' : ''}
                  matching "<strong className="text-blue-600">{searchTerm}</strong>"
                  {filteredDestinations.length === 0 && (
                    <span className="block mt-2 text-sm text-gray-500">
                      Try searching for places like "Paris", "Tokyo", "Beach", or "Museum"
                    </span>
                  )}
                </span>
              ) : (
                <span>
                  Explore <strong>{destinations.length}</strong> amazing international destinations
                </span>
              )}
            </p>

          </div>

          {/* Dynamic Search Results Grid */}
          {searchTerm && (
            <div className="mb-12 text-left">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Top places in "{searchTerm}"
              </h2>
              {isSearching && <p className="text-gray-600">Searching...</p>}
              {errorMsg && <p className="text-red-600">{errorMsg}</p>}
              {!isSearching && !errorMsg && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.map((p: any, idx: number) => {
                    const name = p?.name || p?.displayName?.text || 'Unknown';
                    const address = p?.address || p?.formattedAddress || '';
                    const rating = p?.rating;
                    const image = getPlaceImage(p);
                    return (
                      <div key={p.id || idx} className="bg-white rounded-xl shadow hover:shadow-lg transition-shadow overflow-hidden group">
                        <div className="relative h-56">
                          <img
                            src={image}
                            alt={name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          {typeof rating === 'number' && (
                            <div className="absolute top-3 right-3 bg-white bg-opacity-90 px-3 py-1 rounded-full flex items-center space-x-1">
                              <Star className="h-4 w-4 text-yellow-400 fill-current" />
                              <span className="text-sm font-semibold">{rating.toFixed(1)}</span>
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <div className="flex items-center mb-2">
                            <MapPin className="h-4 w-4 text-red-600 mr-2" />
                            <h3 className="text-lg font-bold text-gray-900 line-clamp-2">{name}</h3>
                          </div>
                          <p className="text-gray-600 text-sm line-clamp-2">{address}</p>
                          <div className="mt-3 flex justify-end">
                            <button
                              onClick={() => navigate('booking', { id: p.id })}
                              className="text-red-600 font-semibold hover:text-red-700 flex items-center"
                            >
                              Explore <ArrowRight className="h-4 w-4 ml-1" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {results.length === 0 && (
                    <p className="text-gray-600">No places found.</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Travel Collections Grid */}
          <div className="mb-12">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                🌍 Explore Amazing Destinations Worldwide
              </h2>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                Discover curated collections of must-visit places for Indian and international travelers
              </p>
            </div>

            {/* Main Collections Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">

              {/* For Indian Travelers */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">✈️</span>
                  </div>
                  <h3 className="text-2xl font-bold text-blue-900 mb-2">For Indian Travelers</h3>
                  <p className="text-blue-700">Explore international destinations around the world</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <span className="text-2xl mb-2 block">🏛️</span>
                      <h4 className="font-semibold text-gray-900 text-sm">Famous Landmarks</h4>
                      <p className="text-xs text-gray-600 mt-1">Iconic monuments & structures</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <span className="text-2xl mb-2 block">🎨</span>
                      <h4 className="font-semibold text-gray-900 text-sm">Cultural Sites</h4>
                      <p className="text-xs text-gray-600 mt-1">Museums & heritage locations</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <span className="text-2xl mb-2 block">🏖️</span>
                      <h4 className="font-semibold text-gray-900 text-sm">Natural Parks</h4>
                      <p className="text-xs text-gray-600 mt-1">Beaches & national parks</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <span className="text-2xl mb-2 block">🏙️</span>
                      <h4 className="font-semibold text-gray-900 text-sm">Major Cities</h4>
                      <p className="text-xs text-gray-600 mt-1">Global urban destinations</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* For International Travelers */}
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6 border border-orange-200">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🇮🇳</span>
                  </div>
                  <h3 className="text-2xl font-bold text-orange-900 mb-2">For International Travelers</h3>
                  <p className="text-orange-700">Discover the incredible diversity of India</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <span className="text-2xl mb-2 block">🕌</span>
                      <h4 className="font-semibold text-gray-900 text-sm">Heritage Sites</h4>
                      <p className="text-xs text-gray-600 mt-1">UNESCO & ancient monuments</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <span className="text-2xl mb-2 block">🛕</span>
                      <h4 className="font-semibold text-gray-900 text-sm">Temples</h4>
                      <p className="text-xs text-gray-600 mt-1">Sacred & spiritual places</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <span className="text-2xl mb-2 block">🐅</span>
                      <h4 className="font-semibold text-gray-900 text-sm">Wildlife Parks</h4>
                      <p className="text-xs text-gray-600 mt-1">National parks & sanctuaries</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <span className="text-2xl mb-2 block">🎭</span>
                      <h4 className="font-semibold text-gray-900 text-sm">Cultural Experiences</h4>
                      <p className="text-xs text-gray-600 mt-1">Festivals & local traditions</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-gray-900 text-center mb-6">What You Get With Every Destination</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-xl">📍</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm">Accurate Locations</h4>
                  <p className="text-xs text-gray-600 mt-1">Precise coordinates & addresses</p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-xl">⭐</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm">Ratings & Reviews</h4>
                  <p className="text-xs text-gray-600 mt-1">Verified traveler feedback</p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-xl">📸</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm">Beautiful Images</h4>
                  <p className="text-xs text-gray-600 mt-1">High-quality destination photos</p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-xl">📝</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm">Detailed Info</h4>
                  <p className="text-xs text-gray-600 mt-1">Comprehensive descriptions</p>
                </div>
              </div>
            </div>
          </div>



          {isLoadingDestinations ? (
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-600 mx-auto mb-4"></div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Loading destinations...</h3>
                <p className="text-gray-600">Please wait while we fetch your saved destinations.</p>
              </div>
            </div>
          ) : filteredDestinations.length === 0 ? (
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <Search className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No destinations found</h3>
                <p className="text-gray-600 mb-6">
                  Try searching for a different destination or browse all available options.
                </p>
                <button
                  onClick={() => setSearchTerm('')}
                  className="bg-red-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-red-700 transition-colors duration-300"
                >
                  Show All Destinations
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredDestinations.map((destination, index) => (
              <div
                key={destination.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-105 animate-fade-in group overflow-hidden"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={destination.image}
                    alt={destination.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-4 right-4 bg-white bg-opacity-90 px-3 py-1 rounded-full flex items-center space-x-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-semibold">{destination.rating}</span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center mb-3">
                    <MapPin className="h-5 w-5 text-red-600 mr-2" />
                    <h3 className="text-xl font-bold text-gray-900">{destination.name}</h3>
                  </div>
                  <p className="text-gray-600 mb-4 leading-relaxed">{destination.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">{destination.attractions} attractions</span>
                    <button
                      onClick={() => {
                        navigate('booking', { id: destination.id });
                      }}
                      className="flex items-center text-red-600 font-semibold hover:text-red-700 transition-all duration-300 hover:translate-x-2"
                    >
                      Explore <ArrowRight className="h-4 w-4 ml-1" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
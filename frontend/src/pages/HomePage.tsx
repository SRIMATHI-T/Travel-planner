import { useState, useEffect } from 'react';
import { MapPin, BookOpen, Hotel, ArrowRight, Globe, Users, Star } from 'lucide-react';
import { Page } from '../App';

interface HomePageProps {
  navigate: (page: Page, options?: { id?: string; email?: string; isSignup?: boolean }) => void;
}

export function HomePage({ navigate }: HomePageProps) {

  const heroImages = [
    'https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg', // Paris
    'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg', // Tokyo
    'https://images.pexels.com/photos/1024960/pexels-photo-1024960.jpeg', // Santorini
    'https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg', // Bali
    'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg'  // New York
  ];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(intervalId);
  }, [heroImages.length]);


  const features = [
    {
      icon: MapPin,
      title: 'Discover Destinations',
      description: 'Explore amazing destinations around the world with detailed guides and local insights.',
      action: () => navigate('destinations'),
      color: 'bg-red-50 text-red-600'
    },
    {
      icon: BookOpen,
      title: 'Travel Guides',
      description: 'Comprehensive travel guides with tips, itineraries, and local recommendations.',
      action: () => navigate('guides'),
      color: 'bg-red-100 text-red-700'
    },
    {
      icon: Hotel,
      title: 'Premium Hotels',
      description: 'Find and book the perfect accommodation for your journey.',
      action: () => navigate('hotels'),
      color: 'bg-red-50 text-red-600'
    }
  ];

  const stats = [
    { icon: Globe, number: '100+', label: 'Destinations' },
    { icon: Users, number: '10M+', label: 'Travelers' },
    { icon: Star, number: '4.9', label: 'Rating' }
  ];

  return (
    <div className="animate-fade-in-up">
      {/* Hero Section */}
      <section className="relative text-white min-h-screen flex items-center">
        <img
          src={heroImages[currentImageIndex]}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
        />
        <div className="hero-overlay"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <h1 className="text-hero text-white mb-6 animate-fade-in-up delay-100">
            Plan Your Perfect <span className="text-gradient bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200">Journey</span>
          </h1>
          <p className="text-subtitle text-white/90 mb-8 max-w-3xl mx-auto animate-fade-in-up delay-200">
            Discover extraordinary destinations, find expert travel guides, and book premium accommodations all in one place.
          </p>
          <div className="space-x-4 animate-fade-in-up delay-300">
            <button
              onClick={() => navigate('wander-guide')}
              className="btn-primary bg-white text-brand-600 hover:bg-gray-50 shadow-xl animate-glow"
            >
              🌍 Start Exploring
            </button>
            <button
              onClick={() => navigate('landing')}
              className="btn-secondary border-white text-white hover:bg-white hover:text-brand-600 backdrop-blur-sm"
            >
              Login
            </button>
          </div>

          {/* Hero Stats */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className={`card-glass text-center p-6 animate-scale-in delay-${(index + 4) * 100}`}>
                <stat.icon className="h-12 w-12 text-white mx-auto mb-4 animate-float" />
                <div className="text-4xl font-display font-bold text-white mb-2">{stat.number}</div>
                <div className="text-white/80 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 hero-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              Everything You Need for <span className="text-gradient">Travel</span>
            </h2>
            <p className="text-subtitle max-w-2xl mx-auto">
              From destination discovery to accommodation booking, we provide all the tools for your perfect trip.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`card-elevated p-8 cursor-pointer group animate-fade-in-up delay-${(index + 1) * 200}`}
                onClick={feature.action}
              >
                <div className={`w-16 h-16 rounded-2xl ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-display font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">{feature.description}</p>
                <div className="flex items-center text-brand-600 font-semibold group-hover:translate-x-2 transition-transform duration-300">
                  Explore <ArrowRight className="h-5 w-5 ml-2 group-hover:rotate-12 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative text-white py-24 overflow-hidden">
        <img
          src="https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover scale-110 animate-pulse-slow"
        />
        <div className="hero-overlay"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-6 animate-fade-in-up">
            Ready to Start Your <span className="text-gradient bg-clip-text text-transparent bg-gradient-to-r from-white to-yellow-300">Adventure</span>?
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto animate-fade-in-up delay-200">
            Join millions of travelers who trust us to plan their perfect trips.
          </p>
          <div className="space-x-4 animate-fade-in-up delay-400">
            <button
              onClick={() => navigate('wander-guide')}
              className="btn-primary bg-gradient-to-r from-brand-600 to-travel-sunset shadow-xl-brand animate-glow"
            >
              🌍 Start Exploring
            </button>
            <button
              onClick={() => navigate('guides')}
              className="btn-secondary border-white text-white hover:bg-white hover:text-brand-600 glass-strong"
            >
              Browse Guides
            </button>
          </div>
        </div>
      </section>


    </div>
  );
}
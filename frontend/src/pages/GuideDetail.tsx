import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, User, Clock, BookOpen, Share2, Star, MessageCircle } from 'lucide-react';
import { Page } from '../App';

type Navigate = (page: Page, options?: any) => void;

interface GuideDetailProps {
  guideId: string;
  navigate: Navigate;
}

interface GuideInfo {
  id: string;
  title: string;
  author: string;
  image: string;
  readTime?: string;
  category?: string;
  tags?: string[];
  coordinates?: [number, number];
}

const GUIDE_MINI_DB: Record<string, GuideInfo> = {
  'paris-guide': {
    id: 'paris-guide',
    title: 'The Ultimate City Guide',
    author: 'Paris Insider',
    image: 'https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg',
    readTime: '18 min read',
    category: 'France',
    tags: ['Paris', 'France', 'Art', 'Food', 'Culture', 'Romance'],
    coordinates: [48.8566, 2.3522]
  },
  'tokyo-guide': {
    id: 'tokyo-guide',
    title: 'Tokyo Travel Guide: Modern Meets Traditional',
    author: 'Tokyo Expert',
    image: 'https://images.pexels.com/photos/315191/pexels-photo-315191.jpeg',
    readTime: '16 min read',
    category: 'Japan',
    tags: ['Tokyo', 'Japan', 'Culture', 'Food', 'Technology', 'Temples'],
    coordinates: [35.6762, 139.6503]
  }
};

function useLocalSaved(guide: GuideInfo | null) {
  const [isSaved, setIsSaved] = useState<boolean>(() => {
    if (!guide) return false;
    try {
      const raw = localStorage.getItem('savedGuides');
      if (!raw) return false;
      const arr = JSON.parse(raw) as Array<{ id: string }>;
      return Array.isArray(arr) && arr.some(g => g.id === guide.id);
    } catch {
      return false;
    }
  });

  const toggleSaved = () => {
    if (!guide) return;
    try {
      const raw = localStorage.getItem('savedGuides');
      const list = raw ? (JSON.parse(raw) as any[]) : [];
      if (!isSaved) {
        const entry = { id: guide.id, title: guide.title, category: guide.category, image: guide.image };
        const next = Array.isArray(list) ? [...list.filter(g => g && g.id !== guide.id), entry] : [entry];
        localStorage.setItem('savedGuides', JSON.stringify(next));
        setIsSaved(true);
      } else {
        const next = Array.isArray(list) ? list.filter(g => g && g.id !== guide.id) : [];
        localStorage.setItem('savedGuides', JSON.stringify(next));
        setIsSaved(false);
      }
    } catch {
      // ignore
    }
  };

  return { isSaved, toggleSaved };
}

function useRecommendations(guide: GuideInfo | null) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hotels, setHotels] = useState<any[]>([]);
  const [foods, setFoods] = useState<any[]>([]);

  const qBase = useMemo(() => {
    if (!guide) return 'Travel';
    return guide.title.split(':')[0] || guide.category || 'Travel';
  }, [guide]);

  useEffect(() => {
    let ignore = false;
    async function run() {
      try {
        setError('');
        setLoading(true);
        const [hRes, fRes] = await Promise.all([
          fetch(`/api/places/search?query=${encodeURIComponent(`${qBase} best hotels`)}`),
          fetch(`/api/places/search?query=${encodeURIComponent(`${qBase} best restaurants`)}`)
        ]);
        const hJson = await hRes.json();
        const fJson = await fRes.json();
        if (!hRes.ok || !fRes.ok) throw new Error('Failed to load recommendations');
        if (ignore) return;
        setHotels(Array.isArray(hJson.places) ? hJson.places.slice(0, 6) : []);
        setFoods(Array.isArray(fJson.places) ? fJson.places.slice(0, 6) : []);
      } catch (e: any) {
        if (!ignore) setError(e?.message || 'Failed to load recommendations');
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    run();
    return () => { ignore = true; };
  }, [qBase]);

  const getPhoto = (p: any, w = 600, h = 400): string => {
    const mockUrl = p?.photos?.[0]?.imageUrl;
    if (mockUrl) return mockUrl;
    const name = p?.photos?.[0]?.name;
    if (name) return `/api/places/photo/${encodeURIComponent(name)}?maxWidth=${w}&maxHeight=${h}`;
    return 'https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg?auto=compress&cs=tinysrgb&w=800';
  };

  return { loading, error, hotels, foods, getPhoto };
}

function AskGuideWidget() {
  const [persons, setPersons] = useState<any[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [topic, setTopic] = useState('');
  const [answer, setAnswer] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch('/api/guide-persons');
        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || 'Failed to load guide persons');
        if (ignore) return;
        setPersons(Array.isArray(data) ? data : []);
        if (Array.isArray(data) && data.length) setSelected(data[0]._id);
      } catch (e: any) {
        if (!ignore) setErr(e?.message || 'Failed to load guide persons');
      }
    }
    load();
    return () => { ignore = true; };
  }, []);

  const ask = async () => {
    if (!selected) return;
    try {
      setErr('');
      setAnswer('');
      setLoading(true);
      const qp = topic ? `?topic=${encodeURIComponent(topic)}` : '';
      const res = await fetch(`/api/guide-persons/${selected}/quote${qp}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to fetch quote');
      setAnswer(data?.quote || '');
    } catch (e: any) {
      setErr(e?.message || 'Failed to fetch quote');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-16 bg-white border rounded-2xl p-6 shadow-sm">
      <div className="flex items-center mb-4">
        <MessageCircle className="h-5 w-5 text-red-600 mr-2" />
        <h3 className="text-xl font-bold text-gray-900">Ask the Guide</h3>
      </div>
      {err && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 text-sm text-red-700 rounded">{err}</div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="border rounded-lg px-3 py-2"
        >
          {persons.map(p => (
            <option key={p._id} value={p._id}>{p.name}{p.role ? ` — ${p.role}` : ''}</option>
          ))}
        </select>
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Ask a topic, e.g., budget, romance, family, food"
          className="border rounded-lg px-3 py-2 md:col-span-2"
        />
      </div>
      <div className="mt-3">
        <button onClick={ask} disabled={loading || !selected} className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50">
          {loading ? 'Asking…' : 'Ask'}
        </button>
      </div>
      {answer && (
        <div className="mt-4 p-4 bg-gray-50 border rounded-lg text-gray-800">{answer}</div>
      )}
    </div>
  );
}

export function GuideDetail({ guideId, navigate }: GuideDetailProps) {
  const guide: GuideInfo | null = GUIDE_MINI_DB[guideId] || null;
  const [toast, setToast] = useState('');
  const { isSaved, toggleSaved } = useLocalSaved(guide);
  const { loading, error, hotels, foods, getPhoto } = useRecommendations(guide);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      // Web Share API if available
      if ((navigator as any).share) {
        await (navigator as any).share({ title: guide?.title || 'Travel Guide', text: 'Check out this travel guide', url });
        return;
      }
    } catch {}
    try {
      await navigator.clipboard.writeText(url);
      showToast('Link copied to clipboard');
    } catch {
      showToast('Unable to copy link');
    }
  };

  return (
    <div className="min-h-screen bg-white animate-fade-in">
      {/* Header */}
      <div className="relative h-80 overflow-hidden">
        <img src={guide?.image || 'https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg?auto=compress&cs=tinysrgb&w=800'} alt={guide?.title || 'Guide'} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black bg-opacity-50" />
        <button onClick={() => navigate('travel-main')} className="absolute top-6 left-6 bg-white bg-opacity-90 p-3 rounded-full hover:bg-opacity-100 transition-all">
          <ArrowLeft className="h-6 w-6 text-gray-900" />
        </button>
        <div className="absolute bottom-6 left-6 right-6 text-white">
          <div className="max-w-4xl">
            <span className="inline-block bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">{guide?.category || 'Travel Guide'}</span>
            <h1 className="text-4xl md:text-5xl font-bold mt-3">{guide?.title || 'Travel Guide'}</h1>
            <div className="flex items-center space-x-6 text-lg mt-3">
              <div className="flex items-center"><User className="h-5 w-5 mr-2" /> <span>By {guide?.author || 'Travel Expert'}</span></div>
              <div className="flex items-center"><Clock className="h-5 w-5 mr-2" /> <span>{guide?.readTime || '10 min read'}</span></div>
              <div className="flex items-center"><BookOpen className="h-5 w-5 mr-2" /> <span>{new Date().toLocaleDateString()}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Tags and Actions */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex flex-wrap gap-2">
            {(guide?.tags || []).map((tag) => (
              <span key={tag} className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">#{tag}</span>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                toggleSaved();
                showToast(!isSaved ? 'Guide saved to favorites' : 'Removed from favorites');
              }}
              className={`px-4 py-2 rounded-lg font-semibold border transition-colors ${isSaved ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' : 'text-gray-700 border-gray-300 hover:bg-gray-50'}`}
              title={isSaved ? 'Remove from favorites' : 'Save to favorites'}
            >
              {isSaved ? 'Saved' : 'Save Guide'}
            </button>
            <button onClick={handleShare} className="flex items-center text-red-600 hover:text-red-700 font-semibold">
              <Share2 className="h-5 w-5 mr-2" /> Share
            </button>
          </div>
        </div>

        {/* Recommended */}
        <div>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-3xl font-bold text-gray-900">Recommended</h2>
            {loading && <span className="text-sm text-gray-500">Loading…</span>}
          </div>
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm">{error}</div>}

          {hotels.length > 0 && (
            <div className="mb-10">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Top Hotels</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {hotels.map((h, idx) => {
                  const name = h.displayName?.text || h.name || 'Hotel';
                  const rating = h.rating || 0;
                  const count = h.userRatingsTotal || 0;
                  const addr = h.formattedAddress || '';
                  return (
                    <div key={h.id || h.placeId || idx} className="bg-white rounded-xl shadow overflow-hidden hover:shadow-lg transition">
                      <img src={getPhoto(h)} alt={name} className="w-full h-40 object-cover" />
                      <div className="p-4">
                        <div className="flex items-start justify-between">
                          <h4 className="text-md font-semibold text-gray-900 mr-2 line-clamp-2">{name}</h4>
                          <div className="flex items-center text-sm text-gray-600 whitespace-nowrap">
                            <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                            {rating.toFixed ? rating.toFixed(1) : rating} ({count})
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{addr}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {foods.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Popular Restaurants & Foods</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {foods.map((f, idx) => {
                  const name = f.displayName?.text || f.name || 'Restaurant';
                  const rating = f.rating || 0;
                  const count = f.userRatingsTotal || 0;
                  const addr = f.formattedAddress || '';
                  return (
                    <div key={f.id || f.placeId || idx} className="bg-white rounded-xl shadow overflow-hidden hover:shadow-lg transition">
                      <img src={getPhoto(f)} alt={name} className="w-full h-40 object-cover" />
                      <div className="p-4">
                        <div className="flex items-start justify-between">
                          <h4 className="text-md font-semibold text-gray-900 mr-2 line-clamp-2">{name}</h4>
                          <div className="flex items-center text-sm text-gray-600 whitespace-nowrap">
                            <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                            {rating.toFixed ? rating.toFixed(1) : rating} ({count})
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{addr}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Ask the Guide */}
        <AskGuideWidget />

      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-gray-900 text-white rounded-full shadow-lg text-sm">
          {toast}
        </div>
      )}
    </div>
  );
}


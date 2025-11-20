import { useEffect, useState } from 'react';
import { Page } from '../App';
import { ArrowLeft, Bookmark, Trash2, ExternalLink } from 'lucide-react';

interface SavedGuide {
  id: string;
  title: string;
  category?: string;
  image?: string;
}

interface SavedGuidesPageProps {
  navigate: (page: Page, options?: any) => void;
}

export function SavedGuidesPage({ navigate }: SavedGuidesPageProps) {
  const [guides, setGuides] = useState<SavedGuide[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('savedGuides');
      const list = raw ? (JSON.parse(raw) as SavedGuide[]) : [];
      setGuides(Array.isArray(list) ? list : []);
    } catch {
      setGuides([]);
    }
  }, []);

  const removeGuide = (id: string) => {
    const next = guides.filter(g => g.id !== id);
    setGuides(next);
    localStorage.setItem('savedGuides', JSON.stringify(next));
  };

  return (
    <div className="min-h-screen bg-gray-50 animate-fade-in">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('travel-main')}
              className="inline-flex items-center px-3 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              <ArrowLeft className="h-4 w-4 mr-2" /> Back
            </button>
            <h1 className="text-xl font-bold text-gray-900">Saved Guides</h1>
          </div>
          <button
            onClick={() => navigate('guide-detail', { guideId: 'paris-guide' })}
            className="inline-flex items-center px-3 py-2 rounded-md bg-red-600 text-white hover:bg-red-700"
          >
            <Bookmark className="h-4 w-4 mr-2" /> Explore Guides
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {guides.length === 0 ? (
          <div className="bg-white border rounded-xl p-8 text-center text-gray-600">
            You don't have any saved guides yet. Open a guide and click "Save Guide" to add it here.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {guides.map((g) => (
              <div key={g.id} className="bg-white rounded-xl border shadow-sm overflow-hidden flex flex-col">
                <div className="h-40 bg-gray-100">
                  <img
                    src={g.image || 'https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg?auto=compress&cs=tinysrgb&w=800'}
                    alt={g.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="text-sm text-red-600 font-medium">{g.category || 'Guide'}</div>
                  <div className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{g.title}</div>
                  <div className="mt-auto flex items-center justify-between">
                    <button
                      onClick={() => navigate('guide-detail', { guideId: g.id })}
                      className="inline-flex items-center px-3 py-2 rounded-md bg-red-600 text-white hover:bg-red-700"
                    >
                      Open <ExternalLink className="h-4 w-4 ml-2" />
                    </button>
                    <button
                      onClick={() => removeGuide(g.id)}
                      className="inline-flex items-center px-3 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

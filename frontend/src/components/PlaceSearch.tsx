import { useState, FormEvent } from 'react';
import axios from 'axios';
import type { Place, PlaceDetails } from '../types/places';

const PlaceSearch = () => {
    const [query, setQuery] = useState('');
    const [places, setPlaces] = useState<Place[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedPlace, setSelectedPlace] = useState<PlaceDetails | null>(null);

    const searchPlaces = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.get<Place[]>(`/api/places/search?query=${encodeURIComponent(query)}`);
            setPlaces(response.data);
        } catch (error) {
            console.error('Error searching places:', error);
            alert('Failed to search places. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getPlaceDetails = async (placeId: string) => {
        try {
            const response = await axios.get(`/api/places/details/${placeId}`);
            setSelectedPlace(response.data);
        } catch (error) {
            console.error('Error getting place details:', error);
            alert('Failed to get place details. Please try again.');
        }
    };

    return (
        <div className="container mx-auto p-4">
            <form onSubmit={searchPlaces} className="mb-8">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for famous places..."
                        className="flex-1 p-2 border rounded"
                        required
                    />
                    <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        disabled={loading}
                    >
                        {loading ? 'Searching...' : 'Search'}
                    </button>
                </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {places.map((place) => (
                    <div
                        key={place.id}
                        className="border rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
                    >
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
                            <h3 className="text-xl font-semibold mb-2">{place.name}</h3>
                            <p className="text-gray-600 mb-2">{place.address}</p>
                            {place.rating && (
                                <div className="flex items-center mb-2">
                                    <span className="text-yellow-500">★</span>
                                    <span className="ml-1">{place.rating}</span>
                                    <span className="text-gray-500 text-sm ml-2">
                                        ({place.userRatingsTotal} reviews)
                                    </span>
                                </div>
                            )}
                            <button
                                onClick={() => getPlaceDetails(place.id)}
                                className="mt-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                            >
                                View Details
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {selectedPlace && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex justify-between items-start mb-4">
                            <h2 className="text-2xl font-bold">{selectedPlace.name}</h2>
                            <button
                                onClick={() => setSelectedPlace(null)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ✕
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
                            <p><strong>Address:</strong> {selectedPlace.address}</p>
                            {selectedPlace.phoneNumber && (
                                <p><strong>Phone:</strong> {selectedPlace.phoneNumber}</p>
                            )}
                            {selectedPlace.website && (
                                <p>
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
                                    <ul className="mt-2 space-y-1">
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
                                                    <span className="text-yellow-500">
                                                        {'★'.repeat(review.rating)}
                                                    </span>
                                                    <span className="text-gray-500 ml-2">
                                                        by {review.author_name}
                                                    </span>
                                                </div>
                                                <p>{review.text}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PlaceSearch;
interface Place {
    id: string;
    name: string;
    address: string;
    rating?: number;
    userRatingsTotal?: number;
    photo?: string;
    location: {
        lat: number;
        lng: number;
    };
}

interface PlaceDetails {
    name: string;
    address: string;
    phoneNumber?: string;
    rating?: number;
    website?: string;
    openingHours?: string[];
    reviews?: {
        rating: number;
        author_name: string;
        text: string;
    }[];
    photos?: string[];
}

export type { Place, PlaceDetails };
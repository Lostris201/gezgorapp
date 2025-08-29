export interface UserInput {
  location: {
    city: string;
    district: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  budget: 'low' | 'medium' | 'high';
  personType: 'couple' | 'friends' | 'tourist' | 'family' | 'solo';
  venueCategory: 'food-drink' | 'entertainment' | 'culture-art' | 'nature-travel' | 'shopping';
}

export interface Venue {
  id: string;
  name: string;
  category: string;
  address: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  rating: number;
  priceLevel: number;
  photos: string[];
  reviews: Review[];
  atmosphere: string[];
  budgetCategory: 'low' | 'medium' | 'high';
  suitableFor: string[];
}

export interface Review {
  text: string;
  rating: number;
  keywords: string[];
}

export interface Route {
  venues: Venue[];
  totalDistance: number;
  totalDuration: number;
  transportationType: 'walking' | 'driving' | 'transit';
  waypoints: {
    latitude: number;
    longitude: number;
  }[];
}
import axios from 'axios';
import {Venue, UserInput} from '../types';
import {config} from '../config';

const GOOGLE_PLACES_API_KEY = config.GOOGLE_PLACES_API_KEY;

interface GooglePlaceResult {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  rating?: number;
  price_level?: number;
  photos?: Array<{
    photo_reference: string;
  }>;
  reviews?: Array<{
    text: string;
    rating: number;
  }>;
  types: string[];
}

class PlacesService {
  private baseURL = 'https://maps.googleapis.com/maps/api/place';

  async searchVenues(userInput: UserInput): Promise<Venue[]> {
    try {
      const query = this.buildSearchQuery(userInput);
      const response = await axios.get(
        `${this.baseURL}/textsearch/json`,
        {
          params: {
            query,
            key: GOOGLE_PLACES_API_KEY,
            language: 'tr',
            region: 'tr',
          },
        },
      );

      const venues = response.data.results.map((place: GooglePlaceResult) => 
        this.mapGooglePlaceToVenue(place, userInput)
      );

      return venues;
    } catch (error) {
      console.error('Error fetching venues:', error);
      return this.getMockVenues(userInput);
    }
  }

  async getVenueDetails(placeId: string): Promise<any> {
    try {
      const response = await axios.get(
        `${this.baseURL}/details/json`,
        {
          params: {
            place_id: placeId,
            fields: 'name,formatted_address,geometry,rating,price_level,photos,reviews,types',
            key: GOOGLE_PLACES_API_KEY,
            language: 'tr',
          },
        },
      );

      return response.data.result;
    } catch (error) {
      console.error('Error fetching venue details:', error);
      return null;
    }
  }

  private buildSearchQuery(userInput: UserInput): string {
    const categoryMap = {
      'food-drink': 'restaurant cafe',
      'entertainment': 'bar nightclub entertainment',
      'culture-art': 'museum gallery theater',
      'nature-travel': 'park garden nature',
      'shopping': 'shopping mall store',
    };

    const category = categoryMap[userInput.venueCategory] || '';
    return `${category} in ${userInput.location.district} ${userInput.location.city}`;
  }

  private mapGooglePlaceToVenue(place: GooglePlaceResult, userInput: UserInput): Venue {
    return {
      id: place.place_id,
      name: place.name,
      category: this.getCategoryFromTypes(place.types),
      address: place.formatted_address,
      coordinates: {
        latitude: place.geometry.location.lat,
        longitude: place.geometry.location.lng,
      },
      rating: place.rating || 0,
      priceLevel: place.price_level || 2,
      photos: place.photos?.map(photo => 
        `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${photo.photo_reference}&key=${GOOGLE_PLACES_API_KEY}`
      ) || [],
      reviews: place.reviews?.map(review => ({
        text: review.text,
        rating: review.rating,
        keywords: this.extractKeywords(review.text),
      })) || [],
      atmosphere: this.extractAtmosphere(place.reviews || []),
      budgetCategory: this.mapPriceLevelToBudget(place.price_level || 2),
      suitableFor: this.getSuitableFor(userInput.personType),
    };
  }

  private getCategoryFromTypes(types: string[]): string {
    const categoryMapping: {[key: string]: string} = {
      restaurant: 'Restoran',
      cafe: 'Kafe',
      bar: 'Bar',
      night_club: 'Gece Kulübü',
      museum: 'Müze',
      art_gallery: 'Sanat Galerisi',
      park: 'Park',
      shopping_mall: 'Alışveriş Merkezi',
    };

    for (const type of types) {
      if (categoryMapping[type]) {
        return categoryMapping[type];
      }
    }
    return 'Genel';
  }

  private extractKeywords(text: string): string[] {
    const keywords = [
      'romantik', 'eğlenceli', 'sakin', 'canlı', 'manzaralı', 'samimi', 'ferah',
      'nostalgik', 'modern', 'geleneksel', 'lüks', 'uygun fiyat', 'kaliteli',
    ];
    
    return keywords.filter(keyword => 
      text.toLowerCase().includes(keyword.toLowerCase())
    );
  }

  private extractAtmosphere(reviews: any[]): string[] {
    const allKeywords = reviews.flatMap(review => 
      this.extractKeywords(review.text)
    );
    
    const keywordCounts = allKeywords.reduce((acc, keyword) => {
      acc[keyword] = (acc[keyword] || 0) + 1;
      return acc;
    }, {} as {[key: string]: number});

    return Object.entries(keywordCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([keyword]) => keyword);
  }

  private mapPriceLevelToBudget(priceLevel: number): 'low' | 'medium' | 'high' {
    if (priceLevel <= 1) return 'low';
    if (priceLevel <= 2) return 'medium';
    return 'high';
  }

  private getSuitableFor(personType: string): string[] {
    const suitabilityMap: {[key: string]: string[]} = {
      couple: ['romantik', 'samimi', 'sakin'],
      friends: ['eğlenceli', 'canlı', 'sosyal'],
      tourist: ['manzaralı', 'kültürel', 'popüler'],
      family: ['aile dostu', 'geniş', 'sakin'],
      solo: ['rahat', 'sakin', 'kitap okumaya uygun'],
    };
    
    return suitabilityMap[personType] || ['genel'];
  }

  private getMockVenues(userInput: UserInput): Venue[] {
    return [
      {
        id: 'mock-1',
        name: 'Örnek Restoran',
        category: 'Restoran',
        address: `${userInput.location.district}, ${userInput.location.city}`,
        coordinates: {latitude: 41.0082, longitude: 28.9784},
        rating: 4.5,
        priceLevel: 2,
        photos: [],
        reviews: [],
        atmosphere: ['samimi', 'lezzetli'],
        budgetCategory: userInput.budget,
        suitableFor: this.getSuitableFor(userInput.personType),
      },
      {
        id: 'mock-2',
        name: 'Güzel Kafe',
        category: 'Kafe',
        address: `${userInput.location.district}, ${userInput.location.city}`,
        coordinates: {latitude: 41.0083, longitude: 28.9785},
        rating: 4.2,
        priceLevel: 1,
        photos: [],
        reviews: [],
        atmosphere: ['sakin', 'ferah'],
        budgetCategory: userInput.budget,
        suitableFor: this.getSuitableFor(userInput.personType),
      },
    ];
  }
}

export default new PlacesService();
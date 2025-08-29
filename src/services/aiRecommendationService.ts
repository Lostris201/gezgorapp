import {Venue, UserInput} from '../types';

interface RecommendationWeights {
  budget: number;
  personType: number;
  atmosphere: number;
  rating: number;
  distance: number;
}

class AIRecommendationService {
  private weights: RecommendationWeights = {
    budget: 0.25,
    personType: 0.25,
    atmosphere: 0.20,
    rating: 0.20,
    distance: 0.10,
  };

  async getRecommendations(
    venues: Venue[],
    userInput: UserInput,
  ): Promise<Venue[]> {
    const scoredVenues = venues.map(venue => ({
      ...venue,
      score: this.calculateVenueScore(venue, userInput),
    }));

    const sortedVenues = scoredVenues
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    return this.diversifyRecommendations(sortedVenues, userInput);
  }

  private calculateVenueScore(venue: Venue, userInput: UserInput): number {
    let score = 0;

    score += this.calculateBudgetScore(venue, userInput) * this.weights.budget;
    score += this.calculatePersonTypeScore(venue, userInput) * this.weights.personType;
    score += this.calculateAtmosphereScore(venue, userInput) * this.weights.atmosphere;
    score += this.calculateRatingScore(venue) * this.weights.rating;
    score += this.calculateDistanceScore(venue, userInput) * this.weights.distance;

    return Math.min(score, 1.0);
  }

  private calculateBudgetScore(venue: Venue, userInput: UserInput): number {
    const budgetMap = {low: 1, medium: 2, high: 3};
    const userBudgetLevel = budgetMap[userInput.budget];
    const venueBudgetLevel = budgetMap[venue.budgetCategory];

    if (venueBudgetLevel <= userBudgetLevel) {
      return 1.0;
    } else if (venueBudgetLevel === userBudgetLevel + 1) {
      return 0.5;
    }
    return 0.1;
  }

  private calculatePersonTypeScore(venue: Venue, userInput: UserInput): number {
    const personTypeKeywords = {
      couple: ['romantik', 'samimi', 'sakin', 'manzaralı'],
      friends: ['eğlenceli', 'canlı', 'sosyal', 'müzik'],
      tourist: ['popüler', 'manzaralı', 'kültürel', 'tarihi'],
      family: ['aile dostu', 'geniş', 'çocuk dostu', 'sakin'],
      solo: ['rahat', 'sakin', 'kitap okuma', 'wifi'],
    };

    const preferredKeywords = personTypeKeywords[userInput.personType] || [];
    const matchingKeywords = venue.atmosphere.filter(keyword =>
      preferredKeywords.some(preferred => 
        keyword.toLowerCase().includes(preferred.toLowerCase())
      )
    );

    return Math.min(matchingKeywords.length / preferredKeywords.length, 1.0);
  }

  private calculateAtmosphereScore(venue: Venue, userInput: UserInput): number {
    const categoryAtmosphereMap = {
      'food-drink': ['lezzetli', 'samimi', 'kaliteli'],
      'entertainment': ['eğlenceli', 'canlı', 'müzikli'],
      'culture-art': ['kültürel', 'sakin', 'eğitici'],
      'nature-travel': ['manzaralı', 'sakin', 'temiz hava'],
      'shopping': ['çeşitli', 'modern', 'uygun fiyat'],
    };

    const expectedAtmosphere = categoryAtmosphereMap[userInput.venueCategory] || [];
    const matchingAtmosphere = venue.atmosphere.filter(keyword =>
      expectedAtmosphere.some(expected => 
        keyword.toLowerCase().includes(expected.toLowerCase())
      )
    );

    if (expectedAtmosphere.length === 0) return 0.5;
    return Math.min(matchingAtmosphere.length / expectedAtmosphere.length, 1.0);
  }

  private calculateRatingScore(venue: Venue): number {
    return Math.min(venue.rating / 5.0, 1.0);
  }

  private calculateDistanceScore(venue: Venue, userInput: UserInput): number {
    if (!userInput.location.coordinates) return 0.5;

    const distance = this.calculateDistance(
      userInput.location.coordinates,
      venue.coordinates
    );

    if (distance <= 1) return 1.0;
    if (distance <= 5) return 0.8;
    if (distance <= 10) return 0.6;
    if (distance <= 20) return 0.4;
    return 0.2;
  }

  private calculateDistance(
    point1: {latitude: number; longitude: number},
    point2: {latitude: number; longitude: number},
  ): number {
    const R = 6371;
    const dLat = this.deg2rad(point2.latitude - point1.latitude);
    const dLon = this.deg2rad(point2.longitude - point1.longitude);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(point1.latitude)) *
        Math.cos(this.deg2rad(point2.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  private diversifyRecommendations(venues: Venue[], userInput: UserInput): Venue[] {
    const diversified: Venue[] = [];
    const usedCategories = new Set<string>();

    venues.forEach(venue => {
      if (diversified.length >= 5) return;

      if (!usedCategories.has(venue.category) || diversified.length < 3) {
        diversified.push(venue);
        usedCategories.add(venue.category);
      }
    });

    if (diversified.length < 3) {
      const remaining = venues.filter(v => !diversified.includes(v));
      diversified.push(...remaining.slice(0, 3 - diversified.length));
    }

    return diversified;
  }

  analyzeUserPreferences(userInput: UserInput): string {
    const insights = [];

    if (userInput.personType === 'couple') {
      insights.push('Romantik ve samimi mekanlar önerilecek');
    } else if (userInput.personType === 'friends') {
      insights.push('Eğlenceli ve sosyal ortamlar öncelenecek');
    }

    if (userInput.budget === 'high') {
      insights.push('Premium ve lüks seçenekler dahil edilecek');
    } else if (userInput.budget === 'low') {
      insights.push('Ekonomik ve uygun fiyatlı mekanlar öncelenecek');
    }

    return insights.join('. ') || 'Genel tercihlerinize göre öneriler hazırlanacak';
  }
}

export default new AIRecommendationService();
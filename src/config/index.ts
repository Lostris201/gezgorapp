export const config = {
  GOOGLE_PLACES_API_KEY: 'YOUR_GOOGLE_PLACES_API_KEY_HERE',
  GOOGLE_MAPS_API_KEY: 'YOUR_GOOGLE_MAPS_API_KEY_HERE',
  
  // Default coordinates for Istanbul if location permission is not granted
  DEFAULT_LOCATION: {
    latitude: 41.0082,
    longitude: 28.9784,
  },
  
  // Maximum number of venues to show in recommendations
  MAX_RECOMMENDATIONS: 5,
  
  // Maximum distance for venue search (in km)
  MAX_SEARCH_RADIUS: 50,
};
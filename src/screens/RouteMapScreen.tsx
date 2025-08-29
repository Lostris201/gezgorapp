import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import MapView, {Marker, Polyline, PROVIDER_GOOGLE} from 'react-native-maps';
import {Venue, UserInput, Route} from '../types';

const {width, height} = Dimensions.get('window');

interface RouteMapScreenProps {
  route: {
    params: {
      venues: Venue[];
      userInput: UserInput;
    };
  };
  navigation: any;
}

const TRANSPORTATION_OPTIONS = [
  {key: 'walking', label: 'Yürüyerek', icon: '🚶‍♂️'},
  {key: 'driving', label: 'Araçla', icon: '🚗'},
  {key: 'transit', label: 'Toplu Taşıma', icon: '🚌'},
];

const RouteMapScreen: React.FC<RouteMapScreenProps> = ({route, navigation}) => {
  const {venues, userInput} = route.params;
  const [transportationType, setTransportationType] = useState<'walking' | 'driving' | 'transit'>('driving');
  const [routeData, setRouteData] = useState<Route | null>(null);
  const [loading, setLoading] = useState(false);
  const [routeCoordinates, setRouteCoordinates] = useState<{latitude: number; longitude: number}[]>([]);

  useEffect(() => {
    calculateRoute();
  }, [transportationType]);

  const calculateRoute = async () => {
    if (venues.length < 2) return;

    setLoading(true);
    try {
      const optimizedRoute = await optimizeRoute(venues);
      
      const totalDistance = calculateTotalDistance(optimizedRoute);
      const totalDuration = estimateTotalDuration(optimizedRoute, transportationType);
      
      const routeCoords = optimizedRoute.map(venue => venue.coordinates);
      
      const newRoute: Route = {
        venues: optimizedRoute,
        totalDistance,
        totalDuration,
        transportationType,
        waypoints: routeCoords,
      };
      
      setRouteData(newRoute);
      setRouteCoordinates(routeCoords);
    } catch (error) {
      console.error('Error calculating route:', error);
      Alert.alert('Hata', 'Rota hesaplanırken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const optimizeRoute = async (venuesList: Venue[]): Promise<Venue[]> => {
    if (venuesList.length <= 2) return venuesList;

    const startVenue = venuesList[0];
    const remainingVenues = venuesList.slice(1);
    const optimizedRoute = [startVenue];
    let currentVenue = startVenue;

    while (remainingVenues.length > 0) {
      let nearestIndex = 0;
      let shortestDistance = calculateDistance(
        currentVenue.coordinates,
        remainingVenues[0].coordinates,
      );

      for (let i = 1; i < remainingVenues.length; i++) {
        const distance = calculateDistance(
          currentVenue.coordinates,
          remainingVenues[i].coordinates,
        );
        if (distance < shortestDistance) {
          shortestDistance = distance;
          nearestIndex = i;
        }
      }

      const nextVenue = remainingVenues[nearestIndex];
      optimizedRoute.push(nextVenue);
      currentVenue = nextVenue;
      remainingVenues.splice(nearestIndex, 1);
    }

    return optimizedRoute;
  };

  const calculateDistance = (
    point1: {latitude: number; longitude: number},
    point2: {latitude: number; longitude: number},
  ): number => {
    const R = 6371;
    const dLat = deg2rad(point2.latitude - point1.latitude);
    const dLon = deg2rad(point2.longitude - point1.longitude);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(point1.latitude)) *
        Math.cos(deg2rad(point2.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const deg2rad = (deg: number): number => {
    return deg * (Math.PI / 180);
  };

  const calculateTotalDistance = (venuesList: Venue[]): number => {
    let total = 0;
    for (let i = 0; i < venuesList.length - 1; i++) {
      total += calculateDistance(venuesList[i].coordinates, venuesList[i + 1].coordinates);
    }
    return total;
  };

  const estimateTotalDuration = (venuesList: Venue[], transport: string): number => {
    const distance = calculateTotalDistance(venuesList);
    const speeds = {
      walking: 5,
      driving: 30,
      transit: 20,
    };
    const speed = speeds[transport as keyof typeof speeds] || 30;
    return (distance / speed) * 60;
  };

  const getMapRegion = () => {
    if (venues.length === 0) return null;

    let minLat = venues[0].coordinates.latitude;
    let maxLat = venues[0].coordinates.latitude;
    let minLng = venues[0].coordinates.longitude;
    let maxLng = venues[0].coordinates.longitude;

    venues.forEach(venue => {
      minLat = Math.min(minLat, venue.coordinates.latitude);
      maxLat = Math.max(maxLat, venue.coordinates.latitude);
      minLng = Math.min(minLng, venue.coordinates.longitude);
      maxLng = Math.max(maxLng, venue.coordinates.longitude);
    });

    const latDelta = (maxLat - minLat) * 1.5 || 0.01;
    const lngDelta = (maxLng - minLng) * 1.5 || 0.01;

    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: Math.max(latDelta, 0.01),
      longitudeDelta: Math.max(lngDelta, 0.01),
    };
  };

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) {
      return `${Math.round(minutes)} dk`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    return `${hours}s ${remainingMinutes}dk`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Rota Haritası</Text>
        <Text style={styles.subtitle}>
          {venues.length} mekan • {routeData ? routeData.totalDistance.toFixed(1) : '0'} km
        </Text>
      </View>

      <View style={styles.transportationOptions}>
        {TRANSPORTATION_OPTIONS.map(option => (
          <TouchableOpacity
            key={option.key}
            style={[
              styles.transportButton,
              transportationType === option.key && styles.selectedTransport,
            ]}
            onPress={() => setTransportationType(option.key as any)}>
            <Text style={styles.transportIcon}>{option.icon}</Text>
            <Text
              style={[
                styles.transportText,
                transportationType === option.key && styles.selectedTransportText,
              ]}>
              {option.label}
            </Text>
            {routeData && (
              <Text
                style={[
                  styles.durationText,
                  transportationType === option.key && styles.selectedDurationText,
                ]}>
                {formatDuration(routeData.totalDuration)}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={getMapRegion()}
        showsUserLocation={true}
        showsMyLocationButton={true}>
        {venues.map((venue, index) => (
          <Marker
            key={venue.id}
            coordinate={venue.coordinates}
            title={venue.name}
            description={venue.category}>
            <View style={styles.markerContainer}>
              <View style={[styles.marker, {backgroundColor: index === 0 ? '#4CAF50' : '#2196F3'}]}>
                <Text style={styles.markerText}>{index + 1}</Text>
              </View>
            </View>
          </Marker>
        ))}
        
        {routeCoordinates.length > 1 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#FF5722"
            strokeWidth={4}
            lineDashPattern={[10, 5]}
          />
        )}
      </MapView>

      <ScrollView style={styles.venuesList} horizontal showsHorizontalScrollIndicator={false}>
        {routeData?.venues.map((venue, index) => (
          <View key={venue.id} style={styles.venueItem}>
            <View style={[styles.venueNumber, {backgroundColor: index === 0 ? '#4CAF50' : '#2196F3'}]}>
              <Text style={styles.venueNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.venueName} numberOfLines={2}>
              {venue.name}
            </Text>
            <Text style={styles.venueCategory}>{venue.category}</Text>
            {index < routeData.venues.length - 1 && (
              <Text style={styles.nextVenueDistance}>
                → {calculateDistance(venue.coordinates, routeData.venues[index + 1].coordinates).toFixed(1)} km
              </Text>
            )}
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={styles.startNavigationButton}
        onPress={() => {
          Alert.alert(
            'Navigasyon',
            'Google Maps ile navigasyona başlayalım mı?',
            [
              {text: 'İptal', style: 'cancel'},
              {text: 'Evet', onPress: () => console.log('Start navigation')},
            ]
          );
        }}>
        <Text style={styles.startNavigationText}>Navigasyonu Başlat</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: 'white',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  transportationOptions: {
    backgroundColor: 'white',
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  transportButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    marginHorizontal: 5,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  selectedTransport: {
    backgroundColor: '#2196F3',
  },
  transportIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  transportText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  selectedTransportText: {
    color: 'white',
    fontWeight: 'bold',
  },
  durationText: {
    fontSize: 10,
    color: '#999',
  },
  selectedDurationText: {
    color: 'rgba(255,255,255,0.8)',
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
  },
  marker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  markerText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  venuesList: {
    backgroundColor: 'white',
    maxHeight: 120,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  venueItem: {
    width: 140,
    padding: 10,
    alignItems: 'center',
  },
  venueNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  venueNumberText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  venueName: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 2,
  },
  venueCategory: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  nextVenueDistance: {
    fontSize: 10,
    color: '#2196F3',
    fontWeight: 'bold',
  },
  startNavigationButton: {
    backgroundColor: '#4CAF50',
    margin: 15,
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  startNavigationText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default RouteMapScreen;
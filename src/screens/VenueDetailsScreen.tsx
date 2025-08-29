import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Linking,
} from 'react-native';
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import {Venue, UserInput} from '../types';

const {width} = Dimensions.get('window');

interface VenueDetailsScreenProps {
  route: {
    params: {
      venue: Venue;
      userInput: UserInput;
    };
  };
  navigation: any;
}

const VenueDetailsScreen: React.FC<VenueDetailsScreenProps> = ({
  route,
  navigation,
}) => {
  const {venue, userInput} = route.params;

  const getBudgetIcon = (category: 'low' | 'medium' | 'high') => {
    switch (category) {
      case 'low':
        return '💰';
      case 'medium':
        return '💰💰';
      case 'high':
        return '💰💰💰';
      default:
        return '💰💰';
    }
  };

  const getRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const stars = '⭐'.repeat(fullStars);
    return hasHalfStar ? stars + '⭐' : stars;
  };

  const openMaps = () => {
    const url = `https://maps.google.com/maps?daddr=${venue.coordinates.latitude},${venue.coordinates.longitude}`;
    Linking.openURL(url);
  };

  const getDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${venue.coordinates.latitude},${venue.coordinates.longitude}&travelmode=driving`;
    Linking.openURL(url);
  };

  return (
    <ScrollView style={styles.container}>
      {venue.photos.length > 0 ? (
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.imageContainer}>
          {venue.photos.map((photo, index) => (
            <Image key={index} source={{uri: photo}} style={styles.image} />
          ))}
        </ScrollView>
      ) : (
        <View style={[styles.image, styles.placeholderImage]}>
          <Text style={styles.placeholderText}>📍</Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name}>{venue.name}</Text>
          <Text style={styles.category}>{venue.category}</Text>
        </View>

        <View style={styles.ratingSection}>
          <Text style={styles.rating}>
            {getRatingStars(venue.rating)} {venue.rating.toFixed(1)}
          </Text>
          <Text style={styles.budget}>
            {getBudgetIcon(venue.budgetCategory)}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Adres</Text>
          <Text style={styles.address}>{venue.address}</Text>
        </View>

        {venue.atmosphere.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>✨ Atmosfer</Text>
            <View style={styles.atmosphereContainer}>
              {venue.atmosphere.map((tag, index) => (
                <View key={index} style={styles.atmosphereTag}>
                  <Text style={styles.atmosphereText}>#{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {venue.suitableFor.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>👥 Uygun</Text>
            <View style={styles.suitableContainer}>
              {venue.suitableFor.map((suitable, index) => (
                <View key={index} style={styles.suitableTag}>
                  <Text style={styles.suitableText}>{suitable}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {venue.reviews.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💬 Yorumlar</Text>
            {venue.reviews.slice(0, 3).map((review, index) => (
              <View key={index} style={styles.reviewItem}>
                <Text style={styles.reviewRating}>
                  {getRatingStars(review.rating)}
                </Text>
                <Text style={styles.reviewText} numberOfLines={3}>
                  {review.text}
                </Text>
                {review.keywords.length > 0 && (
                  <View style={styles.reviewKeywords}>
                    {review.keywords.map((keyword, keywordIndex) => (
                      <Text key={keywordIndex} style={styles.reviewKeyword}>
                        #{keyword}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🗺️ Konum</Text>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={{
              latitude: venue.coordinates.latitude,
              longitude: venue.coordinates.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}>
            <Marker
              coordinate={venue.coordinates}
              title={venue.name}
              description={venue.address}
            />
          </MapView>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton} onPress={getDirections}>
            <Text style={styles.actionButtonText}>🧭 Yol Tarifi Al</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={openMaps}>
            <Text style={styles.actionButtonText}>🗺️ Haritada Aç</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.addToRouteButton}
          onPress={() => {
            navigation.navigate('Recommendations', {
              userInput,
              selectedVenue: venue,
            });
          }}>
          <Text style={styles.addToRouteButtonText}>
            + Rotaya Ekle
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  imageContainer: {
    height: 250,
  },
  image: {
    width,
    height: 250,
  },
  placeholderImage: {
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 64,
    color: '#ccc',
  },
  content: {
    backgroundColor: 'white',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  header: {
    marginBottom: 15,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  category: {
    fontSize: 18,
    color: '#2196F3',
    fontWeight: '600',
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f0f0f0',
  },
  rating: {
    fontSize: 18,
    fontWeight: '600',
  },
  budget: {
    fontSize: 24,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  address: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  atmosphereContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  atmosphereTag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  atmosphereText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
  },
  suitableContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suitableTag: {
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  suitableText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
  },
  reviewItem: {
    marginBottom: 15,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
  },
  reviewRating: {
    fontSize: 14,
    marginBottom: 8,
  },
  reviewText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewKeywords: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  reviewKeyword: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  map: {
    height: 200,
    borderRadius: 10,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  addToRouteButton: {
    backgroundColor: '#4CAF50',
    padding: 18,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 20,
  },
  addToRouteButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default VenueDetailsScreen;
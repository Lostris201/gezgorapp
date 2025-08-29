import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import {Venue} from '../types';

const {width} = Dimensions.get('window');

interface VenueCardProps {
  venue: Venue;
  onPress: () => void;
  onSelectForRoute?: () => void;
  isSelected?: boolean;
}

const VenueCard: React.FC<VenueCardProps> = ({
  venue,
  onPress,
  onSelectForRoute,
  isSelected = false,
}) => {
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

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.card}>
        {venue.photos.length > 0 ? (
          <Image source={{uri: venue.photos[0]}} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.placeholderImage]}>
            <Text style={styles.placeholderText}>📍</Text>
          </View>
        )}
        
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.name} numberOfLines={2}>
              {venue.name}
            </Text>
            {onSelectForRoute && (
              <TouchableOpacity
                style={[
                  styles.selectButton,
                  isSelected && styles.selectedButton,
                ]}
                onPress={onSelectForRoute}>
                <Text
                  style={[
                    styles.selectButtonText,
                    isSelected && styles.selectedButtonText,
                  ]}>
                  {isSelected ? '✓' : '+'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
          
          <Text style={styles.category}>{venue.category}</Text>
          <Text style={styles.address} numberOfLines={2}>
            {venue.address}
          </Text>
          
          <View style={styles.details}>
            <View style={styles.rating}>
              <Text style={styles.ratingText}>
                {getRatingStars(venue.rating)} {venue.rating.toFixed(1)}
              </Text>
            </View>
            <Text style={styles.budget}>
              {getBudgetIcon(venue.budgetCategory)}
            </Text>
          </View>
          
          {venue.atmosphere.length > 0 && (
            <View style={styles.atmosphere}>
              {venue.atmosphere.slice(0, 3).map((tag, index) => (
                <View key={index} style={styles.atmosphereTag}>
                  <Text style={styles.atmosphereText}>#{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 15,
    marginVertical: 8,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
  },
  placeholderImage: {
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 48,
    color: '#ccc',
  },
  content: {
    padding: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  selectButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedButton: {
    backgroundColor: '#4CAF50',
  },
  selectButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  selectedButtonText: {
    color: 'white',
  },
  category: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: '#333',
  },
  budget: {
    fontSize: 16,
  },
  atmosphere: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  atmosphereTag: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  atmosphereText: {
    fontSize: 12,
    color: '#666',
  },
});

export default VenueCard;
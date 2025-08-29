import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {UserInput, Venue} from '../types';
import VenueCard from '../components/VenueCard';
import placesService from '../services/placesService';
import aiRecommendationService from '../services/aiRecommendationService';

interface RecommendationsScreenProps {
  navigation: any;
  route: {
    params: {
      userInput: UserInput;
    };
  };
}

const RecommendationsScreen: React.FC<RecommendationsScreenProps> = ({
  navigation,
  route,
}) => {
  const {userInput} = route.params;
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVenues, setSelectedVenues] = useState<Venue[]>([]);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      
      const searchResults = await placesService.searchVenues(userInput);
      
      const recommendations = await aiRecommendationService.getRecommendations(
        searchResults,
        userInput,
      );
      
      setVenues(recommendations);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      Alert.alert('Hata', 'Öneriler alınırken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleVenuePress = (venue: Venue) => {
    navigation.navigate('VenueDetails', {venue, userInput});
  };

  const handleSelectForRoute = (venue: Venue) => {
    setSelectedVenues(prev => {
      const isAlreadySelected = prev.find(v => v.id === venue.id);
      if (isAlreadySelected) {
        return prev.filter(v => v.id !== venue.id);
      } else {
        if (prev.length >= 5) {
          Alert.alert('Limit', 'En fazla 5 mekan seçebilirsiniz.');
          return prev;
        }
        return [...prev, venue];
      }
    });
  };

  const handleCreateRoute = () => {
    if (selectedVenues.length < 2) {
      Alert.alert('Uyarı', 'Rota oluşturmak için en az 2 mekan seçmelisiniz.');
      return;
    }
    
    navigation.navigate('RouteMap', {
      venues: selectedVenues,
      userInput,
    });
  };

  const isVenueSelected = (venue: Venue) => {
    return selectedVenues.some(v => v.id === venue.id);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>
          AI önerileri hazırlanıyor...
        </Text>
        <Text style={styles.loadingSubtext}>
          {aiRecommendationService.analyzeUserPreferences(userInput)}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Önerileriniz</Text>
        <Text style={styles.subtitle}>
          {userInput.location.district}, {userInput.location.city} için
        </Text>
        <View style={styles.filterInfo}>
          <Text style={styles.filterText}>
            🎯 {userInput.venueCategory === 'food-drink' ? 'Yeme-İçme' :
                userInput.venueCategory === 'entertainment' ? 'Eğlence' :
                userInput.venueCategory === 'culture-art' ? 'Kültür & Sanat' :
                userInput.venueCategory === 'nature-travel' ? 'Doğa & Gezi' : 'Alışveriş'}
          </Text>
          <Text style={styles.filterText}>
            👥 {userInput.personType === 'couple' ? 'Sevgiliyle' :
                userInput.personType === 'friends' ? 'Arkadaşlarla' :
                userInput.personType === 'tourist' ? 'Tourist' :
                userInput.personType === 'family' ? 'Aileyle' : 'Yalnız'}
          </Text>
          <Text style={styles.filterText}>
            💰 {userInput.budget === 'low' ? 'Düşük' :
                userInput.budget === 'medium' ? 'Orta' : 'Yüksek'} Bütçe
          </Text>
        </View>
      </View>

      {selectedVenues.length > 0 && (
        <View style={styles.routeSection}>
          <Text style={styles.routeSectionTitle}>
            Seçilen Mekanlar ({selectedVenues.length}/5)
          </Text>
          <TouchableOpacity
            style={[
              styles.createRouteButton,
              selectedVenues.length < 2 && styles.disabledButton,
            ]}
            onPress={handleCreateRoute}
            disabled={selectedVenues.length < 2}>
            <Text style={styles.createRouteButtonText}>
              Rota Oluştur
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView style={styles.venuesList} showsVerticalScrollIndicator={false}>
        {venues.map(venue => (
          <VenueCard
            key={venue.id}
            venue={venue}
            onPress={() => handleVenuePress(venue)}
            onSelectForRoute={() => handleSelectForRoute(venue)}
            isSelected={isVenueSelected(venue)}
          />
        ))}
        
        {venues.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              Bu kriterlere uygun mekan bulunamadı.
            </Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => navigation.goBack()}>
              <Text style={styles.retryButtonText}>
                Kriterleri Değiştir
              </Text>
            </TouchableOpacity>
          </View>
        )}
        
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    color: '#333',
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  filterInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  filterText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
  },
  routeSection: {
    backgroundColor: '#4CAF50',
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  routeSectionTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  createRouteButton: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  disabledButton: {
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  createRouteButtonText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
  },
  venuesList: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomPadding: {
    height: 20,
  },
});

export default RecommendationsScreen;
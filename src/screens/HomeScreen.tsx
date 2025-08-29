import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import {UserInput} from '../types';

const CITIES = [
  'İstanbul',
  'Ankara',
  'İzmir',
  'Bursa',
  'Antalya',
  'Adana',
  'Gaziantep',
  'Konya',
];

const DISTRICTS = {
  İstanbul: ['Kadıköy', 'Beşiktaş', 'Şişli', 'Beyoğlu', 'Fatih', 'Üsküdar'],
  Ankara: ['Çankaya', 'Kızılay', 'Ulus', 'Bahçelievler', 'Yenimahalle'],
  İzmir: ['Konak', 'Karşıyaka', 'Bornova', 'Alsancak', 'Buca'],
};

const BUDGET_OPTIONS = [
  {key: 'low', label: 'Düşük Bütçe', icon: '💰'},
  {key: 'medium', label: 'Orta Bütçe', icon: '💰💰'},
  {key: 'high', label: 'Yüksek Bütçe', icon: '💰💰💰'},
];

const PERSON_TYPES = [
  {key: 'couple', label: 'Sevgiliyle', icon: '💑'},
  {key: 'friends', label: 'Arkadaşlarla', icon: '👥'},
  {key: 'tourist', label: 'Tourist olarak', icon: '🎒'},
  {key: 'family', label: 'Aileyle', icon: '👨‍👩‍👧‍👦'},
  {key: 'solo', label: 'Yalnız', icon: '🚶'},
];

const VENUE_CATEGORIES = [
  {key: 'food-drink', label: 'Yeme-İçme', icon: '🍽️'},
  {key: 'entertainment', label: 'Eğlence', icon: '🎉'},
  {key: 'culture-art', label: 'Kültür & Sanat', icon: '🎨'},
  {key: 'nature-travel', label: 'Doğa & Gezi', icon: '🌳'},
  {key: 'shopping', label: 'Alışveriş', icon: '🛍️'},
];

interface HomeScreenProps {
  navigation: any;
}

const HomeScreen: React.FC<HomeScreenProps> = ({navigation}) => {
  const [userInput, setUserInput] = useState<UserInput>({
    location: {city: '', district: ''},
    budget: 'medium',
    personType: 'friends',
    venueCategory: 'food-drink',
  });

  const handleSubmit = () => {
    if (!userInput.location.city || !userInput.location.district) {
      Alert.alert('Hata', 'Lütfen şehir ve ilçe seçiniz.');
      return;
    }

    navigation.navigate('Recommendations', {userInput});
  };

  const renderOptionButton = (
    option: any,
    selectedValue: string,
    onSelect: (value: string) => void,
  ) => (
    <TouchableOpacity
      key={option.key}
      style={[
        styles.optionButton,
        selectedValue === option.key && styles.selectedOption,
      ]}
      onPress={() => onSelect(option.key)}>
      <Text style={styles.optionIcon}>{option.icon}</Text>
      <Text
        style={[
          styles.optionText,
          selectedValue === option.key && styles.selectedOptionText,
        ]}>
        {option.label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gezgor</Text>
        <Text style={styles.subtitle}>
          AI destekli mekan ve rota öneri sistemi
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📍 Konum</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {CITIES.map(city => (
            <TouchableOpacity
              key={city}
              style={[
                styles.cityButton,
                userInput.location.city === city && styles.selectedCity,
              ]}
              onPress={() => {
                setUserInput(prev => ({
                  ...prev,
                  location: {city, district: ''},
                }));
              }}>
              <Text
                style={[
                  styles.cityText,
                  userInput.location.city === city && styles.selectedCityText,
                ]}>
                {city}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {userInput.location.city && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {(DISTRICTS[userInput.location.city as keyof typeof DISTRICTS] || []).map(
              district => (
                <TouchableOpacity
                  key={district}
                  style={[
                    styles.districtButton,
                    userInput.location.district === district &&
                      styles.selectedDistrict,
                  ]}
                  onPress={() => {
                    setUserInput(prev => ({
                      ...prev,
                      location: {...prev.location, district},
                    }));
                  }}>
                  <Text
                    style={[
                      styles.districtText,
                      userInput.location.district === district &&
                        styles.selectedDistrictText,
                    ]}>
                    {district}
                  </Text>
                </TouchableOpacity>
              ),
            )}
          </ScrollView>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💰 Bütçe</Text>
        <View style={styles.optionsContainer}>
          {BUDGET_OPTIONS.map(option =>
            renderOptionButton(option, userInput.budget, value =>
              setUserInput(prev => ({...prev, budget: value as any})),
            ),
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👥 Kişi Tipi</Text>
        <View style={styles.optionsContainer}>
          {PERSON_TYPES.map(option =>
            renderOptionButton(option, userInput.personType, value =>
              setUserInput(prev => ({...prev, personType: value as any})),
            ),
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎯 Mekan Kategorisi</Text>
        <View style={styles.optionsContainer}>
          {VENUE_CATEGORIES.map(option =>
            renderOptionButton(option, userInput.venueCategory, value =>
              setUserInput(prev => ({...prev, venueCategory: value as any})),
            ),
          )}
        </View>
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>Öneriler Al</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    backgroundColor: '#2196F3',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  section: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  cityButton: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    marginRight: 10,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  selectedCity: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  cityText: {
    fontSize: 16,
    color: '#666',
  },
  selectedCityText: {
    color: 'white',
    fontWeight: 'bold',
  },
  districtButton: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedDistrict: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  districtText: {
    fontSize: 14,
    color: '#666',
  },
  selectedDistrictText: {
    color: 'white',
    fontWeight: 'bold',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionButton: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    minWidth: '30%',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  selectedOption: {
    backgroundColor: '#FF5722',
    borderColor: '#FF5722',
  },
  optionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  optionText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  selectedOptionText: {
    color: 'white',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    margin: 20,
    padding: 18,
    borderRadius: 25,
    alignItems: 'center',
    elevation: 3,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default HomeScreen;
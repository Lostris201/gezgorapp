import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import RecommendationsScreen from '../screens/RecommendationsScreen';
import VenueDetailsScreen from '../screens/VenueDetailsScreen';
import RouteMapScreen from '../screens/RouteMapScreen';
import {UserInput, Venue} from '../types';

export type RootStackParamList = {
  Home: undefined;
  Recommendations: {
    userInput: UserInput;
    selectedVenue?: Venue;
  };
  VenueDetails: {
    venue: Venue;
    userInput: UserInput;
  };
  RouteMap: {
    venues: Venue[];
    userInput: UserInput;
  };
};

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#2196F3',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            title: 'Gezgor',
            headerStyle: {
              backgroundColor: '#2196F3',
            },
          }}
        />
        <Stack.Screen
          name="Recommendations"
          component={RecommendationsScreen}
          options={{
            title: 'Öneriler',
            headerBackTitle: 'Geri',
          }}
        />
        <Stack.Screen
          name="VenueDetails"
          component={VenueDetailsScreen}
          options={{
            title: 'Mekan Detayları',
            headerBackTitle: 'Geri',
          }}
        />
        <Stack.Screen
          name="RouteMap"
          component={RouteMapScreen}
          options={{
            title: 'Rota',
            headerBackTitle: 'Geri',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
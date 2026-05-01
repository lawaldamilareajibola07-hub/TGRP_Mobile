import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
// Import your individual activity screens (adjust paths as needed)
import FootballPitch from '../Activities/FootballPitch';
import ClothierScreen from '../Activities/clothier'
import ShoppingComplex from '../Activities/ShoppingComplex';

import BookingDetailScreen from '../Bookings/BookingDetailScreen';
import ChatScreen from '../screens/ChartScreen'
import PaymentScreen from '../screens/PaymentScreen';
import RestaurantScreen  from '../screens/RestaurantScreen';
import AmalaScreen from '../screens/AmalaScreen';
import CarRentalScreen from '../Activities/CarRentalScreen';
import ClothierChatScreen from '../chats/ClothierChatScreen';
import CarRentalChatScreen from '../chats/CarRentalChatScreen';
import FootballPitchChatScreen from '../chats/FootballPitchChatScreen';

const Stack = createNativeStackNavigator();

export default function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      {/* Individual activity screens */}
      <Stack.Screen name="FootballPitch" component={FootballPitch} />
      <Stack.Screen name="Clothier" component={ClothierScreen} />
      <Stack.Screen name="ShoppingComplex" component={ShoppingComplex} />
     
      <Stack.Screen name="BookingDetail" component={BookingDetailScreen} />
      {/* Other screens */}
      <Stack.Screen name="ChatScreen" component={ChatScreen} />
      <Stack.Screen name="Details" component={ProductDetailsScreen} />
     <Stack.Screen name="PaymentScreen" component={PaymentScreen} />
     <Stack.Screen name="AmalaScreen" component={AmalaScreen} />
     <Stack.Screen name="Restaurant" component={RestaurantScreen} />
      <Stack.Screen name="CarRentalScreen" component={CarRentalScreen} />
     
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
   
   {/* chats screens  */}
   <Stack.Screen name="ClothierChatScreen" component={ClothierChatScreen} />
<Stack.Screen name="CarRentalChatScreen" component={CarRentalChatScreen} />
<Stack.Screen name="FootballPitchChatScreen" component={FootballPitchChatScreen} />
    </Stack.Navigator>
  );
}
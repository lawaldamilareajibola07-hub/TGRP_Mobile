import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  StatusBar,
  Image,
  Alert,
} from 'react-native';
import decorativeImage from '../assets/decorative1.jpg';

export default function ActivityDetailScreen({ route, navigation }) {
  const { activity } = route.params;
  const [selectedSlot, setSelectedSlot] = useState(null);

  // Mock data for each activity (replace with your own)
  const activityDetails = {
    'Viewing Center': {
      slots: ['2pm - 4pm', '4pm - 6pm', '6pm - 8pm'],
      price: '$15',
      image: decorativeImage,
    },
    'Indoor Games': {
      slots: ['10am - 12pm', '12pm - 2pm', '2pm - 4pm'],
      price: '$20',
      image: decorativeImage,
    },
    'Shopping Complex': {
      slots: ['10am - 6pm (Full day)'],
      price: 'Free entry',
      image: decorativeImage,
    },
    'Football Pitch': {
      slots: ['5pm - 6pm', '6pm - 7pm', '7pm - 8pm'],
      price: '$50',
      image: decorativeImage,
    },
  };

  const details = activityDetails[activity] || activityDetails['Football Pitch'];

  const handleBook = () => {
    if (selectedSlot) {
      Alert.alert('Booking Confirmed', `${activity} booked for ${selectedSlot}`);
      // Navigate to checkout or confirmation screen
      navigation.goBack();
    } else {
      Alert.alert('Select a slot', 'Please choose a time slot before booking');
    }
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.container}>
        <Image source={details.image} style={styles.headerImage} />
        <Text style={styles.title}>{activity}</Text>
        <Text style={styles.price}>Price: {details.price}</Text>
        <Text style={styles.subtitle}>Available Slots</Text>
        <FlatList
          data={details.slots}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.slotCard, selectedSlot === item && styles.selectedSlot]}
              onPress={() => setSelectedSlot(item)}
            >
              <Text style={[styles.slotText, selectedSlot === item && styles.selectedSlotText]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
        <TouchableOpacity style={styles.bookButton} onPress={handleBook}>
          <Text style={styles.bookButtonText}>Confirm Booking</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9', padding: 20 },
  headerImage: { width: '100%', height: 200, borderRadius: 20, marginBottom: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1e293b', marginBottom: 4 },
  price: { fontSize: 16, color: '#3f2347', fontWeight: '600', marginBottom: 20 },
  subtitle: { fontSize: 18, fontWeight: '600', color: '#64748b', marginBottom: 12 },
  slotCard: { backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 12, elevation: 2 },
  selectedSlot: { backgroundColor: '#3f2347' },
  slotText: { fontSize: 16, color: '#1e293b' },
  selectedSlotText: { color: 'white' },
  bookButton: { backgroundColor: '#3f2347', padding: 16, borderRadius: 40, alignItems: 'center', marginTop: 20 },
  bookButtonText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
});
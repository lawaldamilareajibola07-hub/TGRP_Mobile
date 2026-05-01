import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  Alert,
} from 'react-native';
import decorativeImage from '../assets/decorative1.jpg';

export default function BookingDetailScreen({ route, navigation }) {
  const { booking } = route.params;

  const handleReschedule = () => {
    Alert.alert('Reschedule', 'Feature coming soon');
  };

  const handleCancel = () => {
    Alert.alert('Cancel Booking', 'Are you sure?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes',
        onPress: () => {
          Alert.alert('Cancelled', 'Your booking has been cancelled');
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.container}>
        <Image source={decorativeImage} style={styles.image} />
        <Text style={styles.title}>{booking.title}</Text>
        <Text style={styles.subtitle}>{booking.subtitle}</Text>
        <View style={styles.detailsCard}>
          <Text style={styles.detailLabel}>Status:</Text>
          <Text style={styles.detailValue}>Confirmed</Text>
          <Text style={styles.detailLabel}>Location:</Text>
          <Text style={styles.detailValue}>ElectroHub Arena</Text>
          <Text style={styles.detailLabel}>Duration:</Text>
          <Text style={styles.detailValue}>2 hours</Text>
        </View>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.rescheduleButton} onPress={handleReschedule}>
            <Text style={styles.buttonText}>Reschedule</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9', padding: 20 },
  image: { width: '100%', height: 200, borderRadius: 20, marginBottom: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1e293b', marginBottom: 4 },
  subtitle: { fontSize: 16, color: '#64748b', marginBottom: 20 },
  detailsCard: { backgroundColor: 'white', borderRadius: 20, padding: 16, marginBottom: 30 },
  detailLabel: { fontSize: 14, fontWeight: '600', color: '#64748b', marginTop: 8 },
  detailValue: { fontSize: 16, fontWeight: '500', color: '#1e293b', marginBottom: 8 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between' },
  rescheduleButton: { backgroundColor: '#3f2347', flex: 1, marginRight: 10, padding: 14, borderRadius: 40, alignItems: 'center' },
  cancelButton: { backgroundColor: '#ef4444', flex: 1, marginLeft: 10, padding: 14, borderRadius: 40, alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: 'bold' },
});
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
} from 'react-native';
import arrowbackImage from '../assets/arrowbackImage.png';

export default function DemoPaymentScreen({ navigation, route }) {
  const { total } = route.params;

  const handleDemoPayment = (method) => {
    // In a real app you would integrate with Paystack/Flutterwave here.
    // For demo, just go to receipt screen with method info (optional).
    navigation.replace('PaymentScreen', { total, paymentMethod: method });
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={arrowbackImage} style={styles.backArrow} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Demo Payment</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>💳  Checkout</Text>
          <Text style={styles.total}>Total: ₦{total.toLocaleString()}</Text>
         

          {/* Demo payment options */}
          <TouchableOpacity
            style={styles.optionButton}
            onPress={() => handleDemoPayment('Card')}
          >
            <Text style={styles.optionButtonText}>💳 Pay with Card (Demo)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionButton}
            onPress={() => handleDemoPayment('Bank Transfer')}
          >
            <Text style={styles.optionButtonText}>🏦 Pay with Bank Transfer (Demo)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionButton}
            onPress={() => handleDemoPayment('USSD')}
          >
            <Text style={styles.optionButtonText}>📱 Pay with USSD (Demo)</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backArrow: { width: 24, height: 24, tintColor: '#3f2347', resizeMode: 'contain' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1e293b', marginBottom: 12 },
  total: { fontSize: 24, fontWeight: '600', color: '#3f2347', marginBottom: 20 },
  info: { fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 32, lineHeight: 20 },
  optionButton: {
    backgroundColor: '#3f2347',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 40,
    marginBottom: 16,
    width: '100%',
    alignItems: 'center',
  },
  optionButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});
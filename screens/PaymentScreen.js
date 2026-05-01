import React, { useRef, useContext } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useCart } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import arrowbackImage from '../assets/arrowbackImage.png';
import splashLogo from '../assets/TRGP1.logo.png';

export default function PaymentScreen({ navigation, route }) {
  const { total } = route.params;             // total = subtotal + delivery (delivery added here)
  const { cartItems, clearCart } = useCart();
  const { user } = useContext(AuthContext);
  const receiptRef = useRef();

  const deliveryFee = 600;
  const subtotal = total - deliveryFee;

  const formatDate = () => {
    const now = new Date();
    return `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;
  };

  const captureAndShareReceipt = async () => {
    try {
      const uri = await captureRef(receiptRef, { format: 'png', quality: 0.8 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: 'Share your receipt',
        });
        clearCart();
        navigation.navigate('Tabs', { screen: 'Home' });
      } else {
        Alert.alert('Share not available', 'Your device does not support sharing images.');
      }
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Could not capture receipt. Please try again.');
    }
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={arrowbackImage} style={styles.backArrow} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Receipt</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View collapsable={false} style={styles.receiptWrapper}>
            <View ref={receiptRef} collapsable={false} style={styles.receipt}>
              <Image source={splashLogo} style={styles.logo} />
              <Text style={styles.receiptTitle}>T.G.R.P</Text>
              <Text style={styles.receiptSubtitle}>Payment Receipt</Text>
              <View style={styles.divider} />

              <Text style={styles.receiptText}>📅 {formatDate()}</Text>
              <Text style={styles.receiptText}>🧑 Customer: {user?.name || user?.email || 'Guest'}</Text>
              <View style={styles.divider} />

              <Text style={styles.receiptSectionHeader}>🛒 Order Details</Text>
              {cartItems.map((item) => (
                <View key={item.id} style={styles.receiptItem}>
                  <Text style={styles.receiptItemName}>
                    {item.name} x {item.quantity}
                  </Text>
                  <Text style={styles.receiptItemPrice}>
                    ₦{(item.price * item.quantity).toLocaleString()}
                  </Text>
                </View>
              ))}
              <View style={styles.divider} />

              <View style={styles.receiptTotalRow}>
                <Text style={styles.receiptTotalLabel}>Subtotal:</Text>
                <Text style={styles.receiptTotalAmount}>₦{subtotal.toLocaleString()}</Text>
              </View>
              <View style={styles.receiptTotalRow}>
                <Text style={styles.receiptTotalLabel}>Delivery Fee:</Text>
                <Text style={styles.receiptTotalAmount}>₦{deliveryFee.toLocaleString()}</Text>
              </View>
              <View style={styles.receiptTotalRow}>
                <Text style={styles.receiptGrandTotalLabel}>Total:</Text>
                <Text style={styles.receiptGrandTotalAmount}>₦{total.toLocaleString()}</Text>
              </View>
              <View style={styles.divider} />

              <Text style={styles.receiptFooter}>Thank you for shopping with us!</Text>
              <Text style={styles.receiptFooter}>T.G.R.P – Premium T.G.R.P Hub</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.shareButton} onPress={captureAndShareReceipt}>
            <Text style={styles.shareButtonText}>Share Receipt</Text>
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
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backArrow: { width: 24, height: 24, tintColor: '#3f2347', resizeMode: 'contain' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 20 },
  receiptWrapper: { backgroundColor: 'white', borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  receipt: { backgroundColor: 'white', borderRadius: 20, padding: 24, alignItems: 'center' },
  logo: { width: 60, height: 60, marginBottom: 8, resizeMode: 'contain' },
  receiptTitle: { fontSize: 26, fontWeight: 'bold', textAlign: 'center', color: '#3f2347', marginBottom: 4 },
  receiptSubtitle: { fontSize: 16, textAlign: 'center', color: '#64748b', marginBottom: 16 },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 12, width: '100%' },
  receiptText: { fontSize: 14, color: '#1e293b', marginBottom: 6, width: '100%' },
  receiptSectionHeader: { fontSize: 18, fontWeight: '600', color: '#1e293b', marginBottom: 12, width: '100%' },
  receiptItem: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, width: '100%' },
  receiptItemName: { fontSize: 14, color: '#1e293b' },
  receiptItemPrice: { fontSize: 14, fontWeight: '500', color: '#3f2347' },
  receiptTotalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, width: '100%' },
  receiptTotalLabel: { fontSize: 16, color: '#1e293b' },
  receiptTotalAmount: { fontSize: 16, color: '#1e293b' },
  receiptGrandTotalLabel: { fontSize: 18, fontWeight: 'bold', color: '#1e293b' },
  receiptGrandTotalAmount: { fontSize: 18, fontWeight: 'bold', color: '#3f2347' },
  receiptFooter: { fontSize: 12, textAlign: 'center', color: '#64748b', marginTop: 8, width: '100%' },
  buttonContainer: { backgroundColor: 'white', padding: 16, borderTopWidth: 1, borderTopColor: '#e2e8f0' },
  shareButton: { backgroundColor: '#3f2347', padding: 16, borderRadius: 40, alignItems: 'center' },
  shareButtonText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
});
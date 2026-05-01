import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { CartContext } from '../context/CartContext';

export default function CheckoutScreen({ navigation }) {
  const { cart, total, clearCart } = useContext(CartContext);

  const handlePay = () => {
    Alert.alert('Payment Mock', `You paid $${total.toFixed(2)} successfully!`, [
      { text: 'OK', onPress: () => { clearCart(); navigation.popToTop(); } }
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f0f4ff', padding: 20 }}>
      <View style={{ backgroundColor: 'white', borderRadius: 24, padding: 20, marginTop: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>Order Summary</Text>
        {cart.map(item => (
          <View key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 6 }}>
            <Text>{item.name} x{item.quantity}</Text>
            <Text>${(item.price * item.quantity).toFixed(2)}</Text>
          </View>
        ))}
        <View style={{ height: 1, backgroundColor: '#e2e8f0', marginVertical: 12 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Total</Text>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#2563eb' }}>${total.toFixed(2)}</Text>
        </View>
        <TouchableOpacity onPress={handlePay} style={{ backgroundColor: '#10b981', paddingVertical: 14, borderRadius: 40, alignItems: 'center' }}>
          <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>Confirm & Pay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
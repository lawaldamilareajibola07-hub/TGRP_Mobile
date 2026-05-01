import React, { useContext, useRef } from 'react';
import { View, Text, Image, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { CartContext } from '../context/CartContext';

export default function ProductDetailsScreen({ route }) {
  const { product } = route.params;
  const { addToCart } = useContext(CartContext);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleAddToCart = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.9, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
    addToCart(product);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f0f4ff' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <Image source={{ uri: product.image }} style={{ height: 300, width: '100%' }} resizeMode="cover" />
        <View style={{ padding: 20 }}>
          <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#1e293b' }}>{product.name}</Text>
          <Text style={{ fontSize: 24, fontWeight: '800', color: '#2563eb', marginVertical: 10 }}>${product.price}</Text>
          <Text style={{ fontSize: 16, color: '#475569', lineHeight: 24 }}>{product.description}</Text>
          <Animated.View style={{ transform: [{ scale: scaleAnim }], marginTop: 30 }}>
            <TouchableOpacity onPress={handleAddToCart} activeOpacity={0.8} style={{ backgroundColor: '#2563eb', paddingVertical: 14, borderRadius: 40, alignItems: 'center' }}>
              <Text style={{ color: 'white', fontSize: 18, fontWeight: '600' }}>Add to Cart</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
}
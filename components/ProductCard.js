import React, { useRef } from 'react';
import { View, Text, Image, TouchableOpacity, Animated } from 'react-native';

export default function ProductCard({ item, onPress }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }).start();
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], margin: 8 }}>
      <TouchableOpacity activeOpacity={0.9} onPressIn={handlePressIn} onPressOut={handlePressOut}>
        <View style={{ backgroundColor: 'white', borderRadius: 20, overflow: 'hidden', elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 }}>
          <Image source={{ uri: item.image }} style={{ height: 180, width: '100%' }} resizeMode="cover" />
          <View style={{ padding: 12 }}>
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#1e293b' }} numberOfLines={1}>{item.name}</Text>
            <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#2563eb', marginTop: 4 }}>${item.price}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
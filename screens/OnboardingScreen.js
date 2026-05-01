import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import SplashImage from '../assets/TGRP1.png';
import DecorativeLeft from '../assets/decorative1.jpg';
import DecorativeRight from '../assets/superMark.jpg';

const { width, height } = Dimensions.get('window');

export default function OnboardingScreen({ navigation }) {
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <LinearGradient
        colors={['#40404e', '#9c92b3']}
        style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
      >
        {/* Container for all three images, centered */}
        <View style={{ alignItems: 'center', justifyContent: 'center', marginBottom: 30 }}>
          {/* Left decorative image (behind) */}
          <Image
            source={DecorativeLeft}
            style={{
              position: 'absolute',
              width: 100,
              height: 120,
              resizeMode: 'cover',
              borderWidth: 2,
              borderRadius: 8,
              borderColor: 'white',
              transform: [{ translateX: -90 }, { rotate: '330deg' }],
              zIndex: 1,
            }}
          />
          {/* Right decorative image (behind) */}
          <Image
            source={DecorativeRight}
            style={{
              position: 'absolute',
              width: 100,
              height: 120,
              resizeMode: 'cover',
              borderWidth: 2,
              borderRadius: 8,
              borderColor: 'white',
              transform: [{ translateX: 90 }, { rotate: '-300deg' }],
              zIndex: 1,
            }}
          />
          {/* Center image (on top) */}
          <Image
            source={SplashImage}
            style={{
              width: 110,
              height: 140,
              resizeMode: 'contain',
              borderRadius: 10,
              borderWidth: 2,
              borderColor: 'white',
              zIndex: 2,
            }}
          />
        </View>

        <Text style={{ color: 'white', fontSize: 28, fontWeight: '600', marginBottom: 50 }}>
          ...Building Tomorrow
        </Text>

        {/* Register button - navigates to RegisterStep1 */}
        <TouchableOpacity
          style={{
            backgroundColor: 'black',
            borderWidth: 1,
            borderColor: 'white',
            paddingVertical: 14,
            paddingHorizontal: 40,
            borderRadius: 30,
            width: width * 0.7,
            alignItems: 'center',
            marginBottom: 15,
          }}
          onPress={() => navigation.navigate('Root', { screen: 'RegisterStep1' })}
        >
          <Text style={{ color: 'white', fontSize: 18, fontWeight: '600' }}>Register</Text>
        </TouchableOpacity>

        {/* Login button - navigates to Login */}
        <TouchableOpacity
          style={{
            backgroundColor: '#d1d1d8',
            paddingVertical: 14,
            paddingHorizontal: 40,
            borderRadius: 30,
            width: width * 0.7,
            alignItems: 'center',
          }}
          onPress={() => navigation.navigate('Root', { screen: 'Login' })}
        >
          <Text style={{ color: 'black', fontSize: 18, fontWeight: '600' }}>Login</Text>
        </TouchableOpacity>
      </LinearGradient>
    </>
  );
}
import React, { useEffect } from 'react';
import { View, Text, Animated, Image, StyleSheet } from 'react-native';
import SplashImage from '../assets/TRGP1.logo.png';

export default function SplashScreen({ navigation }) {
  const blinkAnim = new Animated.Value(1);

  useEffect(() => {
    // Slow blinking effect (1 sec up, 1 sec down)
    Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, {
          toValue: 1.15,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(blinkAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // After 3 seconds, navigate to Onboarding screen
    const timeout = setTimeout(() => {
      navigation.replace('Onboarding');
    }, 3000);

    return () => clearTimeout(timeout);
  }, [blinkAnim, navigation]);

  return (
    <View style={styles.container}>
      {/* Blurred background image */}
      <Image
        source={SplashImage}
        style={styles.backgroundImage}
        blurRadius={3}
      />

      {/* Blinking foreground logo */}
      <Animated.Image
        source={SplashImage}
        style={[
          styles.foregroundImage,
          { transform: [{ scale: blinkAnim }] },
        ]}
      />

      <Text style={styles.tagline}>T.G.R.P Digital</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2e2e33',
  },
  backgroundImage: {
    position: 'absolute',
    width: 350,
    height: 350,
    resizeMode: 'contain',
    opacity: 0.7,
  },
  foregroundImage: {
    width: 200,
    height: 200,
    resizeMode: 'contain',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: '#e0e7ff',
    textAlign: 'center',
    marginTop: 8,
  },
});
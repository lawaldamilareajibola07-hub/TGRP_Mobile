import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  StatusBar,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../context/AuthContext';
import SplashImage from '../assets/TGRP1.png';
import GoogleLogo from '../assets/g-logo.png';
import EyelashIcon from '../assets/eyebrow.png';

export default function LoginScreen({ navigation }) {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      // On success, RootNavigator will automatically show Tabs because user is set
    } catch (error) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <LinearGradient colors={['#40404e', '#9c92b3']} style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24 }}>
            <View style={{ alignItems: 'center', marginBottom: 30 }}>
              <Image
                source={SplashImage}
                style={{
                  width: 100,
                  height: 100,
                  resizeMode: 'contain',
                  borderRadius: 50,
                  borderWidth: 2,
                  borderColor: 'white',
                }}
              />
            </View>

            <Text style={{ color: 'white', fontSize: 28, fontWeight: 'bold', marginBottom: 8 }}>
              Login to your account
            </Text>

            <View style={{ marginBottom: 16 }}>
              <Text style={{ color: 'white', marginBottom: 8, fontWeight: '500' }}>Email address</Text>
              <TextInput
                placeholder="your@email.com"
                placeholderTextColor="#aaa"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                style={{
                  backgroundColor: '#d1d1d8',
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#ccf3f1',
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 16,
                  color: '#000',
                }}
              />
            </View>

            <View style={{ marginBottom: 24 }}>
              <Text style={{ color: 'white', marginBottom: 8, fontWeight: '500' }}>Password</Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: '#d1d1d8',
                  borderRadius: 12,
                  paddingHorizontal: 16,
                }}
              >
                <TextInput
                  placeholder="••••••••"
                  placeholderTextColor="#aaa"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  style={{
                    flex: 1,
                    paddingVertical: 14,
                    fontSize: 16,
                    color: '#000',
                  }}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Image source={EyelashIcon} style={{ width: 24, height: 24 }} />
                </TouchableOpacity>
              </View>
            </View>

            {loading ? (
              <ActivityIndicator size="large" color="#fff" style={{ marginVertical: 20 }} />
            ) : (
              <TouchableOpacity
                onPress={handleLogin}
                style={{
                  backgroundColor: 'black',
                  paddingVertical: 14,
                  borderRadius: 40,
                  alignItems: 'center',
                  marginBottom: 16,
                }}
              >
                <Text style={{ color: 'white', fontWeight: '600', fontSize: 18 }}>Sign In</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => Alert.alert('Google Sign-In', 'Coming soon')}
              style={{
                flexDirection: 'row',
                backgroundColor: '#fff',
                paddingVertical: 12,
                borderRadius: 40,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 24,
              }}
            >
              <Image source={GoogleLogo} style={{ width: 24, height: 24, marginRight: 12 }} />
              <Text style={{ fontWeight: '600', fontSize: 16, color: '#000' }}>Continue with Google</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
              <Text style={{ color: 'white' }}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('RegisterStep1')}>
                <Text style={{ color: '#000', fontWeight: 'bold' }}>Register</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </>
  );
}
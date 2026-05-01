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
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../context/AuthContext';
import SplashImage from '../assets/TGRP1.png';

export default function RegisterStep2({ navigation, route }) {
  const { register } = useContext(AuthContext);
  const { email, password } = route.params; // from step1

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!firstName.trim() || !lastName.trim() || !phone.trim() || !state.trim() || !city.trim() || !address.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      await register(email, password, { firstName, lastName, phone, state, city, address });
      Alert.alert('Success', 'Account created! Please log in.');
      navigation.navigate('Login');
    } catch (error) {
      Alert.alert('Registration Failed', error.message);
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
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 20 }}>
            <View style={{ alignItems: 'center', marginBottom: 30 }}>
              <Image
                source={SplashImage}
                style={{
                  width: 80,
                  height: 80,
                  resizeMode: 'contain',
                  borderRadius: 50,
                  borderWidth: 2,
                  borderColor: 'white',
                }}
              />
            </View>

            <Text style={{ color: 'white', fontSize: 22, fontWeight: 'bold', marginBottom: 8 }}>
              Let's get you started..
            </Text>
            <Text style={{ color: '#e0e0e0', fontSize: 15, marginBottom: 32 }}>
              Create an account to continue
            </Text>

            {/* First Name */}
            <View style={{ marginBottom: 16 }}>
              <TextInput
                placeholder="First name"
                placeholderTextColor="#aaa"
                value={firstName}
                onChangeText={setFirstName}
                style={{
                  backgroundColor: '#d1d1d8',
                  borderRadius: 23,
                  borderWidth: 1,
                  borderColor: '#ccf3f1',
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 16,
                  color: '#000',
                }}
              />
            </View>

            {/* Last Name */}
            <View style={{ marginBottom: 16 }}>
              <TextInput
                placeholder="Last name"
                placeholderTextColor="#aaa"
                value={lastName}
                onChangeText={setLastName}
                style={{
                  backgroundColor: '#d1d1d8',
                  borderRadius: 23,
                  borderWidth: 1,
                  borderColor: '#ccf3f1',
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 16,
                  color: '#000',
                }}
              />
            </View>

            {/* Phone */}
            <View style={{ marginBottom: 16 }}>
              <TextInput
                placeholder="Phone number"
                placeholderTextColor="#aaa"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                style={{
                  backgroundColor: '#d1d1d8',
                  borderRadius: 23,
                  borderWidth: 1,
                  borderColor: '#ccf3f1',
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 16,
                  color: '#000',
                }}
              />
            </View>

            {/* State */}
            <View style={{ marginBottom: 16 }}>
              <TextInput
                placeholder="State"
                placeholderTextColor="#aaa"
                value={state}
                onChangeText={setState}
                style={{
                  backgroundColor: '#d1d1d8',
                  borderRadius: 23,
                  borderWidth: 1,
                  borderColor: '#ccf3f1',
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 16,
                  color: '#000',
                }}
              />
            </View>

            {/* City */}
            <View style={{ marginBottom: 16 }}>
              <TextInput
                placeholder="City"
                placeholderTextColor="#aaa"
                value={city}
                onChangeText={setCity}
                style={{
                  backgroundColor: '#d1d1d8',
                  borderRadius: 23,
                  borderWidth: 1,
                  borderColor: '#ccf3f1',
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 16,
                  color: '#000',
                }}
              />
            </View>

            {/* Address */}
            <View style={{ marginBottom: 24 }}>
              <TextInput
                placeholder="House address"
                placeholderTextColor="#aaa"
                value={address}
                onChangeText={setAddress}
                style={{
                  backgroundColor: '#d1d1d8',
                  borderRadius: 23,
                  borderWidth: 1,
                  borderColor: '#ccf3f1',
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 16,
                  color: '#000',
                }}
              />
            </View>

            {loading ? (
              <ActivityIndicator size="large" color="#fff" style={{ marginVertical: 20 }} />
            ) : (
              <TouchableOpacity
                onPress={handleRegister}
                style={{
                  backgroundColor: 'black',
                  paddingVertical: 14,
                  borderRadius: 40,
                  borderWidth: 1,
                  borderColor: '#ccf3f1',
                  alignItems: 'center',
                  marginBottom: 90,
                }}
              >
                <Text style={{ color: 'white', fontWeight: '600', fontSize: 18 }}>Sign Up</Text>
              </TouchableOpacity>
            )}

            <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
              <Text style={{ color: 'white' }}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={{ color: '#000', fontWeight: 'bold' }}>Login</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </>
  );
}
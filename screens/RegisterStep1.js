import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
  Image,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import SplashImage from '../assets/TRGP1.logo.png';

export default function RegisterStep1({ navigation }) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [passwordMismatch, setPasswordMismatch] = useState(false);

  const sendVerificationCode = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      Alert.alert('Verification Code', 'Your code is: 123456 (demo)');
      setCodeSent(true);
      setLoading(false);
    }, 1000);
  };

  const verifyAndContinue = () => {
    if (!codeSent) {
      Alert.alert('Error', 'Please request a verification code first');
      return;
    }
    if (!code.trim() || code !== '123456') {
      Alert.alert('Error', 'Invalid verification code');
      return;
    }
    if (!password.trim() || password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setPasswordMismatch(true);
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    navigation.navigate('RegisterStep2', { email, password });
  };

  const handleConfirmPasswordChange = (text) => {
    setConfirmPassword(text);
    if (password !== text) {
      setPasswordMismatch(true);
    } else {
      setPasswordMismatch(false);
    }
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (confirmPassword && text !== confirmPassword) {
      setPasswordMismatch(true);
    } else if (confirmPassword && text === confirmPassword) {
      setPasswordMismatch(false);
    }
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <LinearGradient colors={['#40404e', '#9c92b3']} style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24 }}>
            <View style={{ alignItems: 'center', marginBottom: 30 }}>
              <Image source={SplashImage} style={{ width: 80, height: 80, borderRadius: 40, borderWidth: 2, borderColor: 'white' }} />
            </View>
            <Text style={{ color: 'white', fontSize: 28, fontWeight: 'bold', marginBottom: 8 }}>Create account</Text>
            <Text style={{ color: '#e0e0e0', fontSize: 16, marginBottom: 32 }}>Step 1 of 2</Text>

            {/* Email */}
            <View style={{ marginBottom: 16 }}>
              <Text style={{ color: 'white', marginBottom: 8 }}>Email address</Text>
              <TextInput
                placeholder="your@email.com"
                placeholderTextColor="#aaa"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                style={{
                  backgroundColor: '#d1d1d8',
                  borderRadius: 23,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 16,
                }}
              />
            </View>

            {/* Send Code Button */}
            {!codeSent ? (
              <TouchableOpacity
                onPress={sendVerificationCode}
                style={{ backgroundColor: '#3f2347', padding: 14, borderRadius: 40, alignItems: 'center', marginBottom: 16 }}
              >
                {loading ? <ActivityIndicator color="white" /> : <Text style={{ color: 'white', fontWeight: '600' }}>Send verification code</Text>}
              </TouchableOpacity>
            ) : (
              <>
                {/* Code Input */}
                <View style={{ marginBottom: 16 }}>
                  <Text style={{ color: 'white', marginBottom: 8 }}>Verification code</Text>
                  <TextInput
                    placeholder="Enter code"
                    placeholderTextColor="#aaa"
                    value={code}
                    onChangeText={setCode}
                    keyboardType="number-pad"
                    style={{
                      backgroundColor: '#d1d1d8',
                      borderRadius: 23,
                      paddingHorizontal: 16,
                      paddingVertical: 14,
                      fontSize: 16,
                    }}
                  />
                </View>

                {/* Password */}
                <View style={{ marginBottom: 16 }}>
                  <Text style={{ color: 'white', marginBottom: 8 }}>Password</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#d1d1d8', borderRadius: 23, paddingHorizontal: 16 }}>
                    <TextInput
                      placeholder="••••••••"
                      placeholderTextColor="#aaa"
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={handlePasswordChange}
                      style={{ flex: 1, paddingVertical: 14, fontSize: 16 }}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      <Text style={{ fontSize: 20 }}>{showPassword ? '🙈' : '👁️'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Confirm Password */}
                <View style={{ marginBottom: 24 }}>
                  <Text style={{ color: 'white', marginBottom: 8 }}>Confirm password</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#d1d1d8', borderRadius: 23, paddingHorizontal: 16 }}>
                    <TextInput
                      placeholder="••••••••"
                      placeholderTextColor="#aaa"
                      secureTextEntry={!showConfirm}
                      value={confirmPassword}
                      onChangeText={handleConfirmPasswordChange}
                      style={{ flex: 1, paddingVertical: 14, fontSize: 16 }}
                    />
                    <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
                      <Text style={{ fontSize: 20 }}>{showConfirm ? '🙈' : '👁️'}</Text>
                    </TouchableOpacity>
                  </View>
                  {passwordMismatch && (
                    <Text style={{ color: 'red', marginTop: 4, marginLeft: 8, fontSize: 12 }}>
                      Passwords do not match
                    </Text>
                  )}
                </View>

                <TouchableOpacity
                  onPress={verifyAndContinue}
                  style={{ backgroundColor: 'black', padding: 14, borderRadius: 40, alignItems: 'center' }}
                >
                  <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>Continue</Text>
                </TouchableOpacity>
              </>
            )}

            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
              <Text style={{ color: 'white' }}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={{ color: '#000', fontWeight: 'bold' }}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </>
  );
}
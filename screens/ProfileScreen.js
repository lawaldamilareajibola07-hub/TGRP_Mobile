import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, Image } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import SplashImage from '../assets/TGRP1.png';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useContext(AuthContext);

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <LinearGradient colors={['#40404e', '#9c92b3']} style={styles.container}>
        <View style={styles.card}>
          <Image source={SplashImage} style={styles.logo} />
          <Text style={styles.title}>Profile</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>{user?.name || 'Not provided'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Email:</Text>
            <Text style={styles.value}>{user?.email || 'Not provided'}</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 30,
    padding: 24,
    width: '85%',
    alignItems: 'center',
  },
  logo: { width: 80, height: 80, borderRadius: 40, marginBottom: 16 },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  infoRow: { flexDirection: 'row', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#ddd', paddingBottom: 8, width: '100%' },
  label: { fontSize: 16, fontWeight: '600', color: '#333', width: 80 },
  value: { fontSize: 16, color: '#555', flex: 1 },
  logoutButton: { backgroundColor: '#ff4444', borderRadius: 30, paddingVertical: 12, alignItems: 'center', width: '100%', marginTop: 20 },
  logoutText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});
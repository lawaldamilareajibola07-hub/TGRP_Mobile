import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const storedUser = await AsyncStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  };

  const login = async (email, password) => {
    if (!email || !password) throw new Error('Enter email & password');
    await new Promise(resolve => setTimeout(resolve, 500));

    // Retrieve the user that was saved during registration
    const registered = await AsyncStorage.getItem('registeredUser');
    if (!registered) throw new Error('No account found. Please register.');
    const userData = JSON.parse(registered);
    if (userData.email !== email) throw new Error('Email not registered');
    // In a real app, compare hashed password – for demo, any password works
    setUser({ id: userData.id, name: userData.name, email: userData.email });
    await AsyncStorage.setItem('user', JSON.stringify({ id: userData.id, name: userData.name, email: userData.email }));
  };

  const register = async (email, password, profile) => {
    if (!email || !password) throw new Error('Enter email & password');
    if (password.length < 6) throw new Error('Password must be at least 6 characters');
    await new Promise(resolve => setTimeout(resolve, 500));
    const fullName = `${profile.firstName} ${profile.lastName}`;
    const newUser = { id: Date.now().toString(), name: fullName, email };
    // Store the registered user (overwrites previous)
    await AsyncStorage.setItem('registeredUser', JSON.stringify(newUser));
    return true;  // Do NOT auto-login
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading: false }}>
      {children}
    </AuthContext.Provider>
  );
};
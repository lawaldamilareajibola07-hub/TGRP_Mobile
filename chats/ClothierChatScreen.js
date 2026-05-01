import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StatusBar,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import arrowbackImage from '../assets/arrowbackImage.png';

export default function ClothierChatScreen({ navigation }) {
  const [messages, setMessages] = useState([
    { id: '1', text: 'Hello! I’m interested in your clothing collection.', sender: 'user', timestamp: '10:00 AM' },
    { id: '2', text: 'Welcome to our clothier! We have premium fabrics and custom tailoring.', sender: 'manager', timestamp: '10:01 AM' },
    { id: '3', text: 'Do you have ready‑to‑wear shirts?', sender: 'user', timestamp: '10:02 AM' },
    { id: '4', text: 'Yes, we have a variety of shirts, trousers, and native outfits.', sender: 'manager', timestamp: '10:03 AM' },
    { id: '5', text: 'What sizes are available?', sender: 'user', timestamp: '10:04 AM' },
    { id: '6', text: 'We have sizes S – XXL, and we also do custom measurements.', sender: 'manager', timestamp: '10:05 AM' },
  ]);
  const [newMessage, setNewMessage] = useState('');

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const newMsg = {
      id: Date.now().toString(),
      text: newMessage,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, newMsg]);
    setNewMessage('');

    setTimeout(() => {
      const reply = {
        id: (Date.now() + 1).toString(),
        text: "Thanks for your message! Our team will get back to you shortly.",
        sender: 'manager',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, reply]);
    }, 1000);
  };

  const renderMessage = ({ item }) => (
    <View style={[styles.messageRow, item.sender === 'user' ? styles.userRow : styles.managerRow]}>
      <View style={[styles.messageBubble, item.sender === 'user' ? styles.userBubble : styles.managerBubble]}>
        <Text style={[styles.messageText, item.sender === 'user' ? styles.userText : styles.managerText]}>
          {item.text}
        </Text>
        <Text style={styles.timestamp}>{item.timestamp}</Text>
      </View>
    </View>
  );

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={arrowbackImage} style={styles.backArrow} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Clothier Chat</Text>
          <View style={{ width: 40 }} />
        </View>

        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.chatList}
        />

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={90}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Type your message..."
              placeholderTextColor="#aaa"
              value={newMessage}
              onChangeText={setNewMessage}
            />
            <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
              <Text style={styles.sendButtonText}>Send</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backArrow: { width: 24, height: 24, tintColor: '#3f2347', resizeMode: 'contain' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  chatList: { paddingHorizontal: 16, paddingVertical: 20 },
  messageRow: { marginBottom: 16 },
  userRow: { alignItems: 'flex-end' },
  managerRow: { alignItems: 'flex-start' },
  messageBubble: { maxWidth: '80%', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  userBubble: { backgroundColor: '#3f2347', borderBottomRightRadius: 6 },
  managerBubble: { backgroundColor: 'white', borderBottomLeftRadius: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  messageText: { fontSize: 15 },
  userText: { color: 'white' },
  managerText: { color: '#1e293b' },
  timestamp: { fontSize: 10, color: '#94a3b8', marginTop: 4, alignSelf: 'flex-end' },
  inputContainer: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: '#e2e8f0', alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#f1f5f9', borderRadius: 30, paddingHorizontal: 20, paddingVertical: 10, fontSize: 16, color: '#1e293b' },
  sendButton: { marginLeft: 12, backgroundColor: '#3f2347', paddingHorizontal: 20, borderRadius: 30, justifyContent: 'center' },
  sendButtonText: { color: 'white', fontWeight: '600' },
});
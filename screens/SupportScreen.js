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
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import arrowbackImage from '../assets/arrowbackImage.png';

export default function SupportScreen({ navigation }) {
  const [messages, setMessages] = useState([
    { id: '1', text: 'Hello! How can we help you today?', sender: 'admin', timestamp: '10:00 AM', type: 'text' },
    { id: '2', text: 'Feel free to ask any questions about your orders, payments, or deliveries.', sender: 'admin', timestamp: '10:01 AM', type: 'text' },
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant gallery access to send images.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    });
    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const sendImage = () => {
    if (!selectedImage) return;
    const newMsg = {
      id: Date.now().toString(),
      imageUri: selectedImage,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'image',
    };
    setMessages(prev => [...prev, newMsg]);
    setSelectedImage(null);
    // Auto-reply from admin
    setTimeout(() => {
      const reply = {
        id: (Date.now() + 1).toString(),
        text: "Thanks for sharing! We'll review your image and get back to you shortly.",
        sender: 'admin',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'text',
      };
      setMessages(prev => [...prev, reply]);
    }, 1500);
  };

  const sendTextMessage = () => {
    if (!newMessage.trim()) return;
    const newMsg = {
      id: Date.now().toString(),
      text: newMessage,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text',
    };
    setMessages(prev => [...prev, newMsg]);
    setNewMessage('');
    // Simulate admin reply after a short delay
    setTimeout(() => {
      const adminReply = {
        id: (Date.now() + 1).toString(),
        text: "Thank you for your message. One of our support agents will respond shortly.",
        sender: 'admin',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'text',
      };
      setMessages(prev => [...prev, adminReply]);
    }, 1000);
  };

  const renderMessage = ({ item }) => (
    <View style={[styles.messageRow, item.sender === 'user' ? styles.userRow : styles.adminRow]}>
      <View style={[styles.messageBubble, item.sender === 'user' ? styles.userBubble : styles.adminBubble]}>
        {item.type === 'image' ? (
          <Image source={{ uri: item.imageUri }} style={styles.messageImage} />
        ) : (
          <Text style={[styles.messageText, item.sender === 'user' ? styles.userText : styles.adminText]}>
            {item.text}
          </Text>
        )}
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
          <Text style={styles.headerTitle}>Support Chat</Text>
          <View style={{ width: 40 }} />
        </View>

        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.chatList}
        />

        {selectedImage && (
          <View style={styles.imagePreview}>
            <Image source={{ uri: selectedImage }} style={styles.previewImage} />
            <TouchableOpacity style={styles.sendImageButton} onPress={sendImage}>
              <Text style={styles.sendImageText}>Send Image</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSelectedImage(null)} style={styles.cancelPreview}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={90}>
          <View style={styles.inputContainer}>
            <TouchableOpacity onPress={pickImage} style={styles.attachButton}>
              <Text style={styles.attachText}>📎</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              placeholder="Type your message..."
              placeholderTextColor="#aaa"
              value={newMessage}
              onChangeText={setNewMessage}
            />
            <TouchableOpacity style={styles.sendButton} onPress={sendTextMessage}>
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
  adminRow: { alignItems: 'flex-start' },
  messageBubble: { maxWidth: '80%', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  userBubble: { backgroundColor: '#3f2347', borderBottomRightRadius: 6 },
  adminBubble: { backgroundColor: 'white', borderBottomLeftRadius: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  messageText: { fontSize: 15 },
  userText: { color: 'white' },
  adminText: { color: '#1e293b' },
  timestamp: { fontSize: 10, color: '#94a3b8', marginTop: 4, alignSelf: 'flex-end' },
  messageImage: { width: 200, height: 150, borderRadius: 12, marginBottom: 4 },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    alignItems: 'center',
  },
  attachButton: { marginRight: 12 },
  attachText: { fontSize: 28, color: '#3f2347' },
  input: { flex: 1, backgroundColor: '#f1f5f9', borderRadius: 30, paddingHorizontal: 20, paddingVertical: 10, fontSize: 16, color: '#1e293b' },
  sendButton: { marginLeft: 12, backgroundColor: '#3f2347', paddingHorizontal: 20, borderRadius: 30, justifyContent: 'center' },
  sendButtonText: { color: 'white', fontWeight: '600' },
  imagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  previewImage: { width: 50, height: 50, borderRadius: 8, marginRight: 12 },
  sendImageButton: { backgroundColor: '#3f2347', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 12 },
  sendImageText: { color: 'white', fontWeight: '600' },
  cancelPreview: { paddingVertical: 8 },
  cancelText: { color: '#ef4444', fontWeight: '600' },
});
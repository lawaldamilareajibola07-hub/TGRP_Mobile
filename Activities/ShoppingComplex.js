import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  FlatList,
  TextInput,
} from 'react-native';
import { useCart } from '../context/CartContext';
import arrowbackImage from '../assets/arrowbackImage.png';
import searchIcon from '../assets/searchIcon.png';

// Import images from assets (img1 to img11)
const images = {
  img1: require('../assets/img1.jpg'),
  img2: require('../assets/img2.jpg'),
  img3: require('../assets/img3.jpg'),
  img4: require('../assets/img4.jpg'),
  img5: require('../assets/img5.jpg'),
  img6: require('../assets/img6.jpg'),
  img7: require('../assets/img7.jpg'),
  img8: require('../assets/img8.jpg'),
  img9: require('../assets/img9.jpg'),
  img10: require('../assets/img10.jpg'),
  img11: require('../assets/img11.jpg'),
};

const products = [
  { id: '1', name: 'Best bread', price: 25000, image: images.img1 },
  { id: '2', name: 'Short cake', price: 15000, image: images.img2 },
  { id: '3', name: 'new bread', price: 35000, image: images.img3 },
  { id: '4', name: 'Best cake', price: 12000, image: images.img4 },
  { id: '5', name: 'Spageti', price: 8000, image: images.img5 },
  { id: '6', name: 'Macroni', price: 22000, image: images.img6 },
  { id: '7', name: 'Yale cake', price: 5000, image: images.img7 },
  { id: '8', name: 'Coca bread', price: 45000, image: images.img8 },
  { id: '9', name: 'Hollondia Yoghourt', price: 7000, image: images.img9 },
  { id: '10', name: 'Predator (3 pack)', price: 3000, image: images.img10 },
  { id: '11', name: 'Fearless', price: 30000, image: images.img11 },
];

export default function ShoppingComplex({ navigation }) {
  const { addToCart } = useCart();
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = () => {
    setSearchQuery(searchInput);
  };

  const clearSearch = () => {
    setSearchInput('');
    setSearchQuery('');
  };

  const filteredProducts =
    searchQuery === ''
      ? products
      : products.filter((product) =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

  const renderProduct = ({ item }) => (
    <View style={styles.productCard}>
      <Image source={item.image} style={styles.productImage} />
      <Text style={styles.productName}>{item.name}</Text>
      <Text style={styles.productPrice}>₦{item.price.toLocaleString()}</Text>
      <TouchableOpacity style={styles.addToCartButton} onPress={() => addToCart(item)}>
        <Text style={styles.addToCartText}>Add to Cart</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.mainContainer}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={arrowbackImage} style={styles.backArrow} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Shopping Complex</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Search Input with clear button and search button */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            placeholderTextColor="#aaa"
            value={searchInput}
            onChangeText={setSearchInput}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchInput.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>✕</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Image source={searchIcon} style={styles.searchIcon} />
          </TouchableOpacity>
        </View>

        {/* Results area: either error message or product grid */}
        {searchQuery !== '' && filteredProducts.length === 0 ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Product not available</Text>
          </View>
        ) : (
          <FlatList
            data={filteredProducts}
            renderItem={renderProduct}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.productList}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backArrow: { width: 24, height: 24, tintColor: '#3f2347', resizeMode: 'contain' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#f8fafc',
  },
  searchInput: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 10,
    fontSize: 16,
    color: '#1e293b',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  clearButton: {
    marginLeft: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3f2347',
  },
  searchButton: {
    marginLeft: 10,
    backgroundColor: '#3f2347',
    borderRadius: 30,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchIcon: {
    width: 20,
    height: 20,
    tintColor: 'white',
    resizeMode: 'contain',
  },
  errorContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    fontWeight: '500',
  },
  productList: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 20 },
  row: { justifyContent: 'space-between' },
  productCard: {
    backgroundColor: 'white',
    width: '48%',
    marginBottom: 16,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  productImage: { width: '100%', height: 150, borderRadius: 12, marginBottom: 8 },
  productName: { fontSize: 16, fontWeight: '600', color: '#1e293b', marginBottom: 4 },
  productPrice: { fontSize: 14, fontWeight: '500', color: '#3f2347', marginBottom: 8 },
  addToCartButton: {
    backgroundColor: '#3f2347',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
  },
  addToCartText: { color: 'white', fontWeight: '600', fontSize: 14 },
});
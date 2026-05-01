import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  FlatList,
  Modal,
  TextInput,
  Animated,
  Dimensions,
  Platform,
  ScrollView,
} from 'react-native';
import { useCart } from '../context/CartContext';
import arrowbackImage from '../assets/arrowbackImage.png';
import searchIcon     from '../assets/searchIcon.png';

// ─── Assets ──────────────────────────────────────────────────────────────────
const foodImages = {
  food1: require('../assets/food1.jpg'),
  food2: require('../assets/food2.jpg'),
  food3: require('../assets/food3.jpg'),
  food4: require('../assets/food4.jpg'),
  food5: require('../assets/food5.jpg'),
  food6: require('../assets/food6.jpg'),
  food7: require('../assets/food7.jpg'),
  food8: require('../assets/food8.jpg'),
};

// ─── Constants ────────────────────────────────────────────────────────────────
const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const COLORS = {
  primary:      '#3f2347',
  primaryLight: '#5c3569',
  primaryFade:  'rgba(63,35,71,0.08)',
  accent:       '#e8a045',
  accentLight:  '#fdf0dc',
  bg:           '#faf9fb',
  cardBg:       '#ffffff',
  surface:      '#f2eef5',
  text:         '#1a1025',
  textMid:      '#4a3d55',
  textSoft:     '#9589a0',
  border:       '#e8e0f0',
  success:      '#22c55e',
  danger:       '#ef4444',
  white:        '#ffffff',
};

// ─── Data ─────────────────────────────────────────────────────────────────────
const CATEGORIES = ['All', 'Rice', 'Swallow', 'Protein', 'Snacks', 'Soup'];

const meals = [
  { id: 'm1', name: 'Jollof Rice',           price: 2500, image: foodImages.food1, category: 'Rice',    rating: 4.8, prepTime: '20 min', popular: true  },
  { id: 'm2', name: 'Fried Rice',            price: 2800, image: foodImages.food2, category: 'Rice',    rating: 4.6, prepTime: '25 min', popular: false },
  { id: 'm3', name: 'Pounded Yam & Egusi',   price: 3500, image: foodImages.food3, category: 'Swallow', rating: 4.9, prepTime: '30 min', popular: true  },
  { id: 'm4', name: 'Amala & Ewedu',         price: 2200, image: foodImages.food4, category: 'Swallow', rating: 4.7, prepTime: '25 min', popular: false },
  { id: 'm5', name: 'Grilled Chicken',       price: 4000, image: foodImages.food5, category: 'Protein', rating: 4.9, prepTime: '35 min', popular: true  },
  { id: 'm6', name: 'Pepper Soup',           price: 3000, image: foodImages.food6, category: 'Soup',    rating: 4.5, prepTime: '20 min', popular: false },
  { id: 'm7', name: 'Beef Burger',           price: 4500, image: foodImages.food7, category: 'Snacks',  rating: 4.6, prepTime: '15 min', popular: false },
  { id: 'm8', name: 'Shawarma',              price: 3500, image: foodImages.food8, category: 'Snacks',  rating: 4.7, prepTime: '15 min', popular: true  },
];

const proteins = [
  { id: 'p1', name: 'Goat Meat', price: 1000, emoji: '🐐' },
  { id: 'p2', name: 'Chicken',   price: 800,  emoji: '🍗' },
  { id: 'p3', name: 'Turkey',    price: 1200, emoji: '🦃' },
  { id: 'p4', name: 'Fish',      price: 1500, emoji: '🐟' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => '₦' + n.toLocaleString();

// ─── Animated card hook ───────────────────────────────────────────────────────
const useCardAnim = (index) => {
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1, duration: 400,
        delay: index * 70,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        delay: index * 70,
        tension: 65, friction: 9,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return { opacity, transform: [{ translateY }] };
};

// ─── Cart Toast ───────────────────────────────────────────────────────────────
const CartToast = ({ visible, message }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.spring(anim, { toValue: 1, useNativeDriver: true, tension: 70 }),
        Animated.delay(1400),
        Animated.timing(anim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  return (
    <Animated.View style={[
      toastStyles.wrap,
      {
        opacity: anim,
        transform: [{
          translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }),
        }],
      },
    ]}>
      <Text style={toastStyles.icon}>🛒</Text>
      <Text style={toastStyles.text}>{message}</Text>
    </Animated.View>
  );
};

const toastStyles = StyleSheet.create({
  wrap: {
    position: 'absolute', bottom: 30, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20, paddingVertical: 12,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2, shadowRadius: 10,
    elevation: 10,
    zIndex: 999,
  },
  icon: { fontSize: 18, marginRight: 8 },
  text: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
});

// ─── Meal Card ────────────────────────────────────────────────────────────────
const MealCard = ({ item, index, onAddProtein, onAddToCart, quantity, onIncrement, onDecrement }) => {
  const cardAnim = useCardAnim(index);
  const pressAnim = useRef(new Animated.Value(1)).current;
  const addAnim   = useRef(new Animated.Value(1)).current;

  const onPressIn  = () => Animated.spring(pressAnim, { toValue: 0.95, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(pressAnim, { toValue: 1,    useNativeDriver: true }).start();

  const handleAddToCart = () => {
    Animated.sequence([
      Animated.spring(addAnim, { toValue: 0.88, useNativeDriver: true }),
      Animated.spring(addAnim, { toValue: 1,    useNativeDriver: true }),
    ]).start();
    onAddToCart(item);
  };

  return (
    <Animated.View style={[cardAnim, { transform: [...cardAnim.transform, { scale: pressAnim }] }]}>
      <TouchableOpacity
        style={styles.card}
        activeOpacity={1}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        {/* Image */}
        <View style={styles.cardImgWrap}>
          <Image source={item.image} style={styles.cardImage} resizeMode="cover" />
          {item.popular && (
            <View style={styles.popularBadge}>
              <Text style={styles.popularBadgeText}>🔥 Popular</Text>
            </View>
          )}
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>⭐ {item.rating}</Text>
          </View>
        </View>

        {/* Info */}
        <View style={styles.cardBody}>
          <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>

          <View style={styles.cardMeta}>
            <Text style={styles.cardMetaText}>⏱ {item.prepTime}</Text>
            <View style={styles.categoryChip}>
              <Text style={styles.categoryChipText}>{item.category}</Text>
            </View>
          </View>

          <Text style={styles.cardPrice}>{fmt(item.price)}</Text>

          {/* Quantity row */}
          <View style={styles.qtyRow}>
            <TouchableOpacity style={styles.qtyBtn} onPress={() => onDecrement(item.id)}>
              <Text style={styles.qtyBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <TouchableOpacity style={[styles.qtyBtn, styles.qtyBtnPlus]} onPress={() => onIncrement(item.id)}>
              <Text style={[styles.qtyBtnText, { color: COLORS.white }]}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Protein button */}
          <TouchableOpacity style={styles.proteinBtn} onPress={() => onAddProtein(item)}>
            <Text style={styles.proteinBtnText}>🍖 Add Protein</Text>
          </TouchableOpacity>

          {/* Add to Cart */}
          <Animated.View style={{ transform: [{ scale: addAnim }] }}>
            <TouchableOpacity style={styles.cartBtn} onPress={handleAddToCart}>
              <Text style={styles.cartBtnText}>Add to Cart  🛒</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Protein Modal ────────────────────────────────────────────────────────────
const ProteinModal = ({ visible, meal, selectedProteins, onUpdate, onConfirm, onCancel }) => {
  const slideAnim = useRef(new Animated.Value(400)).current;
  const bgAnim    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, tension: 65, friction: 10, useNativeDriver: true }),
        Animated.timing(bgAnim,    { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 400, duration: 250, useNativeDriver: true }),
        Animated.timing(bgAnim,    { toValue: 0,   duration: 250, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  const proteinTotal = useMemo(() => {
    return Object.entries(selectedProteins).reduce((sum, [id, qty]) => {
      const p = proteins.find(p => p.id === id);
      return sum + (p ? p.price * qty : 0);
    }, 0);
  }, [selectedProteins]);

  if (!meal) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onCancel}>
      <Animated.View style={[modalStyles.overlay, { opacity: bgAnim }]}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onCancel} />
      </Animated.View>

      <Animated.View style={[modalStyles.sheet, { transform: [{ translateY: slideAnim }] }]}>
        {/* Handle bar */}
        <View style={modalStyles.handle} />

        {/* Header */}
        <View style={modalStyles.header}>
          <View>
            <Text style={modalStyles.title}>Add Protein</Text>
            <Text style={modalStyles.subtitle}>to {meal.name}</Text>
          </View>
          <TouchableOpacity style={modalStyles.closeBtn} onPress={onCancel}>
            <Text style={modalStyles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Protein list */}
        {proteins.map(protein => {
          const qty = selectedProteins[protein.id] || 0;
          return (
            <View key={protein.id} style={modalStyles.proteinRow}>
              <View style={modalStyles.proteinLeft}>
                <Text style={modalStyles.proteinEmoji}>{protein.emoji}</Text>
                <View>
                  <Text style={modalStyles.proteinName}>{protein.name}</Text>
                  <Text style={modalStyles.proteinPrice}>{fmt(protein.price)} each</Text>
                </View>
              </View>

              <View style={modalStyles.qtyRow}>
                <TouchableOpacity
                  style={[modalStyles.qtyBtn, qty === 0 && modalStyles.qtyBtnDisabled]}
                  onPress={() => onUpdate(protein.id, -1)}
                >
                  <Text style={modalStyles.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={modalStyles.qtyValue}>{qty}</Text>
                <TouchableOpacity
                  style={[modalStyles.qtyBtn, modalStyles.qtyBtnPlus]}
                  onPress={() => onUpdate(protein.id, 1)}
                >
                  <Text style={[modalStyles.qtyBtnText, { color: COLORS.white }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {/* Summary */}
        {proteinTotal > 0 && (
          <View style={modalStyles.summary}>
            <Text style={modalStyles.summaryLabel}>Protein add-on total</Text>
            <Text style={modalStyles.summaryValue}>{fmt(proteinTotal)}</Text>
          </View>
        )}

        {/* Buttons */}
        <View style={modalStyles.btnRow}>
          <TouchableOpacity style={modalStyles.cancelBtn} onPress={onCancel}>
            <Text style={modalStyles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={modalStyles.confirmBtn} onPress={onConfirm}>
            <Text style={modalStyles.confirmBtnText}>Confirm  ✓</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
};

const modalStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(20,10,30,0.55)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.12, shadowRadius: 20,
    elevation: 20,
  },
  handle: {
    width: 44, height: 5, borderRadius: 3,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginTop: 12, marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title:    { fontSize: 22, fontWeight: '800', color: COLORS.text, letterSpacing: -0.4 },
  subtitle: { fontSize: 14, color: COLORS.textSoft, marginTop: 2 },
  closeBtn: {
    width: 34, height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  closeBtnText: { fontSize: 14, color: COLORS.textMid, fontWeight: '700' },

  proteinRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  proteinLeft:  { flexDirection: 'row', alignItems: 'center' },
  proteinEmoji: { fontSize: 26, marginRight: 12 },
  proteinName:  { fontSize: 15, fontWeight: '600', color: COLORS.text },
  proteinPrice: { fontSize: 12, color: COLORS.textSoft, marginTop: 2 },

  qtyRow:  { flexDirection: 'row', alignItems: 'center' },
  qtyBtn:  {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  qtyBtnPlus:     { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  qtyBtnDisabled: { opacity: 0.35 },
  qtyBtnText:     { fontSize: 18, fontWeight: '700', color: COLORS.primary, lineHeight: 22 },
  qtyValue:       { width: 30, textAlign: 'center', fontSize: 16, fontWeight: '700', color: COLORS.text },

  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.accentLight,
    borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 12,
    marginTop: 16,
  },
  summaryLabel: { fontSize: 13, color: COLORS.textMid, fontWeight: '600' },
  summaryValue: { fontSize: 16, fontWeight: '800', color: COLORS.accent },

  btnRow: { flexDirection: 'row', marginTop: 20, gap: 12 },
  cancelBtn: {
    flex: 1, paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.textMid },
  confirmBtn: {
    flex: 2, paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8,
    elevation: 6,
  },
  confirmBtnText: { fontSize: 15, fontWeight: '800', color: COLORS.white, letterSpacing: 0.3 },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function RestaurantScreen({ navigation }) {
  const { addToCart, cartItems } = useCart();

  const [search,         setSearch]         = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [mealQuantities, setMealQuantities] = useState({});
  const [selectedMeal,   setSelectedMeal]   = useState(null);
  const [selectedProteins, setSelectedProteins] = useState({});
  const [modalVisible,   setModalVisible]   = useState(false);
  const [toastVisible,   setToastVisible]   = useState(false);
  const [toastMessage,   setToastMessage]   = useState('');
  const [searchFocused,  setSearchFocused]  = useState(false);

  const searchAnim = useRef(new Animated.Value(0)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;
  const scrollY    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1, duration: 500, useNativeDriver: true,
    }).start();
  }, []);

  const onSearchFocus = () => {
    setSearchFocused(true);
    Animated.spring(searchAnim, { toValue: 1, useNativeDriver: false }).start();
  };
  const onSearchBlur = () => {
    setSearchFocused(false);
    Animated.spring(searchAnim, { toValue: 0, useNativeDriver: false }).start();
  };

  // Derived: filtered meals
  const filteredMeals = useMemo(() => {
    return meals.filter(m => {
      const matchCat = activeCategory === 'All' || m.category === activeCategory;
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [search, activeCategory]);

  // Cart count
  const cartCount = useMemo(() => {
    return (cartItems || []).reduce((sum, i) => sum + (i.quantity || 1), 0);
  }, [cartItems]);

  const getQty = (id) => mealQuantities[id] ?? 1;

  const increment = (id) =>
    setMealQuantities(p => ({ ...p, [id]: (p[id] ?? 1) + 1 }));

  const decrement = (id) =>
    setMealQuantities(p => ({ ...p, [id]: Math.max(1, (p[id] ?? 1) - 1) }));

  const openProteinModal = (meal) => {
    setSelectedMeal(meal);
    setSelectedProteins({});
    setModalVisible(true);
  };

  const updateProteinQty = (proteinId, delta) => {
    setSelectedProteins(p => ({
      ...p,
      [proteinId]: Math.max(0, (p[proteinId] || 0) + delta),
    }));
  };

  const confirmProteins = () => setModalVisible(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setToastVisible(false);
    setTimeout(() => setToastVisible(true), 50);
  };

  const handleAddToCart = useCallback((meal) => {
    const qty = getQty(meal.id);
    let totalPrice = meal.price * qty;
    let proteinParts = [];

    Object.entries(selectedProteins).forEach(([id, pQty]) => {
      if (pQty > 0) {
        const p = proteins.find(p => p.id === id);
        totalPrice += p.price * pQty;
        proteinParts.push(`${p.name} x${pQty}`);
      }
    });

    const itemName = meal.name + (proteinParts.length ? ` + ${proteinParts.join(', ')}` : '');
    addToCart({
      id:       `${meal.id}_${Date.now()}`,
      name:     itemName,
      price:    totalPrice,
      quantity: 1,
      image:    meal.image,
    });

    setMealQuantities(p => ({ ...p, [meal.id]: 1 }));
    setSelectedProteins({});
    showToast(`${meal.name} added to cart!`);
  }, [mealQuantities, selectedProteins]);

  const searchBorderColor = searchAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [COLORS.border, COLORS.accent],
  });

  const headerOpacity = headerAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const headerTranslateY = headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] });

  const renderMeal = ({ item, index }) => (
    <MealCard
      item={item}
      index={index}
      quantity={getQty(item.id)}
      onIncrement={increment}
      onDecrement={decrement}
      onAddProtein={openProteinModal}
      onAddToCart={handleAddToCart}
    />
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* ── Header ── */}
      <Animated.View style={[
        styles.header,
        { opacity: headerOpacity, transform: [{ translateY: headerTranslateY }] },
      ]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Image source={arrowbackImage} style={styles.backArrow} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Restaurant</Text>
          <Text style={styles.headerSub}>Fresh & delicious</Text>
        </View>

        <TouchableOpacity
          style={styles.cartBtn2}
          onPress={() => navigation.navigate('Cart')}
        >
          <Text style={styles.cartIcon}>🛒</Text>
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>

      {/* ── Search ── */}
      <View style={styles.searchWrap}>
        <Animated.View style={[styles.searchBox, { borderColor: searchBorderColor }]}>
          <Image source={searchIcon} style={styles.searchIconImg} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search meals…"
            placeholderTextColor={COLORS.textSoft}
            value={search}
            onChangeText={setSearch}
            onFocus={onSearchFocus}
            onBlur={onSearchBlur}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} style={styles.clearBtn}>
              <Text style={styles.clearBtnText}>✕</Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      </View>

      {/* ── Category Tabs ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsContent}
        style={styles.tabsScroll}
      >
        {CATEGORIES.map(cat => {
          const active = cat === activeCategory;
          return (
            <TouchableOpacity
              key={cat}
              style={[styles.tab, active && styles.tabActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{cat}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── Results count ── */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>
          {filteredMeals.length} {filteredMeals.length === 1 ? 'item' : 'items'} found
        </Text>
        {search || activeCategory !== 'All' ? (
          <TouchableOpacity onPress={() => { setSearch(''); setActiveCategory('All'); }}>
            <Text style={styles.resetText}>Reset filters</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* ── Meal Grid ── */}
      {filteredMeals.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🍽️</Text>
          <Text style={styles.emptyTitle}>No meals found</Text>
          <Text style={styles.emptySub}>Try a different search or category</Text>
        </View>
      ) : (
        <FlatList
          data={filteredMeals}
          renderItem={renderMeal}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false }
          )}
          scrollEventThrottle={16}
        />
      )}

      {/* ── Protein Modal ── */}
      <ProteinModal
        visible={modalVisible}
        meal={selectedMeal}
        selectedProteins={selectedProteins}
        onUpdate={updateProteinQty}
        onConfirm={confirmProteins}
        onCancel={() => setModalVisible(false)}
      />

      {/* ── Toast ── */}
      <CartToast visible={toastVisible} message={toastMessage} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'android' ? 44 : 56,
    paddingBottom: 14,
    paddingHorizontal: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 40, height: 40,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  backArrow: {
    width: 20, height: 20,
    tintColor: COLORS.primary, resizeMode: 'contain',
  },
  headerCenter: { alignItems: 'center' },
  headerTitle:  { fontSize: 20, fontWeight: '800', color: COLORS.text, letterSpacing: -0.4 },
  headerSub:    { fontSize: 12, color: COLORS.textSoft, marginTop: 1 },

  cartBtn2: {
    width: 40, height: 40,
    backgroundColor: COLORS.primaryFade,
    borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  cartIcon:      { fontSize: 18 },
  cartBadge: {
    position: 'absolute', top: -2, right: -2,
    backgroundColor: COLORS.danger,
    borderRadius: 9, minWidth: 18, height: 18,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: COLORS.white,
    paddingHorizontal: 3,
  },
  cartBadgeText: { fontSize: 10, fontWeight: '800', color: COLORS.white },

  // Search
  searchWrap: {
    paddingHorizontal: 16,
    paddingTop: 14, paddingBottom: 6,
    backgroundColor: COLORS.white,
  },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bg,
    borderRadius: 14, borderWidth: 1.5,
    paddingHorizontal: 12, paddingVertical: 10,
  },
  searchIconImg: {
    width: 18, height: 18,
    tintColor: COLORS.textSoft, marginRight: 8,
  },
  searchInput: {
    flex: 1, fontSize: 15,
    color: COLORS.text, paddingVertical: 0,
  },
  clearBtn: { paddingHorizontal: 6, paddingVertical: 2 },
  clearBtnText: { fontSize: 13, color: COLORS.textSoft, fontWeight: '700' },

  // Category tabs
  tabsScroll:   { backgroundColor: COLORS.white, maxHeight: 52 },
  tabsContent:  { paddingHorizontal: 14, paddingBottom: 12, paddingTop: 8 },
  tab: {
    paddingHorizontal: 16, paddingVertical: 6,
    borderRadius: 20, marginRight: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.border,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText:       { fontSize: 13, fontWeight: '600', color: COLORS.textMid },
  tabTextActive: { color: COLORS.white },

  // Results row
  resultsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12, paddingBottom: 4,
  },
  resultsText: { fontSize: 13, color: COLORS.textSoft, fontWeight: '500' },
  resetText:   { fontSize: 13, fontWeight: '700', color: COLORS.primary },

  // List
  list: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 100 },
  row:  { justifyContent: 'space-between' },

  // Meal card
  card: {
    backgroundColor: COLORS.cardBg,
    width: CARD_WIDTH,
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.09,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardImgWrap: { position: 'relative' },
  cardImage:   { width: '100%', height: 130 },
  popularBadge: {
    position: 'absolute', top: 8, left: 8,
    backgroundColor: COLORS.accent,
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3,
  },
  popularBadgeText: { fontSize: 10, fontWeight: '800', color: COLORS.white },
  ratingBadge: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3,
  },
  ratingText: { fontSize: 11, fontWeight: '700', color: COLORS.text },

  cardBody: { padding: 10 },
  cardName:  { fontSize: 14, fontWeight: '800', color: COLORS.text, marginBottom: 4, letterSpacing: -0.2 },

  cardMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  cardMetaText: { fontSize: 11, color: COLORS.textSoft },
  categoryChip: {
    backgroundColor: COLORS.primaryFade,
    borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2,
  },
  categoryChipText: { fontSize: 10, fontWeight: '700', color: COLORS.primary },

  cardPrice: { fontSize: 16, fontWeight: '800', color: COLORS.primary, marginBottom: 8 },

  qtyRow: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 8, justifyContent: 'center',
  },
  qtyBtn: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  qtyBtnPlus: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  qtyBtnText: { fontSize: 18, fontWeight: '700', color: COLORS.primary, lineHeight: 22 },
  qtyValue:   { width: 34, textAlign: 'center', fontSize: 15, fontWeight: '800', color: COLORS.text },

  proteinBtn: {
    backgroundColor: COLORS.accentLight,
    borderRadius: 10, paddingVertical: 7,
    alignItems: 'center', marginBottom: 7,
    borderWidth: 1, borderColor: '#f5d9a8',
  },
  proteinBtnText: { fontSize: 12, fontWeight: '700', color: '#b07a20' },

  cartBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10, paddingVertical: 9,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25, shadowRadius: 6,
    elevation: 4,
  },
  cartBtnText: { fontSize: 13, fontWeight: '800', color: COLORS.white, letterSpacing: 0.2 },

  // Empty state
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  emptySub:   { fontSize: 14, color: COLORS.textSoft, marginTop: 6 },
});
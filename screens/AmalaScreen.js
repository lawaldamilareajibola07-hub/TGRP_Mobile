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

// ─── Assets ───────────────────────────────────────────────────────────────────
const swallowImages = {
  s1: require('../assets/swallow1.jpg'),
  s2: require('../assets/swallow2.jpg'),
  s3: require('../assets/swallow3.jpg'),
  s4: require('../assets/swallow4.jpg'),
};

// ─── Constants ────────────────────────────────────────────────────────────────
const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const COLORS = {
  primary:      '#3f2347',
  primaryLight: '#5c3569',
  primaryFade:  'rgba(63,35,71,0.08)',
  accent:       '#c0622a',          // warm earthy orange — amala themed
  accentLight:  '#fdf0e8',
  accentMid:    '#e8845a',
  bg:           '#fdf8f5',          // warm cream background
  cardBg:       '#ffffff',
  surface:      '#f5ede8',
  text:         '#1e0e05',
  textMid:      '#5a3828',
  textSoft:     '#a07060',
  border:       '#ecddd6',
  success:      '#22c55e',
  danger:       '#ef4444',
  white:        '#ffffff',
  gold:         '#d4a017',
};

// ─── Data ─────────────────────────────────────────────────────────────────────
const FILTERS = ['All', 'Amala', 'Pounded Yam', 'Fufu & Eba', 'Specials'];

const meals = [
  {
    id: 'am1',
    name: 'Amala & Ewedu',
    price: 2200,
    image: swallowImages.s1,
    tag: 'Amala',
    rating: 4.9,
    prepTime: '20 min',
    popular: true,
    spicy: false,
    desc: 'Soft amala with rich ewedu & gbegiri stew',
  },
  {
    id: 'am2',
    name: 'Pounded Yam & Egusi',
    price: 3500,
    image: swallowImages.s2,
    tag: 'Pounded Yam',
    rating: 4.8,
    prepTime: '30 min',
    popular: true,
    spicy: true,
    desc: 'Smooth pounded yam with thick egusi soup',
  },
  {
    id: 'am3',
    name: 'Fufu & Afang',
    price: 3000,
    image: swallowImages.s3,
    tag: 'Fufu & Eba',
    rating: 4.7,
    prepTime: '25 min',
    popular: false,
    spicy: false,
    desc: 'Soft fufu served with aromatic afang soup',
  },
  {
    id: 'am4',
    name: 'Eba & Ogbono',
    price: 2500,
    image: swallowImages.s4,
    tag: 'Fufu & Eba',
    rating: 4.6,
    prepTime: '20 min',
    popular: false,
    spicy: true,
    desc: 'Crispy eba with draw ogbono soup',
  },
];

const proteins = [
  { id: 'p1', name: 'Goat Meat', price: 1000, emoji: '🐐' },
  { id: 'p2', name: 'Chicken',   price: 800,  emoji: '🍗' },
  { id: 'p3', name: 'Turkey',    price: 1200, emoji: '🦃' },
  { id: 'p4', name: 'Fish',      price: 1500, emoji: '🐟' },
  { id: 'p5', name: 'Shaki',     price: 900,  emoji: '🥩' },
  { id: 'p6', name: 'Ponmo',     price: 700,  emoji: '🫀' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => '₦' + n.toLocaleString();

// ─── Animated entry hook ──────────────────────────────────────────────────────
const useEntryAnim = (delay = 0) => {
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(28)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1, duration: 420, delay, useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0, delay, tension: 62, friction: 9, useNativeDriver: true,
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
        Animated.spring(anim, { toValue: 1, useNativeDriver: true, tension: 75 }),
        Animated.delay(1500),
        Animated.timing(anim, { toValue: 0, duration: 280, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  return (
    <Animated.View style={[
      toastSt.wrap,
      {
        opacity: anim,
        transform: [{
          translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [70, 0] }),
        }],
      },
    ]}>
      <Text style={toastSt.icon}>🛒</Text>
      <Text style={toastSt.text}>{message}</Text>
    </Animated.View>
  );
};

const toastSt = StyleSheet.create({
  wrap: {
    position: 'absolute', bottom: 32, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22, paddingVertical: 13,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22, shadowRadius: 12,
    elevation: 12, zIndex: 999,
  },
  icon: { fontSize: 18, marginRight: 8 },
  text: { color: COLORS.white, fontWeight: '700', fontSize: 14, letterSpacing: 0.2 },
});

// ─── Meal Card ────────────────────────────────────────────────────────────────
const MealCard = ({
  item, index,
  quantity, onIncrement, onDecrement,
  onAddProtein, onAddToCart,
  hasProtein,
}) => {
  const entryAnim = useEntryAnim(index * 80);
  const pressAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(1)).current;

  const onPressIn  = () => Animated.spring(pressAnim, { toValue: 0.95, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(pressAnim, { toValue: 1,    useNativeDriver: true }).start();

  const handleCart = () => {
    Animated.sequence([
      Animated.spring(bounceAnim, { toValue: 0.87, useNativeDriver: true }),
      Animated.spring(bounceAnim, { toValue: 1,    useNativeDriver: true }),
    ]).start();
    onAddToCart(item);
  };

  return (
    <Animated.View style={[
      entryAnim,
      { transform: [...entryAnim.transform, { scale: pressAnim }] },
    ]}>
      <TouchableOpacity
        style={styles.card}
        activeOpacity={1}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        {/* ── Image ── */}
        <View style={styles.cardImgWrap}>
          <Image source={item.image} style={styles.cardImage} resizeMode="cover" />

          {/* Popular badge */}
          {item.popular && (
            <View style={styles.popularBadge}>
              <Text style={styles.popularText}>🔥 Popular</Text>
            </View>
          )}

          {/* Spicy badge */}
          {item.spicy && (
            <View style={styles.spicyBadge}>
              <Text style={styles.spicyText}>🌶 Spicy</Text>
            </View>
          )}

          {/* Rating */}
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>⭐ {item.rating}</Text>
          </View>

          {/* Protein indicator */}
          {hasProtein && (
            <View style={styles.proteinIndicator}>
              <Text style={styles.proteinIndicatorText}>🍖</Text>
            </View>
          )}
        </View>

        {/* ── Body ── */}
        <View style={styles.cardBody}>
          <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.cardDesc} numberOfLines={1}>{item.desc}</Text>

          <View style={styles.cardMeta}>
            <Text style={styles.metaTime}>⏱ {item.prepTime}</Text>
            <View style={styles.tagChip}>
              <Text style={styles.tagChipText}>{item.tag}</Text>
            </View>
          </View>

          <Text style={styles.cardPrice}>{fmt(item.price)}</Text>

          {/* Qty row */}
          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={[styles.qtyBtn, quantity <= 1 && styles.qtyBtnDim]}
              onPress={() => onDecrement(item.id)}
            >
              <Text style={styles.qtyBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <TouchableOpacity
              style={[styles.qtyBtn, styles.qtyBtnPlus]}
              onPress={() => onIncrement(item.id)}
            >
              <Text style={[styles.qtyBtnText, { color: COLORS.white }]}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Protein button */}
          <TouchableOpacity style={styles.proteinBtn} onPress={() => onAddProtein(item)}>
            <Text style={styles.proteinBtnText}>🍖 Add Protein</Text>
          </TouchableOpacity>

          {/* Add to cart */}
          <Animated.View style={{ transform: [{ scale: bounceAnim }] }}>
            <TouchableOpacity style={styles.cartBtn} onPress={handleCart}>
              <Text style={styles.cartBtnText}>Add to Cart  🛒</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Protein Bottom-Sheet Modal ───────────────────────────────────────────────
const ProteinModal = ({ visible, meal, selectedProteins, onUpdate, onConfirm, onCancel }) => {
  const slideAnim = useRef(new Animated.Value(500)).current;
  const bgAnim    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, tension: 62, friction: 10, useNativeDriver: true }),
        Animated.timing(bgAnim,    { toValue: 1, duration: 280, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 500, duration: 240, useNativeDriver: true }),
        Animated.timing(bgAnim,    { toValue: 0,   duration: 240, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  const proteinTotal = useMemo(() => (
    Object.entries(selectedProteins).reduce((sum, [id, qty]) => {
      const p = proteins.find(p => p.id === id);
      return sum + (p ? p.price * qty : 0);
    }, 0)
  ), [selectedProteins]);

  if (!meal) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onCancel}>
      {/* Dark overlay */}
      <Animated.View style={[mSt.overlay, { opacity: bgAnim }]}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onCancel} />
      </Animated.View>

      {/* Bottom sheet */}
      <Animated.View style={[mSt.sheet, { transform: [{ translateY: slideAnim }] }]}>
        {/* Handle */}
        <View style={mSt.handle} />

        {/* Header */}
        <View style={mSt.header}>
          <View style={{ flex: 1 }}>
            <Text style={mSt.title}>Choose Protein</Text>
            <Text style={mSt.subtitle} numberOfLines={1}>for {meal.name}</Text>
          </View>
          <TouchableOpacity style={mSt.closeBtn} onPress={onCancel}>
            <Text style={mSt.closeBtnTxt}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Protein list */}
        <ScrollView showsVerticalScrollIndicator={false}>
          {proteins.map((protein) => {
            const qty = selectedProteins[protein.id] || 0;
            return (
              <View key={protein.id} style={mSt.proteinRow}>
                <View style={mSt.proteinLeft}>
                  <Text style={mSt.proteinEmoji}>{protein.emoji}</Text>
                  <View>
                    <Text style={mSt.proteinName}>{protein.name}</Text>
                    <Text style={mSt.proteinPrice}>{fmt(protein.price)} / piece</Text>
                  </View>
                </View>
                <View style={mSt.qtyRow}>
                  <TouchableOpacity
                    style={[mSt.qtyBtn, qty === 0 && mSt.qtyBtnDisabled]}
                    onPress={() => onUpdate(protein.id, -1)}
                  >
                    <Text style={mSt.qtyBtnTxt}>−</Text>
                  </TouchableOpacity>
                  <Text style={mSt.qtyVal}>{qty}</Text>
                  <TouchableOpacity
                    style={[mSt.qtyBtn, mSt.qtyBtnPlus]}
                    onPress={() => onUpdate(protein.id, 1)}
                  >
                    <Text style={[mSt.qtyBtnTxt, { color: COLORS.white }]}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* Running total */}
        {proteinTotal > 0 && (
          <View style={mSt.summary}>
            <Text style={mSt.summaryLabel}>Protein add-on total</Text>
            <Text style={mSt.summaryValue}>{fmt(proteinTotal)}</Text>
          </View>
        )}

        {/* Buttons */}
        <View style={mSt.btnRow}>
          <TouchableOpacity style={mSt.cancelBtn} onPress={onCancel}>
            <Text style={mSt.cancelTxt}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={mSt.confirmBtn} onPress={onConfirm}>
            <Text style={mSt.confirmTxt}>Confirm  ✓</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
};

const mSt = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,5,0,0.58)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 42 : 28,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.14, shadowRadius: 20,
    elevation: 20,
  },
  handle: {
    width: 46, height: 5, borderRadius: 3,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginTop: 12, marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title:    { fontSize: 22, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3 },
  subtitle: { fontSize: 13, color: COLORS.textSoft, marginTop: 3 },
  closeBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
    marginLeft: 12,
  },
  closeBtnTxt: { fontSize: 14, color: COLORS.textMid, fontWeight: '700' },

  proteinRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  proteinLeft:  { flexDirection: 'row', alignItems: 'center' },
  proteinEmoji: { fontSize: 26, marginRight: 12 },
  proteinName:  { fontSize: 15, fontWeight: '700', color: COLORS.text },
  proteinPrice: { fontSize: 12, color: COLORS.textSoft, marginTop: 2 },

  qtyRow:         { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  qtyBtnPlus:     { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  qtyBtnDisabled: { opacity: 0.32 },
  qtyBtnTxt:      { fontSize: 18, fontWeight: '700', color: COLORS.primary, lineHeight: 22 },
  qtyVal:         { width: 30, textAlign: 'center', fontSize: 16, fontWeight: '800', color: COLORS.text },

  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.accentLight,
    borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 13,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#f0cdb8',
  },
  summaryLabel: { fontSize: 13, color: COLORS.textMid, fontWeight: '600' },
  summaryValue: { fontSize: 17, fontWeight: '800', color: COLORS.accent },

  btnRow: { flexDirection: 'row', marginTop: 18, gap: 12 },
  cancelBtn: {
    flex: 1, paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center',
  },
  cancelTxt: { fontSize: 15, fontWeight: '700', color: COLORS.textMid },
  confirmBtn: {
    flex: 2, paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10,
    elevation: 6,
  },
  confirmTxt: { fontSize: 15, fontWeight: '800', color: COLORS.white, letterSpacing: 0.3 },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function AmalaScreen({ navigation }) {
  const { addToCart, cartItems } = useCart();

  const [search,           setSearch]           = useState('');
  const [activeFilter,     setActiveFilter]      = useState('All');
  const [mealQuantities,   setMealQuantities]    = useState({});
  const [selectedMeal,     setSelectedMeal]      = useState(null);
  const [selectedProteins, setSelectedProteins]  = useState({});
  // perMealProteins keeps confirmed protein selections per meal for indicator dot
  const [perMealProteins,  setPerMealProteins]   = useState({});
  const [modalVisible,     setModalVisible]      = useState(false);
  const [toastVisible,     setToastVisible]      = useState(false);
  const [toastMsg,         setToastMsg]          = useState('');

  const searchAnim  = useRef(new Animated.Value(0)).current;
  const headerAnim  = useRef(new Animated.Value(0)).current;
  const bannerAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.timing(headerAnim, { toValue: 1, duration: 480, useNativeDriver: true }),
      Animated.timing(bannerAnim, { toValue: 1, duration: 480, useNativeDriver: true }),
    ]).start();
  }, []);

  // ── Derived ──────────────────────────────────────────────────────────────────
  const filteredMeals = useMemo(() => {
    return meals.filter(m => {
      const matchFilter = activeFilter === 'All' || m.tag === activeFilter;
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
      return matchFilter && matchSearch;
    });
  }, [search, activeFilter]);

  const cartCount = useMemo(() =>
    (cartItems || []).reduce((s, i) => s + (i.quantity || 1), 0),
  [cartItems]);

  // ── Quantity helpers ──────────────────────────────────────────────────────────
  const getQty    = (id) => mealQuantities[id] ?? 1;
  const increment = (id) => setMealQuantities(p => ({ ...p, [id]: (p[id] ?? 1) + 1 }));
  const decrement = (id) => setMealQuantities(p => ({ ...p, [id]: Math.max(1, (p[id] ?? 1) - 1) }));

  // ── Protein modal ─────────────────────────────────────────────────────────────
  const openProteinModal = (meal) => {
    setSelectedMeal(meal);
    // Pre-populate with existing confirmed proteins if any
    setSelectedProteins(perMealProteins[meal.id] || {});
    setModalVisible(true);
  };

  const updateProteinQty = (proteinId, delta) => {
    setSelectedProteins(p => ({
      ...p,
      [proteinId]: Math.max(0, (p[proteinId] || 0) + delta),
    }));
  };

  const confirmProteins = () => {
    // Save confirmed selection per meal
    setPerMealProteins(p => ({ ...p, [selectedMeal.id]: { ...selectedProteins } }));
    setModalVisible(false);
  };

  // ── Toast helper ──────────────────────────────────────────────────────────────
  const showToast = (msg) => {
    setToastMsg(msg);
    setToastVisible(false);
    setTimeout(() => setToastVisible(true), 40);
  };

  // ── Add to cart ───────────────────────────────────────────────────────────────
  const handleAddToCart = useCallback((meal) => {
    const qty = getQty(meal.id);
    const confirmedProteins = perMealProteins[meal.id] || {};
    let totalPrice = meal.price * qty;
    const proteinParts = [];

    Object.entries(confirmedProteins).forEach(([id, pQty]) => {
      if (pQty > 0) {
        const p = proteins.find(x => x.id === id);
        if (p) {
          totalPrice += p.price * pQty;
          proteinParts.push(`${p.name} ×${pQty}`);
        }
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

    // Reset
    setMealQuantities(p => ({ ...p, [meal.id]: 1 }));
    setPerMealProteins(p => { const n = { ...p }; delete n[meal.id]; return n; });
    showToast(`${meal.name} added!`);
  }, [mealQuantities, perMealProteins]);

  // ── Search border animation ───────────────────────────────────────────────────
  const searchBorder = searchAnim.interpolate({
    inputRange: [0, 1], outputRange: [COLORS.border, COLORS.accent],
  });

  const headerSlide = headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-22, 0] });
  const bannerSlide = bannerAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] });

  // ── Render ────────────────────────────────────────────────────────────────────
  const renderMeal = ({ item, index }) => (
    <MealCard
      item={item}
      index={index}
      quantity={getQty(item.id)}
      onIncrement={increment}
      onDecrement={decrement}
      onAddProtein={openProteinModal}
      onAddToCart={handleAddToCart}
      hasProtein={
        Object.values(perMealProteins[item.id] || {}).some(q => q > 0)
      }
    />
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* ── Header ── */}
      <Animated.View style={[
        styles.header,
        { opacity: headerAnim, transform: [{ translateY: headerSlide }] },
      ]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Image source={arrowbackImage} style={styles.backArrow} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Amala & Swallows</Text>
          <Text style={styles.headerSub}>Traditional Nigerian swallows 🇳🇬</Text>
        </View>

        <TouchableOpacity style={styles.cartIconWrap} onPress={() => navigation.navigate('Cart')}>
          <Text style={styles.cartEmoji}>🛒</Text>
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeTxt}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>

      {/* ── Hero banner ── */}
      <Animated.View style={[
        styles.heroBanner,
        { opacity: bannerAnim, transform: [{ translateY: bannerSlide }] },
      ]}>
        <Text style={styles.heroEmoji}>🍲</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.heroTitle}>Made fresh daily</Text>
          <Text style={styles.heroSub}>Authentic taste, served hot & ready</Text>
        </View>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeTxt}>Open now</Text>
        </View>
      </Animated.View>

      {/* ── Search ── */}
      <View style={styles.searchWrap}>
        <Animated.View style={[styles.searchBox, { borderColor: searchBorder }]}>
          <Image source={searchIcon} style={styles.searchIconImg} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search swallows…"
            placeholderTextColor={COLORS.textSoft}
            value={search}
            onChangeText={setSearch}
            onFocus={() => Animated.spring(searchAnim, { toValue: 1, useNativeDriver: false }).start()}
            onBlur={() => Animated.spring(searchAnim,  { toValue: 0, useNativeDriver: false }).start()}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} style={styles.clearBtn}>
              <Text style={styles.clearBtnTxt}>✕</Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      </View>

      {/* ── Filter tabs ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsContent}
      >
        {FILTERS.map(f => {
          const active = f === activeFilter;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.tab, active && styles.tabActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.tabTxt, active && styles.tabTxtActive]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── Result meta ── */}
      <View style={styles.metaRow}>
        <Text style={styles.metaTxt}>
          {filteredMeals.length} {filteredMeals.length === 1 ? 'dish' : 'dishes'} found
        </Text>
        {(search || activeFilter !== 'All') && (
          <TouchableOpacity onPress={() => { setSearch(''); setActiveFilter('All'); }}>
            <Text style={styles.resetTxt}>Clear filters</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ── Grid or empty ── */}
      {filteredMeals.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyEmoji}>🍽️</Text>
          <Text style={styles.emptyTitle}>No dishes found</Text>
          <Text style={styles.emptySub}>Try a different search or filter</Text>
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
        />
      )}

      {/* ── Protein modal ── */}
      <ProteinModal
        visible={modalVisible}
        meal={selectedMeal}
        selectedProteins={selectedProteins}
        onUpdate={updateProteinQty}
        onConfirm={confirmProteins}
        onCancel={() => setModalVisible(false)}
      />

      {/* ── Toast ── */}
      <CartToast visible={toastVisible} message={toastMsg} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },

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
  backArrow: { width: 20, height: 20, tintColor: COLORS.primary, resizeMode: 'contain' },
  headerCenter: { alignItems: 'center', flex: 1, paddingHorizontal: 8 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3 },
  headerSub:   { fontSize: 11, color: COLORS.textSoft, marginTop: 1 },
  cartIconWrap: {
    width: 40, height: 40,
    backgroundColor: COLORS.primaryFade,
    borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  cartEmoji: { fontSize: 18 },
  cartBadge: {
    position: 'absolute', top: -2, right: -2,
    backgroundColor: COLORS.danger,
    borderRadius: 10, minWidth: 18, height: 18,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5, borderColor: COLORS.white,
  },
  cartBadgeTxt: { fontSize: 10, fontWeight: '800', color: COLORS.white },

  // Hero banner
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 4,
    backgroundColor: COLORS.accentLight,
    borderRadius: 16,
    paddingHorizontal: 16, paddingVertical: 13,
    borderWidth: 1,
    borderColor: '#f0cdb8',
  },
  heroEmoji: { fontSize: 32, marginRight: 12 },
  heroTitle: { fontSize: 15, fontWeight: '800', color: COLORS.accent },
  heroSub:   { fontSize: 12, color: COLORS.textSoft, marginTop: 2 },
  heroBadge: {
    backgroundColor: COLORS.success,
    borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 4,
    marginLeft: 8,
  },
  heroBadgeTxt: { fontSize: 11, fontWeight: '700', color: COLORS.white },

  // Search
  searchWrap: {
    paddingHorizontal: 16,
    paddingTop: 14, paddingBottom: 6,
  },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14, borderWidth: 1.5,
    paddingHorizontal: 12, paddingVertical: 10,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8,
    elevation: 2,
  },
  searchIconImg: { width: 18, height: 18, tintColor: COLORS.textSoft, marginRight: 8 },
  searchInput:   { flex: 1, fontSize: 15, color: COLORS.text, paddingVertical: 0 },
  clearBtn:      { paddingHorizontal: 6, paddingVertical: 2 },
  clearBtnTxt:   { fontSize: 13, color: COLORS.textSoft, fontWeight: '700' },

  // Filter tabs
  tabsScroll:  { maxHeight: 52 },
  tabsContent: { paddingHorizontal: 14, paddingBottom: 12, paddingTop: 8 },
  tab: {
    paddingHorizontal: 16, paddingVertical: 6,
    borderRadius: 20, marginRight: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1, borderColor: COLORS.border,
  },
  tabActive:   { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabTxt:      { fontSize: 13, fontWeight: '600', color: COLORS.textMid },
  tabTxtActive:{ color: COLORS.white },

  // Meta row
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10, paddingBottom: 4,
  },
  metaTxt:  { fontSize: 13, color: COLORS.textSoft, fontWeight: '500' },
  resetTxt: { fontSize: 13, fontWeight: '700', color: COLORS.accent },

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
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1, shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardImgWrap: { position: 'relative' },
  cardImage:   { width: '100%', height: 128 },

  popularBadge: {
    position: 'absolute', top: 8, left: 8,
    backgroundColor: COLORS.accent,
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3,
  },
  popularText: { fontSize: 10, fontWeight: '800', color: COLORS.white },

  spicyBadge: {
    position: 'absolute', top: 8, right: 36,
    backgroundColor: '#c0392b',
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3,
  },
  spicyText: { fontSize: 10, fontWeight: '800', color: COLORS.white },

  ratingBadge: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3,
  },
  ratingText: { fontSize: 11, fontWeight: '700', color: COLORS.text },

  proteinIndicator: {
    position: 'absolute', bottom: 8, right: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14, width: 28, height: 28,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: COLORS.white,
  },
  proteinIndicatorText: { fontSize: 13 },

  cardBody:  { padding: 10 },
  cardName:  { fontSize: 14, fontWeight: '800', color: COLORS.text, letterSpacing: -0.2, marginBottom: 2 },
  cardDesc:  { fontSize: 11, color: COLORS.textSoft, marginBottom: 5 },
  cardMeta:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  metaTime:  { fontSize: 11, color: COLORS.textSoft },
  tagChip:   { backgroundColor: COLORS.primaryFade, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  tagChipTxt:{ fontSize: 10, fontWeight: '700', color: COLORS.primary },
  tagChipText: { fontSize: 10, fontWeight: '700', color: COLORS.primary },

  cardPrice: { fontSize: 16, fontWeight: '800', color: COLORS.accent, marginBottom: 8 },

  qtyRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  qtyBtn:     {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  qtyBtnPlus: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  qtyBtnDim:  { opacity: 0.38 },
  qtyBtnText: { fontSize: 18, fontWeight: '700', color: COLORS.primary, lineHeight: 22 },
  qtyValue:   { width: 34, textAlign: 'center', fontSize: 15, fontWeight: '800', color: COLORS.text },

  proteinBtn: {
    backgroundColor: COLORS.accentLight,
    borderRadius: 10, paddingVertical: 7,
    alignItems: 'center', marginBottom: 7,
    borderWidth: 1, borderColor: '#f0cdb8',
  },
  proteinBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.accent },

  cartBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10, paddingVertical: 9,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28, shadowRadius: 7,
    elevation: 4,
  },
  cartBtnText: { fontSize: 13, fontWeight: '800', color: COLORS.white, letterSpacing: 0.2 },

  // Empty
  emptyWrap:  { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 70 },
  emptyEmoji: { fontSize: 58, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  emptySub:   { fontSize: 14, color: COLORS.textSoft, marginTop: 6 },
});
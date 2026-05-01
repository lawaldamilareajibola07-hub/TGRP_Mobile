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
  TextInput,
  Modal,
  Animated,
  Dimensions,
  Platform,
  ScrollView,
} from 'react-native';
import { useCart } from '../context/CartContext';
import arrowbackImage from '../assets/arrowbackImage.png';
import searchIcon     from '../assets/searchIcon.png';

// ─── Assets ───────────────────────────────────────────────────────────────────
const clothImages = {
  cloth1: require('../assets/cloth1.jpg'),
  cloth2: require('../assets/cloth2.jpg'),
  cloth3: require('../assets/cloth3.jpg'),
  cloth4: require('../assets/cloth4.jpg'),
  cloth5: require('../assets/cloth5.jpg'),
  cloth6: require('../assets/cloth6.jpg'),
  cloth7: require('../assets/cloth7.jpg'),
  cloth8: require('../assets/cloth8.jpg'),
};

// ─── Constants ────────────────────────────────────────────────────────────────
const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const COLORS = {
  primary:      '#3f2347',
  primaryLight: '#5c3569',
  primaryFade:  'rgba(63,35,71,0.09)',
  accent:       '#e8a045',
  accentLight:  '#fdf4e3',
  pink:         '#e84590',
  pinkLight:    'rgba(232,69,144,0.1)',
  bg:           '#fdf8fc',
  cardBg:       '#ffffff',
  surface:      '#f2eef6',
  text:         '#1a1025',
  textMid:      '#4a3d55',
  textSoft:     '#9589a0',
  border:       '#e8ddf2',
  success:      '#22c55e',
  danger:       '#ef4444',
  sale:         '#e53e3e',
  white:        '#ffffff',
  chat:         '#f59e0b',
};

// ─── Categories & filters ─────────────────────────────────────────────────────
const CATEGORIES = ['All', 'Men', 'Women', 'Unisex'];
const SORT_OPTIONS = ['Default', 'Price: Low', 'Price: High', 'Rating', 'Newest'];

// ─── Product Data ─────────────────────────────────────────────────────────────
const products = [
  {
    id: 'c1',
    name: "Men's T-Shirt",
    price: 5000,
    image: clothImages.cloth1,
    category: 'Men',
    rating: 4.4,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#1a1025', '#3f2347', '#ffffff'],
    sale: false,
    isNew: true,
    stock: 20,
    badge: 'New',
    material: '100% Cotton',
  },
  {
    id: 'c2',
    name: "Women's Blouse",
    price: 7000,
    image: clothImages.cloth2,
    category: 'Women',
    rating: 4.7,
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['#e84590', '#ffffff', '#f5c0d6'],
    sale: true,
    isNew: false,
    stock: 12,
    badge: 'Sale',
    material: 'Chiffon',
  },
  {
    id: 'c3',
    name: 'Jeans Pants',
    price: 12000,
    image: clothImages.cloth3,
    category: 'Unisex',
    rating: 4.6,
    sizes: ['28', '30', '32', '34', '36'],
    colors: ['#1e3a5f', '#2c5282', '#4a90d9'],
    sale: false,
    isNew: false,
    stock: 8,
    badge: null,
    material: 'Denim',
  },
  {
    id: 'c4',
    name: 'Summer Dress',
    price: 15000,
    image: clothImages.cloth4,
    category: 'Women',
    rating: 4.9,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['#f5c518', '#e84590', '#ffffff'],
    sale: false,
    isNew: true,
    stock: 5,
    badge: 'Top Pick',
    material: 'Linen',
  },
  {
    id: 'c5',
    name: 'Hoodie',
    price: 9000,
    image: clothImages.cloth5,
    category: 'Unisex',
    rating: 4.5,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['#2d3748', '#e53e3e', '#3f2347'],
    sale: true,
    isNew: false,
    stock: 15,
    badge: 'Sale',
    material: 'Fleece',
  },
  {
    id: 'c6',
    name: 'Sports Joggers',
    price: 8000,
    image: clothImages.cloth6,
    category: 'Unisex',
    rating: 4.3,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#1a1025', '#718096', '#e2e8f0'],
    sale: false,
    isNew: false,
    stock: 18,
    badge: null,
    material: 'Polyester',
  },
  {
    id: 'c7',
    name: 'Jacket',
    price: 18000,
    image: clothImages.cloth7,
    category: 'Men',
    rating: 4.8,
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['#1a1025', '#4a5568', '#8b4513'],
    sale: false,
    isNew: true,
    stock: 6,
    badge: 'Premium',
    material: 'Leather',
  },
  {
    id: 'c8',
    name: 'Shorts',
    price: 4000,
    image: clothImages.cloth8,
    category: 'Men',
    rating: 4.2,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#2d3748', '#e2e8f0', '#3f2347'],
    sale: true,
    isNew: false,
    stock: 25,
    badge: 'Sale',
    material: 'Cotton Blend',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => '₦' + n.toLocaleString();
const salePrice = (p) => Math.round(p * 0.8);

// ─── Animated entry hook ──────────────────────────────────────────────────────
const useEntryAnim = (delay = 0) => {
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(32)).current;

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

// ─── Toast ────────────────────────────────────────────────────────────────────
const Toast = ({ visible, message, type }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.spring(anim, { toValue: 1, useNativeDriver: true, tension: 75 }),
        Animated.delay(1800),
        Animated.timing(anim, { toValue: 0, duration: 280, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  const bg = type === 'cart' ? COLORS.primary : type === 'wish' ? COLORS.pink : COLORS.success;
  const icon = type === 'cart' ? '🛒' : type === 'wish' ? '❤️' : '✅';

  return (
    <Animated.View style={[
      toastSt.wrap,
      { backgroundColor: bg },
      {
        opacity: anim,
        transform: [{
          translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [80, 0] }),
        }],
      },
    ]}>
      <Text style={toastSt.icon}>{icon}</Text>
      <Text style={toastSt.text}>{message}</Text>
    </Animated.View>
  );
};

const toastSt = StyleSheet.create({
  wrap: {
    position: 'absolute', bottom: 100, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 22, paddingVertical: 13,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2, shadowRadius: 12,
    elevation: 14, zIndex: 999,
  },
  icon: { fontSize: 16, marginRight: 8 },
  text: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
});

// ─── Quick View Modal ─────────────────────────────────────────────────────────
const QuickViewModal = ({ visible, item, onClose, onAddToCart, wishlist, onToggleWishlist }) => {
  const slideAnim = useRef(new Animated.Value(700)).current;
  const bgAnim    = useRef(new Animated.Value(0)).current;
  const [selectedSize,  setSelectedSize]  = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [qty,           setQty]           = useState(1);

  useEffect(() => {
    if (visible && item) {
      setSelectedSize(item.sizes[0]);
      setSelectedColor(item.colors[0]);
      setQty(1);
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
        Animated.timing(bgAnim,    { toValue: 1, duration: 280, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 700, duration: 240, useNativeDriver: true }),
        Animated.timing(bgAnim,    { toValue: 0,   duration: 240, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  if (!item) return null;

  const finalPrice = item.sale ? salePrice(item.price) : item.price;
  const liked = wishlist.includes(item.id);

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <Animated.View style={[qvSt.overlay, { opacity: bgAnim }]}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <Animated.View style={[qvSt.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <View style={qvSt.handle} />

        {/* Image + close + wish */}
        <View style={qvSt.imgWrap}>
          <Image source={item.image} style={qvSt.image} resizeMode="cover" />
          <TouchableOpacity style={qvSt.closeBtn} onPress={onClose}>
            <Text style={qvSt.closeTxt}>✕</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={qvSt.wishBtn}
            onPress={() => onToggleWishlist(item.id)}
          >
            <Text style={qvSt.wishIcon}>{liked ? '❤️' : '🤍'}</Text>
          </TouchableOpacity>
          {item.badge && (
            <View style={[qvSt.badge, item.sale && qvSt.badgeSale]}>
              <Text style={qvSt.badgeTxt}>{item.badge}</Text>
            </View>
          )}
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
          <View style={qvSt.body}>
            {/* Name + rating */}
            <View style={qvSt.nameRow}>
              <Text style={qvSt.name}>{item.name}</Text>
              <View style={qvSt.ratingPill}>
                <Text style={qvSt.ratingTxt}>⭐ {item.rating}</Text>
              </View>
            </View>

            <Text style={qvSt.material}>Material: {item.material}</Text>

            {/* Price */}
            <View style={qvSt.priceRow}>
              <Text style={qvSt.price}>{fmt(finalPrice)}</Text>
              {item.sale && (
                <Text style={qvSt.oldPrice}>{fmt(item.price)}</Text>
              )}
              {item.sale && (
                <View style={qvSt.salePill}>
                  <Text style={qvSt.salePillTxt}>-20%</Text>
                </View>
              )}
            </View>

            {/* Colors */}
            <Text style={qvSt.sectionLabel}>Colour</Text>
            <View style={qvSt.colorsRow}>
              {item.colors.map(c => (
                <TouchableOpacity
                  key={c}
                  style={[
                    qvSt.colorDot,
                    { backgroundColor: c },
                    selectedColor === c && qvSt.colorDotActive,
                    c === '#ffffff' && { borderWidth: 1, borderColor: COLORS.border },
                  ]}
                  onPress={() => setSelectedColor(c)}
                />
              ))}
            </View>

            {/* Sizes */}
            <Text style={qvSt.sectionLabel}>Size</Text>
            <View style={qvSt.sizesRow}>
              {item.sizes.map(s => (
                <TouchableOpacity
                  key={s}
                  style={[qvSt.sizeBtn, selectedSize === s && qvSt.sizeBtnActive]}
                  onPress={() => setSelectedSize(s)}
                >
                  <Text style={[qvSt.sizeTxt, selectedSize === s && qvSt.sizeTxtActive]}>
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Qty */}
            <View style={qvSt.qtyRow}>
              <Text style={qvSt.sectionLabel}>Quantity</Text>
              <View style={qvSt.qtyControl}>
                <TouchableOpacity
                  style={[qvSt.qtyBtn, qty <= 1 && qvSt.qtyBtnDim]}
                  onPress={() => setQty(q => Math.max(1, q - 1))}
                >
                  <Text style={qvSt.qtyBtnTxt}>−</Text>
                </TouchableOpacity>
                <Text style={qvSt.qtyVal}>{qty}</Text>
                <TouchableOpacity
                  style={[qvSt.qtyBtn, qvSt.qtyBtnPlus]}
                  onPress={() => setQty(q => q + 1)}
                >
                  <Text style={[qvSt.qtyBtnTxt, { color: COLORS.white }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Stock */}
            {item.stock <= 8 && (
              <Text style={qvSt.stockWarn}>⚠️ Only {item.stock} left in stock!</Text>
            )}
          </View>
        </ScrollView>

        {/* Total + Add */}
        <View style={qvSt.footer}>
          <View>
            <Text style={qvSt.footerLabel}>Total</Text>
            <Text style={qvSt.footerTotal}>{fmt(finalPrice * qty)}</Text>
          </View>
          <TouchableOpacity
            style={qvSt.addBtn}
            onPress={() => onAddToCart(item, qty, selectedSize, selectedColor)}
          >
            <Text style={qvSt.addBtnTxt}>Add to Cart  🛒</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
};

const qvSt = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,5,20,0.6)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingBottom: Platform.OS === 'ios' ? 42 : 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.14, shadowRadius: 20,
    elevation: 20,
  },
  handle: {
    width: 46, height: 5, borderRadius: 3,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginTop: 12, marginBottom: 0,
  },
  imgWrap: { position: 'relative', height: 220 },
  image:   { width: '100%', height: '100%' },
  closeBtn: {
    position: 'absolute', top: 14, right: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 18, width: 34, height: 34,
    alignItems: 'center', justifyContent: 'center',
  },
  closeTxt: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  wishBtn: {
    position: 'absolute', top: 14, left: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 18, width: 34, height: 34,
    alignItems: 'center', justifyContent: 'center',
  },
  wishIcon: { fontSize: 18 },
  badge: {
    position: 'absolute', bottom: 12, left: 14,
    backgroundColor: COLORS.primary,
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4,
  },
  badgeSale: { backgroundColor: COLORS.sale },
  badgeTxt:  { fontSize: 11, fontWeight: '800', color: COLORS.white },

  body:     { paddingHorizontal: 20, paddingTop: 16 },
  nameRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  name:     { fontSize: 20, fontWeight: '800', color: COLORS.text, flex: 1, letterSpacing: -0.3 },
  ratingPill: {
    backgroundColor: COLORS.surface, borderRadius: 12,
    paddingHorizontal: 8, paddingVertical: 4,
    marginLeft: 8, borderWidth: 1, borderColor: COLORS.border,
  },
  ratingTxt: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  material:  { fontSize: 13, color: COLORS.textSoft, marginBottom: 10 },

  priceRow:  { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  price:     { fontSize: 22, fontWeight: '800', color: COLORS.primary, marginRight: 8 },
  oldPrice:  { fontSize: 14, color: COLORS.textSoft, textDecorationLine: 'line-through', marginRight: 8 },
  salePill:  { backgroundColor: COLORS.sale, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 },
  salePillTxt: { fontSize: 11, fontWeight: '800', color: COLORS.white },

  sectionLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textMid, marginBottom: 8 },

  colorsRow:   { flexDirection: 'row', marginBottom: 14 },
  colorDot: {
    width: 28, height: 28, borderRadius: 14, marginRight: 10,
    borderWidth: 2.5, borderColor: 'transparent',
  },
  colorDotActive: { borderColor: COLORS.primary },

  sizesRow:    { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
  sizeBtn: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 10, marginRight: 8, marginBottom: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  sizeBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  sizeTxt:       { fontSize: 13, fontWeight: '600', color: COLORS.textMid },
  sizeTxtActive: { color: COLORS.white },

  qtyRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  qtyControl:{ flexDirection: 'row', alignItems: 'center' },
  qtyBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  qtyBtnPlus: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  qtyBtnDim:  { opacity: 0.35 },
  qtyBtnTxt:  { fontSize: 20, fontWeight: '700', color: COLORS.primary, lineHeight: 24 },
  qtyVal:     { width: 38, textAlign: 'center', fontSize: 16, fontWeight: '800', color: COLORS.text },

  stockWarn: { fontSize: 12, color: COLORS.sale, fontWeight: '600', marginBottom: 8 },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerLabel: { fontSize: 12, color: COLORS.textSoft },
  footerTotal: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24, paddingVertical: 14,
    borderRadius: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10,
    elevation: 6,
  },
  addBtnTxt: { fontSize: 14, fontWeight: '800', color: COLORS.white, letterSpacing: 0.2 },
});

// ─── Sort Sheet ───────────────────────────────────────────────────────────────
const SortSheet = ({ visible, current, onSelect, onClose }) => {
  const slideAnim = useRef(new Animated.Value(300)).current;
  const bgAnim    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      visible
        ? Animated.spring(slideAnim, { toValue: 0, tension: 65, friction: 10, useNativeDriver: true })
        : Animated.timing(slideAnim, { toValue: 300, duration: 230, useNativeDriver: true }),
      visible
        ? Animated.timing(bgAnim, { toValue: 1, duration: 260, useNativeDriver: true })
        : Animated.timing(bgAnim, { toValue: 0, duration: 230, useNativeDriver: true }),
    ]).start();
  }, [visible]);

  if (!visible) return null;

  return (
    <>
      <Animated.View style={[sortSt.overlay, { opacity: bgAnim }]}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View style={[sortSt.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <View style={sortSt.handle} />
        <Text style={sortSt.title}>Sort By</Text>
        {SORT_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt}
            style={sortSt.option}
            onPress={() => { onSelect(opt); onClose(); }}
          >
            <Text style={[sortSt.optTxt, current === opt && sortSt.optTxtActive]}>{opt}</Text>
            {current === opt && <Text style={sortSt.check}>✓</Text>}
          </TouchableOpacity>
        ))}
      </Animated.View>
    </>
  );
};

const sortSt = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,5,20,0.52)',
    zIndex: 50,
  },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 26, borderTopRightRadius: 26,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 26,
    zIndex: 51, elevation: 18,
  },
  handle: {
    width: 44, height: 5, borderRadius: 3,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginTop: 12, marginBottom: 18,
  },
  title:       { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 14 },
  option: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  optTxt:      { fontSize: 15, color: COLORS.textMid, fontWeight: '500' },
  optTxtActive:{ color: COLORS.primary, fontWeight: '700' },
  check:       { fontSize: 16, color: COLORS.primary, fontWeight: '800' },
});

// ─── Product Card ─────────────────────────────────────────────────────────────
const ProductCard = ({ item, index, onQuickView, wishlist, onToggleWishlist }) => {
  const entryAnim  = useEntryAnim(index * 70);
  const pressAnim  = useRef(new Animated.Value(1)).current;
  const heartAnim  = useRef(new Animated.Value(1)).current;

  const liked = wishlist.includes(item.id);

  const onPressIn  = () => Animated.spring(pressAnim, { toValue: 0.95, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(pressAnim, { toValue: 1,    useNativeDriver: true }).start();

  const handleWishlist = () => {
    Animated.sequence([
      Animated.spring(heartAnim, { toValue: 1.45, useNativeDriver: true, tension: 200 }),
      Animated.spring(heartAnim, { toValue: 1,    useNativeDriver: true, tension: 200 }),
    ]).start();
    onToggleWishlist(item.id);
  };

  const finalPrice = item.sale ? salePrice(item.price) : item.price;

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
        onPress={() => onQuickView(item)}
      >
        {/* ── Image ── */}
        <View style={styles.cardImgWrap}>
          <Image source={item.image} style={styles.cardImage} resizeMode="cover" />

          {/* Badge */}
          {item.badge && (
            <View style={[styles.badge, item.sale && styles.badgeSale, item.isNew && !item.sale && styles.badgeNew]}>
              <Text style={styles.badgeTxt}>{item.badge}</Text>
            </View>
          )}

          {/* Low stock */}
          {item.stock <= 6 && (
            <View style={styles.lowStockTag}>
              <Text style={styles.lowStockTxt}>Low stock</Text>
            </View>
          )}

          {/* Wishlist */}
          <TouchableOpacity style={styles.wishBtn} onPress={handleWishlist}>
            <Animated.Text style={{ fontSize: 16, transform: [{ scale: heartAnim }] }}>
              {liked ? '❤️' : '🤍'}
            </Animated.Text>
          </TouchableOpacity>

          {/* Quick view hint */}
          <View style={styles.quickHint}>
            <Text style={styles.quickHintTxt}>👁 Quick view</Text>
          </View>
        </View>

        {/* ── Body ── */}
        <View style={styles.cardBody}>
          <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Text style={styles.ratingStar}>⭐</Text>
            <Text style={styles.ratingVal}>{item.rating}</Text>
            <Text style={styles.ratingCat}> · {item.category}</Text>
          </View>

          {/* Price */}
          {item.sale ? (
            <View style={styles.priceRow}>
              <Text style={styles.priceSale}>{fmt(finalPrice)}</Text>
              <Text style={styles.priceOld}>{fmt(item.price)}</Text>
            </View>
          ) : (
            <Text style={styles.price}>{fmt(item.price)}</Text>
          )}

          {/* Color dots preview */}
          <View style={styles.colorDots}>
            {item.colors.slice(0, 3).map(c => (
              <View
                key={c}
                style={[
                  styles.colorDot,
                  { backgroundColor: c },
                  c === '#ffffff' && { borderWidth: 1, borderColor: COLORS.border },
                ]}
              />
            ))}
          </View>

          {/* Size preview */}
          <Text style={styles.sizeHint}>
            Sizes: {item.sizes.join(' · ')}
          </Text>

          {/* Add to cart shortcut */}
          <TouchableOpacity
            style={styles.cartBtn}
            onPress={() => onQuickView(item)}
          >
            <Text style={styles.cartBtnTxt}>🛒  Select & Add</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ClothierScreen({ navigation }) {
  const { addToCart, cartItems } = useCart();

  const [search,         setSearch]         = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy,         setSortBy]         = useState('Default');
  const [wishlist,       setWishlist]       = useState([]);
  const [quickViewItem,  setQuickViewItem]  = useState(null);
  const [modalVisible,   setModalVisible]   = useState(false);
  const [showSort,       setShowSort]       = useState(false);
  const [toastVisible,   setToastVisible]   = useState(false);
  const [toastMsg,       setToastMsg]       = useState('');
  const [toastType,      setToastType]      = useState('cart');

  const headerAnim = useRef(new Animated.Value(0)).current;
  const bannerAnim = useRef(new Animated.Value(0)).current;
  const chatAnim   = useRef(new Animated.Value(1)).current;
  const searchAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.timing(headerAnim, { toValue: 1, duration: 480, useNativeDriver: true }),
      Animated.timing(bannerAnim, { toValue: 1, duration: 480, useNativeDriver: true }),
    ]).start();

    // Pulse chat button
    Animated.loop(
      Animated.sequence([
        Animated.spring(chatAnim, { toValue: 1.05, useNativeDriver: true, tension: 120 }),
        Animated.spring(chatAnim, { toValue: 1,    useNativeDriver: true, tension: 120 }),
        Animated.delay(3500),
      ])
    ).start();
  }, []);

  // ── Cart count ────────────────────────────────────────────────────────────────
  const cartCount = useMemo(() =>
    (cartItems || []).reduce((s, i) => s + (i.quantity || 1), 0),
  [cartItems]);

  // ── Filtered + sorted ─────────────────────────────────────────────────────────
  const displayProducts = useMemo(() => {
    let list = products.filter(p => {
      const matchCat    = activeCategory === 'All' || p.category === activeCategory;
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
    if (sortBy === 'Price: Low')  list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'Price: High') list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'Rating')      list = [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === 'Newest')      list = list.filter(p => p.isNew).concat(list.filter(p => !p.isNew));
    return list;
  }, [search, activeCategory, sortBy]);

  // ── Toast ─────────────────────────────────────────────────────────────────────
  const showToast = (msg, type = 'cart') => {
    setToastMsg(msg);
    setToastType(type);
    setToastVisible(false);
    setTimeout(() => setToastVisible(true), 40);
  };

  // ── Handlers ──────────────────────────────────────────────────────────────────
  const handleQuickView = useCallback((item) => {
    setQuickViewItem(item);
    setModalVisible(true);
  }, []);

  const handleAddToCart = useCallback((item, qty, size, color) => {
    const finalPrice = item.sale ? salePrice(item.price) : item.price;
    addToCart({
      id:       `${item.id}_${size}_${Date.now()}`,
      name:     `${item.name} (${size})`,
      price:    finalPrice * qty,
      quantity: 1,
      image:    item.image,
    });
    setModalVisible(false);
    showToast(`${item.name} added!`, 'cart');
  }, []);

  const toggleWishlist = useCallback((id) => {
    setWishlist(prev => {
      const added = !prev.includes(id);
      const item  = products.find(p => p.id === id);
      showToast(
        added ? `${item?.name} wishlisted` : `Removed from wishlist`,
        'wish'
      );
      return added ? [...prev, id] : prev.filter(x => x !== id);
    });
  }, []);

  const searchBorder = searchAnim.interpolate({
    inputRange: [0, 1], outputRange: [COLORS.border, COLORS.pink],
  });

  const renderProduct = ({ item, index }) => (
    <ProductCard
      item={item}
      index={index}
      onQuickView={handleQuickView}
      wishlist={wishlist}
      onToggleWishlist={toggleWishlist}
    />
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* ── Header ── */}
      <Animated.View style={[
        styles.header,
        {
          opacity: headerAnim,
          transform: [{
            translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-22, 0] }),
          }],
        },
      ]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Image source={arrowbackImage} style={styles.backArrow} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Clothier</Text>
          <Text style={styles.headerSub}>Fashion for everyone 👗</Text>
        </View>

        <View style={styles.headerRight}>
          {/* Wishlist icon */}
          <TouchableOpacity style={styles.headerIconBtn}>
            <Text style={styles.headerIconEmoji}>🤍</Text>
            {wishlist.length > 0 && (
              <View style={[styles.iconBadge, { backgroundColor: COLORS.pink }]}>
                <Text style={styles.iconBadgeTxt}>{wishlist.length}</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Cart icon */}
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => navigation.navigate('Cart')}
          >
            <Text style={styles.headerIconEmoji}>🛒</Text>
            {cartCount > 0 && (
              <View style={styles.iconBadge}>
                <Text style={styles.iconBadgeTxt}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Sort */}
          <TouchableOpacity style={styles.sortBtn} onPress={() => setShowSort(true)}>
            <Text style={styles.sortBtnTxt}>⇅</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* ── Promo banner ── */}
      <Animated.View style={[
        styles.promoBanner,
        {
          opacity: bannerAnim,
          transform: [{
            translateY: bannerAnim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }),
          }],
        },
      ]}>
        <Text style={styles.promoEmoji}>👗</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.promoTitle}>New Arrivals This Week</Text>
          <Text style={styles.promoSub}>Sale items up to 20% off</Text>
        </View>
        <View style={styles.promoBadge}>
          <Text style={styles.promoBadgeTxt}>Shop Sale →</Text>
        </View>
      </Animated.View>

      {/* ── Search ── */}
      <View style={styles.searchWrap}>
        <Animated.View style={[styles.searchBox, { borderColor: searchBorder }]}>
          <Image source={searchIcon} style={styles.searchIconImg} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search clothes…"
            placeholderTextColor={COLORS.textSoft}
            value={search}
            onChangeText={setSearch}
            onFocus={() => Animated.spring(searchAnim, { toValue: 1, useNativeDriver: false }).start()}
            onBlur={() =>  Animated.spring(searchAnim, { toValue: 0, useNativeDriver: false }).start()}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} style={styles.clearBtn}>
              <Text style={styles.clearBtnTxt}>✕</Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      </View>

      {/* ── Category tabs ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsContent}
      >
        {CATEGORIES.map(cat => {
          const active = cat === activeCategory;
          return (
            <TouchableOpacity
              key={cat}
              style={[styles.tab, active && styles.tabActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[styles.tabTxt, active && styles.tabTxtActive]}>{cat}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── Meta row ── */}
      <View style={styles.metaRow}>
        <Text style={styles.metaTxt}>
          {displayProducts.length} {displayProducts.length === 1 ? 'item' : 'items'}
          {sortBy !== 'Default' ? ` · ${sortBy}` : ''}
        </Text>
        {(search || activeCategory !== 'All' || sortBy !== 'Default') && (
          <TouchableOpacity onPress={() => {
            setSearch(''); setActiveCategory('All'); setSortBy('Default');
          }}>
            <Text style={styles.resetTxt}>Reset</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ── Grid or empty ── */}
      {displayProducts.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyEmoji}>👗</Text>
          <Text style={styles.emptyTitle}>No items found</Text>
          <Text style={styles.emptySub}>Try a different search or category</Text>
        </View>
      ) : (
        <FlatList
          data={displayProducts}
          renderItem={renderProduct}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* ── Chat button ── */}
      <Animated.View style={[styles.chatWrap, { transform: [{ scale: chatAnim }] }]}>
        <TouchableOpacity
          style={styles.chatBtn}
          onPress={() => navigation.navigate('ClothierChatScreen')}
        >
          <Text style={styles.chatBtnTxt}>💬  Chat with Stylist</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* ── Quick View Modal ── */}
      <QuickViewModal
        visible={modalVisible}
        item={quickViewItem}
        onClose={() => setModalVisible(false)}
        onAddToCart={handleAddToCart}
        wishlist={wishlist}
        onToggleWishlist={toggleWishlist}
      />

      {/* ── Sort Sheet ── */}
      <SortSheet
        visible={showSort}
        current={sortBy}
        onSelect={setSortBy}
        onClose={() => setShowSort(false)}
      />

      {/* ── Toast ── */}
      <Toast visible={toastVisible} message={toastMsg} type={toastType} />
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
  backArrow:    { width: 20, height: 20, tintColor: COLORS.primary, resizeMode: 'contain' },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  headerTitle:  { fontSize: 18, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3 },
  headerSub:    { fontSize: 11, color: COLORS.textSoft, marginTop: 1 },
  headerRight:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerIconBtn: {
    width: 36, height: 36,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  headerIconEmoji: { fontSize: 16 },
  iconBadge: {
    position: 'absolute', top: -3, right: -3,
    backgroundColor: COLORS.danger,
    borderRadius: 9, minWidth: 16, height: 16,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5, borderColor: COLORS.white,
  },
  iconBadgeTxt: { fontSize: 9, fontWeight: '800', color: COLORS.white },
  sortBtn: {
    width: 36, height: 36,
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  sortBtnTxt: { fontSize: 17, color: COLORS.white, fontWeight: '700' },

  // Promo banner
  promoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 14,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingHorizontal: 16, paddingVertical: 13,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3, shadowRadius: 10,
    elevation: 7,
  },
  promoEmoji:   { fontSize: 28, marginRight: 12 },
  promoTitle:   { fontSize: 14, fontWeight: '800', color: COLORS.white },
  promoSub:     { fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  promoBadge: {
    backgroundColor: COLORS.pink,
    borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 7,
    marginLeft: 8,
  },
  promoBadgeTxt: { fontSize: 11, fontWeight: '700', color: COLORS.white },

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
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8,
    elevation: 2,
  },
  searchIconImg: { width: 18, height: 18, tintColor: COLORS.textSoft, marginRight: 8 },
  searchInput:   { flex: 1, fontSize: 15, color: COLORS.text, paddingVertical: 0 },
  clearBtn:      { paddingHorizontal: 6 },
  clearBtnTxt:   { fontSize: 13, color: COLORS.textSoft, fontWeight: '700' },

  // Tabs
  tabsScroll:   { maxHeight: 52 },
  tabsContent:  { paddingHorizontal: 14, paddingBottom: 10, paddingTop: 8 },
  tab: {
    paddingHorizontal: 18, paddingVertical: 7,
    borderRadius: 22, marginRight: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  tabActive:    { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabTxt:       { fontSize: 13, fontWeight: '600', color: COLORS.textMid },
  tabTxtActive: { color: COLORS.white },

  // Meta
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8, paddingBottom: 2,
  },
  metaTxt:  { fontSize: 13, color: COLORS.textSoft, fontWeight: '500' },
  resetTxt: { fontSize: 13, fontWeight: '700', color: COLORS.pink },

  // List
  list: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 120 },
  row:  { justifyContent: 'space-between' },

  // Card
  card: {
    backgroundColor: COLORS.cardBg,
    width: CARD_WIDTH,
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardImgWrap: { position: 'relative' },
  cardImage:   { width: '100%', height: 160 },

  badge: {
    position: 'absolute', top: 8, left: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3,
  },
  badgeSale: { backgroundColor: COLORS.sale },
  badgeNew:  { backgroundColor: COLORS.success },
  badgeTxt:  { fontSize: 9, fontWeight: '800', color: COLORS.white, letterSpacing: 0.3 },

  lowStockTag: {
    position: 'absolute', bottom: 8, left: 8,
    backgroundColor: 'rgba(229,62,62,0.88)',
    borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3,
  },
  lowStockTxt: { fontSize: 9, fontWeight: '700', color: COLORS.white },

  wishBtn: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 16, width: 30, height: 30,
    alignItems: 'center', justifyContent: 'center',
  },

  quickHint: {
    position: 'absolute', bottom: 8, right: 8,
    backgroundColor: 'rgba(63,35,71,0.75)',
    borderRadius: 10, paddingHorizontal: 7, paddingVertical: 3,
  },
  quickHintTxt: { fontSize: 9, fontWeight: '600', color: COLORS.white },

  cardBody:   { padding: 10 },
  cardName:   { fontSize: 13, fontWeight: '800', color: COLORS.text, marginBottom: 3, letterSpacing: -0.2 },

  ratingRow:  { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  ratingStar: { fontSize: 10 },
  ratingVal:  { fontSize: 11, fontWeight: '600', color: COLORS.textSoft, marginLeft: 2 },
  ratingCat:  { fontSize: 11, color: COLORS.textSoft },

  priceRow:  { flexDirection: 'row', alignItems: 'baseline', marginBottom: 6 },
  price:     { fontSize: 14, fontWeight: '800', color: COLORS.primary, marginBottom: 6 },
  priceSale: { fontSize: 14, fontWeight: '800', color: COLORS.sale, marginRight: 5 },
  priceOld:  { fontSize: 11, color: COLORS.textSoft, textDecorationLine: 'line-through' },

  colorDots: { flexDirection: 'row', marginBottom: 5 },
  colorDot: {
    width: 14, height: 14, borderRadius: 7, marginRight: 5,
  },

  sizeHint: { fontSize: 10, color: COLORS.textSoft, marginBottom: 8 },

  cartBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10, paddingVertical: 8,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25, shadowRadius: 7,
    elevation: 4,
  },
  cartBtnTxt: { fontSize: 11, fontWeight: '800', color: COLORS.white, letterSpacing: 0.2 },

  // Chat button
  chatWrap: {
    position: 'absolute',
    bottom: 22, left: 16, right: 16,
  },
  chatBtn: {
    backgroundColor: COLORS.chat,
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: COLORS.chat,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12,
    elevation: 10,
  },
  chatBtnTxt: { color: COLORS.white, fontWeight: '800', fontSize: 16, letterSpacing: 0.3 },

  // Empty
  emptyWrap:  { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  emptySub:   { fontSize: 14, color: COLORS.textSoft, marginTop: 6 },
});
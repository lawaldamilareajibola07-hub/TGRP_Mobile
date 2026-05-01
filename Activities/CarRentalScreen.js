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
import arrowbackImage from '../assets/arrowbackImage.png';
import searchIcon     from '../assets/searchIcon.png';

// ─── Assets ───────────────────────────────────────────────────────────────────
const carImages = {
  car1: require('../assets/car1.jpg'),
  car2: require('../assets/car2.png'),
  car3: require('../assets/car3.jpg'),
  car4: require('../assets/car4.jpg'),
  car5: require('../assets/car5.jpg'),
  car6: require('../assets/car6.jpg'),
  car7: require('../assets/car7.jpg'),
  car8: require('../assets/car8.jpg'),
  car9: require('../assets/car9.jpg'),
};

// ─── Constants ────────────────────────────────────────────────────────────────
const { width } = Dimensions.get('window');

const COLORS = {
  primary:      '#3f2347',
  primaryLight: '#5c3569',
  primaryFade:  'rgba(63,35,71,0.09)',
  accent:       '#e8a045',
  accentLight:  '#fdf4e3',
  bg:           '#f7f5fa',
  cardBg:       '#ffffff',
  surface:      '#f0ebf5',
  text:         '#1a1025',
  textMid:      '#4a3d55',
  textSoft:     '#9589a0',
  border:       '#e5ddf0',
  success:      '#22c55e',
  danger:       '#ef4444',
  white:        '#ffffff',
  gold:         '#f59e0b',
  chat:         '#dd991b',
};

// ─── Categories ───────────────────────────────────────────────────────────────
const CATEGORIES = ['All', 'Sedan', 'SUV', 'Luxury'];

// ─── Sort options ─────────────────────────────────────────────────────────────
const SORT_OPTIONS = ['Default', 'Price: Low', 'Price: High', 'Rating'];

// ─── Car Data ─────────────────────────────────────────────────────────────────
const cars = [
  {
    id: '1',
    name: 'Toyota Camry',
    brand: 'Toyota',
    price: 25000,
    image: carImages.car1,
    category: 'Sedan',
    rating: 4.7,
    seats: 5,
    transmission: 'Automatic',
    fuel: 'Petrol',
    available: true,
    popular: false,
    features: ['A/C', 'Bluetooth', 'Reverse Camera'],
  },
  {
    id: '2',
    name: 'Honda Accord',
    brand: 'Honda',
    price: 22000,
    image: carImages.car2,
    category: 'Sedan',
    rating: 4.5,
    seats: 5,
    transmission: 'Automatic',
    fuel: 'Petrol',
    available: true,
    popular: false,
    features: ['A/C', 'Bluetooth', 'USB Port'],
  },
  {
    id: '3',
    name: 'Lexus RX 350',
    brand: 'Lexus',
    price: 45000,
    image: carImages.car3,
    category: 'SUV',
    rating: 4.9,
    seats: 7,
    transmission: 'Automatic',
    fuel: 'Petrol',
    available: true,
    popular: true,
    features: ['A/C', 'Sunroof', 'Leather Seats', '4WD'],
  },
  {
    id: '4',
    name: 'Mercedes C300',
    brand: 'Mercedes',
    price: 55000,
    image: carImages.car4,
    category: 'Luxury',
    rating: 4.9,
    seats: 5,
    transmission: 'Automatic',
    fuel: 'Petrol',
    available: true,
    popular: true,
    features: ['A/C', 'Sunroof', 'Heated Seats', 'Premium Sound'],
  },
  {
    id: '5',
    name: 'BMW X5',
    brand: 'BMW',
    price: 60000,
    image: carImages.car5,
    category: 'Luxury',
    rating: 4.8,
    seats: 7,
    transmission: 'Automatic',
    fuel: 'Petrol',
    available: false,
    popular: true,
    features: ['A/C', 'Panoramic Roof', 'Sport Mode', 'AWD'],
  },
  {
    id: '6',
    name: 'Audi A4',
    brand: 'Audi',
    price: 50000,
    image: carImages.car6,
    category: 'Luxury',
    rating: 4.7,
    seats: 5,
    transmission: 'Automatic',
    fuel: 'Petrol',
    available: true,
    popular: false,
    features: ['A/C', 'Bluetooth', 'Digital Dashboard'],
  },
  {
    id: '7',
    name: 'Kia Sportage',
    brand: 'Kia',
    price: 20000,
    image: carImages.car7,
    category: 'SUV',
    rating: 4.4,
    seats: 5,
    transmission: 'Manual',
    fuel: 'Petrol',
    available: true,
    popular: false,
    features: ['A/C', 'Bluetooth', 'USB Port'],
  },
  {
    id: '8',
    name: 'Hyundai Elantra',
    brand: 'Hyundai',
    price: 18000,
    image: carImages.car8,
    category: 'Sedan',
    rating: 4.3,
    seats: 5,
    transmission: 'Manual',
    fuel: 'Petrol',
    available: true,
    popular: false,
    features: ['A/C', 'Bluetooth'],
  },
  {
    id: '9',
    name: 'Ford Explorer',
    brand: 'Ford',
    price: 35000,
    image: carImages.car9,
    category: 'SUV',
    rating: 4.6,
    seats: 7,
    transmission: 'Automatic',
    fuel: 'Petrol',
    available: true,
    popular: false,
    features: ['A/C', 'Bluetooth', '4WD', 'Roof Rack'],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => '₦' + n.toLocaleString();

// ─── Animated entry hook ──────────────────────────────────────────────────────
const useEntryAnim = (delay = 0) => {
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1, duration: 450, delay, useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0, delay, tension: 60, friction: 9, useNativeDriver: true,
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

  const bg = type === 'success' ? COLORS.success : COLORS.primary;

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
      <Text style={toastSt.icon}>{type === 'success' ? '✅' : '❤️'}</Text>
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

// ─── Booking Modal ────────────────────────────────────────────────────────────
const BookingModal = ({ visible, car, onClose, onConfirm }) => {
  const slideAnim = useRef(new Animated.Value(600)).current;
  const bgAnim    = useRef(new Animated.Value(0)).current;
  const [days, setDays] = useState(1);

  useEffect(() => {
    if (visible) {
      setDays(1);
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, tension: 62, friction: 10, useNativeDriver: true }),
        Animated.timing(bgAnim,    { toValue: 1, duration: 280, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 600, duration: 240, useNativeDriver: true }),
        Animated.timing(bgAnim,    { toValue: 0,   duration: 240, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  if (!car) return null;

  const total = car.price * days;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <Animated.View style={[bookSt.overlay, { opacity: bgAnim }]}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <Animated.View style={[bookSt.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <View style={bookSt.handle} />

        {/* Header */}
        <View style={bookSt.header}>
          <View style={{ flex: 1 }}>
            <Text style={bookSt.title}>Book {car.name}</Text>
            <Text style={bookSt.subtitle}>{fmt(car.price)} / day</Text>
          </View>
          <TouchableOpacity style={bookSt.closeBtn} onPress={onClose}>
            <Text style={bookSt.closeTxt}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Car thumbnail */}
        <Image source={car.image} style={bookSt.thumb} resizeMode="cover" />

        {/* Days selector */}
        <View style={bookSt.daysRow}>
          <Text style={bookSt.daysLabel}>Number of days</Text>
          <View style={bookSt.daysControl}>
            <TouchableOpacity
              style={[bookSt.dayBtn, days <= 1 && bookSt.dayBtnDim]}
              onPress={() => setDays(d => Math.max(1, d - 1))}
            >
              <Text style={bookSt.dayBtnTxt}>−</Text>
            </TouchableOpacity>
            <Text style={bookSt.dayVal}>{days}</Text>
            <TouchableOpacity
              style={[bookSt.dayBtn, bookSt.dayBtnPlus]}
              onPress={() => setDays(d => d + 1)}
            >
              <Text style={[bookSt.dayBtnTxt, { color: COLORS.white }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Summary */}
        <View style={bookSt.summary}>
          <View style={bookSt.summaryRow}>
            <Text style={bookSt.summaryLabel}>Daily rate</Text>
            <Text style={bookSt.summaryVal}>{fmt(car.price)}</Text>
          </View>
          <View style={bookSt.summaryRow}>
            <Text style={bookSt.summaryLabel}>Duration</Text>
            <Text style={bookSt.summaryVal}>{days} day{days > 1 ? 's' : ''}</Text>
          </View>
          <View style={[bookSt.summaryRow, bookSt.summaryTotal]}>
            <Text style={bookSt.totalLabel}>Total</Text>
            <Text style={bookSt.totalVal}>{fmt(total)}</Text>
          </View>
        </View>

        {/* Buttons */}
        <View style={bookSt.btnRow}>
          <TouchableOpacity style={bookSt.cancelBtn} onPress={onClose}>
            <Text style={bookSt.cancelTxt}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={bookSt.confirmBtn} onPress={() => onConfirm(car, days, total)}>
            <Text style={bookSt.confirmTxt}>Confirm Booking  🚗</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
};

const bookSt = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,5,20,0.6)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 42 : 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.14, shadowRadius: 20,
    elevation: 20,
  },
  handle: {
    width: 46, height: 5, borderRadius: 3,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginTop: 12, marginBottom: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  title:    { fontSize: 20, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3 },
  subtitle: { fontSize: 13, color: COLORS.textSoft, marginTop: 3 },
  closeBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
    marginLeft: 12,
  },
  closeTxt: { fontSize: 14, color: COLORS.textMid, fontWeight: '700' },
  thumb: {
    width: '100%', height: 150,
    borderRadius: 16, marginBottom: 18,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  daysLabel:   { fontSize: 15, fontWeight: '700', color: COLORS.text },
  daysControl: { flexDirection: 'row', alignItems: 'center' },
  dayBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  dayBtnPlus: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dayBtnDim:  { opacity: 0.35 },
  dayBtnTxt:  { fontSize: 20, fontWeight: '700', color: COLORS.primary, lineHeight: 24 },
  dayVal:     { width: 40, textAlign: 'center', fontSize: 17, fontWeight: '800', color: COLORS.text },

  summary: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryTotal: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    marginTop: 4,
    marginBottom: 0,
  },
  summaryLabel: { fontSize: 14, color: COLORS.textSoft },
  summaryVal:   { fontSize: 14, fontWeight: '600', color: COLORS.text },
  totalLabel:   { fontSize: 16, fontWeight: '800', color: COLORS.text },
  totalVal:     { fontSize: 18, fontWeight: '800', color: COLORS.primary },

  btnRow: { flexDirection: 'row', gap: 12 },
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
  confirmTxt: { fontSize: 14, fontWeight: '800', color: COLORS.white, letterSpacing: 0.2 },
});

// ─── Spec Chip ────────────────────────────────────────────────────────────────
const SpecChip = ({ icon, label }) => (
  <View style={specSt.chip}>
    <Text style={specSt.icon}>{icon}</Text>
    <Text style={specSt.label}>{label}</Text>
  </View>
);

const specSt = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  icon:  { fontSize: 12, marginRight: 4 },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.textMid },
});

// ─── Car Card ─────────────────────────────────────────────────────────────────
const CarCard = ({ item, index, onRent, onEnquiry, wishlist, onToggleWishlist }) => {
  const entryAnim  = useEntryAnim(index * 90);
  const pressAnim  = useRef(new Animated.Value(1)).current;
  const rentAnim   = useRef(new Animated.Value(1)).current;
  const heartAnim  = useRef(new Animated.Value(1)).current;

  const liked = wishlist.includes(item.id);

  const onPressIn  = () => Animated.spring(pressAnim, { toValue: 0.97, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(pressAnim, { toValue: 1,    useNativeDriver: true }).start();

  const handleRent = () => {
    Animated.sequence([
      Animated.spring(rentAnim, { toValue: 0.9, useNativeDriver: true }),
      Animated.spring(rentAnim, { toValue: 1,   useNativeDriver: true }),
    ]).start();
    onRent(item);
  };

  const handleWishlist = () => {
    Animated.sequence([
      Animated.spring(heartAnim, { toValue: 1.4, useNativeDriver: true, tension: 200 }),
      Animated.spring(heartAnim, { toValue: 1,   useNativeDriver: true, tension: 200 }),
    ]).start();
    onToggleWishlist(item.id);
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
        <View style={styles.imgWrap}>
          <Image source={item.image} style={styles.carImage} resizeMode="cover" />

          {/* Availability ribbon */}
          <View style={[styles.availBadge, !item.available && styles.availBadgeUnavail]}>
            <Text style={styles.availBadgeTxt}>
              {item.available ? '✓ Available' : '✗ Unavailable'}
            </Text>
          </View>

          {/* Popular badge */}
          {item.popular && (
            <View style={styles.popularBadge}>
              <Text style={styles.popularTxt}>🔥 Popular</Text>
            </View>
          )}

          {/* Wishlist */}
          <TouchableOpacity style={styles.wishBtn} onPress={handleWishlist}>
            <Animated.Text style={[
              styles.wishIcon,
              { transform: [{ scale: heartAnim }] },
            ]}>
              {liked ? '❤️' : '🤍'}
            </Animated.Text>
          </TouchableOpacity>
        </View>

        {/* ── Body ── */}
        <View style={styles.cardBody}>
          {/* Name + rating */}
          <View style={styles.nameRow}>
            <Text style={styles.carName} numberOfLines={1}>{item.name}</Text>
            <View style={styles.ratingPill}>
              <Text style={styles.ratingTxt}>⭐ {item.rating}</Text>
            </View>
          </View>

          <Text style={styles.brandTxt}>{item.brand} · {item.category}</Text>

          {/* Specs */}
          <View style={styles.specsWrap}>
            <SpecChip icon="💺" label={`${item.seats} seats`} />
            <SpecChip icon="⚙️" label={item.transmission} />
            <SpecChip icon="⛽" label={item.fuel} />
          </View>

          {/* Features */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 12 }}
          >
            {item.features.map(f => (
              <View key={f} style={styles.featureChip}>
                <Text style={styles.featureTxt}>✓ {f}</Text>
              </View>
            ))}
          </ScrollView>

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={styles.priceVal}>{fmt(item.price)}</Text>
            <Text style={styles.perDay}>/day</Text>
          </View>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <Animated.View style={[{ flex: 1 }, { transform: [{ scale: rentAnim }] }]}>
              <TouchableOpacity
                style={[styles.btn, styles.rentBtn, !item.available && styles.btnDisabled]}
                onPress={handleRent}
                disabled={!item.available}
              >
                <Text style={styles.btnTxt}>
                  {item.available ? '🚗  Rent Now' : 'Unavailable'}
                </Text>
              </TouchableOpacity>
            </Animated.View>

            <TouchableOpacity
              style={[styles.btn, styles.enquiryBtn]}
              onPress={() => onEnquiry(item)}
            >
              <Text style={styles.btnTxt}>💬  Enquire</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Sort Sheet ───────────────────────────────────────────────────────────────
const SortSheet = ({ visible, current, onSelect, onClose }) => {
  const slideAnim = useRef(new Animated.Value(300)).current;
  const bgAnim    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      visible
        ? Animated.spring(slideAnim, { toValue: 0, tension: 65, friction: 10, useNativeDriver: true })
        : Animated.timing(slideAnim,  { toValue: 300, duration: 230, useNativeDriver: true }),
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
            <Text style={[sortSt.optTxt, current === opt && sortSt.optTxtActive]}>
              {opt}
            </Text>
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
    zIndex: 51,
    elevation: 18,
  },
  handle: {
    width: 44, height: 5, borderRadius: 3,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginTop: 12, marginBottom: 18,
  },
  title:      { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 14 },
  option: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  optTxt:      { fontSize: 15, color: COLORS.textMid, fontWeight: '500' },
  optTxtActive:{ color: COLORS.primary, fontWeight: '700' },
  check:       { fontSize: 16, color: COLORS.primary, fontWeight: '800' },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function CarRentalScreen({ navigation }) {
  const [search,         setSearch]         = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy,         setSortBy]         = useState('Default');
  const [wishlist,       setWishlist]       = useState([]);
  const [bookingCar,     setBookingCar]     = useState(null);
  const [modalVisible,   setModalVisible]   = useState(false);
  const [showSort,       setShowSort]       = useState(false);
  const [toastVisible,   setToastVisible]   = useState(false);
  const [toastMsg,       setToastMsg]       = useState('');
  const [toastType,      setToastType]      = useState('success');

  const headerAnim  = useRef(new Animated.Value(0)).current;
  const bannerAnim  = useRef(new Animated.Value(0)).current;
  const chatAnim    = useRef(new Animated.Value(1)).current;
  const searchAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.timing(headerAnim, { toValue: 1, duration: 480, useNativeDriver: true }),
      Animated.timing(bannerAnim, { toValue: 1, duration: 480, useNativeDriver: true }),
    ]).start();

    // Pulse the chat button
    Animated.loop(
      Animated.sequence([
        Animated.spring(chatAnim, { toValue: 1.06, useNativeDriver: true, tension: 120 }),
        Animated.spring(chatAnim, { toValue: 1,    useNativeDriver: true, tension: 120 }),
        Animated.delay(3000),
      ])
    ).start();
  }, []);

  // ── Filtered + sorted ─────────────────────────────────────────────────────────
  const displayCars = useMemo(() => {
    let list = cars.filter(c => {
      const matchCat    = activeCategory === 'All' || c.category === activeCategory;
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
                          c.brand.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
    if (sortBy === 'Price: Low')  list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'Price: High') list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'Rating')      list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [search, activeCategory, sortBy]);

  // ── Toast ─────────────────────────────────────────────────────────────────────
  const showToast = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setToastVisible(false);
    setTimeout(() => setToastVisible(true), 40);
  };

  // ── Handlers ──────────────────────────────────────────────────────────────────
  const handleRent = useCallback((car) => {
    setBookingCar(car);
    setModalVisible(true);
  }, []);

  const handleConfirmBooking = useCallback((car, days, total) => {
    setModalVisible(false);
    showToast(`${car.name} booked for ${days} day${days > 1 ? 's' : ''}!`, 'success');
  }, []);

  const handleEnquiry = useCallback((car) => {
    navigation.navigate('ChatScreen', { activity: `Car Rental: ${car.name}` });
  }, []);

  const toggleWishlist = useCallback((id) => {
    setWishlist(prev => {
      const added = !prev.includes(id);
      const car   = cars.find(c => c.id === id);
      showToast(
        added ? `${car?.name} added to wishlist` : `${car?.name} removed`,
        'wishlist'
      );
      return added ? [...prev, id] : prev.filter(x => x !== id);
    });
  }, []);

  const searchBorder = searchAnim.interpolate({
    inputRange: [0, 1], outputRange: [COLORS.border, COLORS.accent],
  });

  const renderCar = ({ item, index }) => (
    <CarCard
      item={item}
      index={index}
      onRent={handleRent}
      onEnquiry={handleEnquiry}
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
            translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }),
          }],
        },
      ]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Image source={arrowbackImage} style={styles.backArrow} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Car Rental</Text>
          <Text style={styles.headerSub}>Premium vehicles, great rates 🚗</Text>
        </View>

        <TouchableOpacity style={styles.sortIconBtn} onPress={() => setShowSort(true)}>
          <Text style={styles.sortIconTxt}>⇅</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* ── Stats Banner ── */}
      <Animated.View style={[
        styles.statsBanner,
        {
          opacity: bannerAnim,
          transform: [{
            translateY: bannerAnim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }),
          }],
        },
      ]}>
        {[
          { val: `${cars.filter(c => c.available).length}`, label: 'Available' },
          { val: `${cars.length}`,                          label: 'Total Fleet' },
          { val: `${wishlist.length}`,                      label: 'Wishlisted' },
        ].map((s, i) => (
          <React.Fragment key={s.label}>
            <View style={styles.statItem}>
              <Text style={styles.statVal}>{s.val}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
            {i < 2 && <View style={styles.statDivider} />}
          </React.Fragment>
        ))}
      </Animated.View>

      {/* ── Search ── */}
      <View style={styles.searchWrap}>
        <Animated.View style={[styles.searchBox, { borderColor: searchBorder }]}>
          <Image source={searchIcon} style={styles.searchIconImg} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search cars or brands…"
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

      {/* ── Category Tabs ── */}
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

      {/* ── Meta ── */}
      <View style={styles.metaRow}>
        <Text style={styles.metaTxt}>
          {displayCars.length} {displayCars.length === 1 ? 'car' : 'cars'} found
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

      {/* ── List or empty ── */}
      {displayCars.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyEmoji}>🚗</Text>
          <Text style={styles.emptyTitle}>No cars found</Text>
          <Text style={styles.emptySub}>Try a different search or filter</Text>
        </View>
      ) : (
        <FlatList
          data={displayCars}
          renderItem={renderCar}
          keyExtractor={item => item.id}
          numColumns={1}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* ── Chat with Manager ── */}
      <Animated.View style={[
        styles.chatBtnWrap,
        { transform: [{ scale: chatAnim }] },
      ]}>
        <TouchableOpacity
          style={styles.chatBtn}
          onPress={() => navigation.navigate('CarRentalChatScreen')}
        >
          <Text style={styles.chatBtnTxt}>💬  Chat with Manager</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* ── Booking Modal ── */}
      <BookingModal
        visible={modalVisible}
        car={bookingCar}
        onClose={() => setModalVisible(false)}
        onConfirm={handleConfirmBooking}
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
  backArrow: { width: 20, height: 20, tintColor: COLORS.primary, resizeMode: 'contain' },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle:  { fontSize: 18, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3 },
  headerSub:    { fontSize: 11, color: COLORS.textSoft, marginTop: 1 },
  sortIconBtn: {
    width: 40, height: 40,
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  sortIconTxt: { fontSize: 18, color: COLORS.white, fontWeight: '700' },

  // Stats banner
  statsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 16,
    paddingVertical: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32, shadowRadius: 12,
    elevation: 8,
  },
  statItem:    { flex: 1, alignItems: 'center' },
  statVal:     { fontSize: 20, fontWeight: '800', color: COLORS.white },
  statLabel:   { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.2)' },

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
  resetTxt: { fontSize: 13, fontWeight: '700', color: COLORS.accent },

  // List
  list: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 120 },

  // Car card
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 22,
    marginBottom: 18,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09, shadowRadius: 14,
    elevation: 5,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  imgWrap:  { position: 'relative' },
  carImage: { width: '100%', height: 200 },

  availBadge: {
    position: 'absolute', top: 12, left: 12,
    backgroundColor: COLORS.success,
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4,
  },
  availBadgeUnavail: { backgroundColor: COLORS.danger },
  availBadgeTxt: { fontSize: 11, fontWeight: '700', color: COLORS.white },

  popularBadge: {
    position: 'absolute', bottom: 12, left: 12,
    backgroundColor: COLORS.accent,
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4,
  },
  popularTxt: { fontSize: 11, fontWeight: '700', color: COLORS.white },

  wishBtn: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 18, width: 34, height: 34,
    alignItems: 'center', justifyContent: 'center',
  },
  wishIcon: { fontSize: 18 },

  cardBody: { padding: 14 },

  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  carName:    { fontSize: 18, fontWeight: '800', color: COLORS.text, flex: 1, letterSpacing: -0.3 },
  ratingPill: {
    backgroundColor: COLORS.surface,
    borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4,
    marginLeft: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  ratingTxt: { fontSize: 12, fontWeight: '700', color: COLORS.text },

  brandTxt: { fontSize: 13, color: COLORS.textSoft, marginBottom: 10 },

  specsWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 4 },

  featureChip: {
    backgroundColor: COLORS.primaryFade,
    borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
    marginRight: 6,
  },
  featureTxt: { fontSize: 11, fontWeight: '600', color: COLORS.primary },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  priceVal: { fontSize: 22, fontWeight: '800', color: COLORS.primary, letterSpacing: -0.5 },
  perDay:   { fontSize: 13, color: COLORS.textSoft, marginLeft: 4 },

  btnRow: { flexDirection: 'row', gap: 10 },
  btn: {
    flex: 1, paddingVertical: 12,
    borderRadius: 12, alignItems: 'center',
  },
  rentBtn: {
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28, shadowRadius: 8,
    elevation: 5,
  },
  enquiryBtn: {
    backgroundColor: COLORS.gold,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28, shadowRadius: 8,
    elevation: 5,
  },
  btnDisabled: { backgroundColor: COLORS.textSoft, shadowOpacity: 0 },
  btnTxt: { fontSize: 13, fontWeight: '800', color: COLORS.white, letterSpacing: 0.2 },

  // Chat button
  chatBtnWrap: {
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
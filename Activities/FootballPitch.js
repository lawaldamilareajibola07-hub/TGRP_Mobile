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
  ScrollView,
  Animated,
  Dimensions,
  Platform,
  Modal,
} from 'react-native';
import decorativeImage from '../assets/decorative1.jpg';
import arrowbackImage  from '../assets/arrowbackImage.png';

// ─── Constants ────────────────────────────────────────────────────────────────
const { width, height } = Dimensions.get('window');

const COLORS = {
  primary:      '#3f2347',
  primaryLight: '#5c3569',
  primaryFade:  'rgba(63,35,71,0.09)',
  accent:       '#e8a045',
  accentLight:  '#fdf4e3',
  green:        '#16a34a',
  greenLight:   '#dcfce7',
  greenFade:    'rgba(22,163,74,0.12)',
  bg:           '#f6f4f9',
  cardBg:       '#ffffff',
  surface:      '#f0ebf5',
  text:         '#1a1025',
  textMid:      '#4a3d55',
  textSoft:     '#9589a0',
  border:       '#e5ddf0',
  danger:       '#ef4444',
  white:        '#ffffff',
  gold:         '#f59e0b',
  pitch:        '#166534',
  pitchLight:   '#15803d',
  chat:         '#f59e0b',
};

// ─── Data ─────────────────────────────────────────────────────────────────────
const TIME_SLOTS = [
  { id: 's1', time: '5:00 PM – 6:00 PM',  label: 'Early Evening', available: true,  booked: false },
  { id: 's2', time: '6:00 PM – 7:00 PM',  label: 'Prime Time',    available: true,  booked: true  },
  { id: 's3', time: '7:00 PM – 8:00 PM',  label: 'Prime Time',    available: true,  booked: false },
  { id: 's4', time: '8:00 PM – 9:00 PM',  label: 'Late Evening',  available: true,  booked: false },
  { id: 's5', time: '10:00 AM – 11:00 AM',label: 'Morning',       available: false, booked: false },
  { id: 's6', time: '3:00 PM – 4:00 PM',  label: 'Afternoon',     available: true,  booked: false },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const RULES = [
  { icon: '👟', rule: 'No studded boots — flat-soled footwear only' },
  { icon: '🎽', rule: 'Bring your own gear & bibs' },
  { icon: '💧', rule: 'Water bottles allowed, no glass' },
  { icon: '🚫', rule: 'No food or drinks on the pitch' },
  { icon: '🤝', rule: 'Fair play — respect all players' },
  { icon: '📵', rule: 'No smoking or alcohol on premises' },
];

const AMENITIES = [
  { icon: '🚿', label: 'Changing Rooms' },
  { icon: '🅿️', label: 'Free Parking'  },
  { icon: '💡', label: 'Floodlights'   },
  { icon: '🏪', label: 'Refreshments'  },
  { icon: '🩹', label: 'First Aid'     },
  { icon: '🎯', label: '5-a-Side'      },
];

const PRICE_PER_HOUR = 2000;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => '₦' + n.toLocaleString();

// ─── Animated hooks ───────────────────────────────────────────────────────────
const useEntryAnim = (delay = 0) => {
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(28)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1, duration: 450, delay, useNativeDriver: true,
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
        Animated.delay(2000),
        Animated.timing(anim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  const bg = type === 'success' ? COLORS.green : type === 'warn' ? COLORS.gold : COLORS.primary;
  const icon = type === 'success' ? '✅' : type === 'warn' ? '⚠️' : 'ℹ️';

  return (
    <Animated.View style={[
      toastSt.wrap, { backgroundColor: bg },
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
    position: 'absolute', bottom: 110, alignSelf: 'center',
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

// ─── Booking Confirmation Modal ───────────────────────────────────────────────
const BookingModal = ({ visible, slot, day, onClose, onConfirm }) => {
  const slideAnim = useRef(new Animated.Value(600)).current;
  const bgAnim    = useRef(new Animated.Value(0)).current;
  const checkAnim = useRef(new Animated.Value(0)).current;
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (visible) {
      setConfirmed(false);
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
        Animated.timing(bgAnim,    { toValue: 1, duration: 280, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 600, duration: 240, useNativeDriver: true }),
        Animated.timing(bgAnim,    { toValue: 0,   duration: 240, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  const handleConfirm = () => {
    setConfirmed(true);
    Animated.spring(checkAnim, {
      toValue: 1, tension: 60, friction: 6, useNativeDriver: true,
    }).start();
    setTimeout(() => {
      onConfirm();
    }, 1200);
  };

  if (!slot) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <Animated.View style={[bmSt.overlay, { opacity: bgAnim }]}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <Animated.View style={[bmSt.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <View style={bmSt.handle} />

        {confirmed ? (
          /* ── Success state ── */
          <View style={bmSt.successWrap}>
            <Animated.View style={[
              bmSt.successCircle,
              { transform: [{ scale: checkAnim }] },
            ]}>
              <Text style={bmSt.successIcon}>⚽</Text>
            </Animated.View>
            <Text style={bmSt.successTitle}>Booking Confirmed!</Text>
            <Text style={bmSt.successSub}>
              {day} · {slot.time}
            </Text>
          </View>
        ) : (
          /* ── Review state ── */
          <>
            <Text style={bmSt.title}>Confirm Booking</Text>

            <View style={bmSt.detailCard}>
              <View style={bmSt.detailRow}>
                <Text style={bmSt.detailLabel}>📅  Day</Text>
                <Text style={bmSt.detailVal}>{day}</Text>
              </View>
              <View style={bmSt.divider} />
              <View style={bmSt.detailRow}>
                <Text style={bmSt.detailLabel}>⏰  Time</Text>
                <Text style={bmSt.detailVal}>{slot.time}</Text>
              </View>
              <View style={bmSt.divider} />
              <View style={bmSt.detailRow}>
                <Text style={bmSt.detailLabel}>🏷️  Session</Text>
                <Text style={bmSt.detailVal}>{slot.label}</Text>
              </View>
              <View style={bmSt.divider} />
              <View style={bmSt.detailRow}>
                <Text style={bmSt.detailLabel}>💰  Total</Text>
                <Text style={[bmSt.detailVal, { color: COLORS.primary, fontWeight: '800' }]}>
                  {fmt(PRICE_PER_HOUR)}
                </Text>
              </View>
            </View>

            <Text style={bmSt.note}>
              ⚽ By confirming, you agree to the pitch rules. A manager will contact you to finalise payment.
            </Text>

            <View style={bmSt.btnRow}>
              <TouchableOpacity style={bmSt.cancelBtn} onPress={onClose}>
                <Text style={bmSt.cancelTxt}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={bmSt.confirmBtn} onPress={handleConfirm}>
                <Text style={bmSt.confirmTxt}>Book Slot  ⚽</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </Animated.View>
    </Modal>
  );
};

const bmSt = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,5,20,0.62)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 44 : 28,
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
  title: {
    fontSize: 22, fontWeight: '800',
    color: COLORS.text, letterSpacing: -0.4,
    marginBottom: 18,
  },
  detailCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    paddingHorizontal: 18,
    marginBottom: 16,
    borderWidth: 1, borderColor: COLORS.border,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  divider:    { height: 1, backgroundColor: COLORS.border },
  detailLabel:{ fontSize: 14, color: COLORS.textSoft, fontWeight: '500' },
  detailVal:  { fontSize: 14, fontWeight: '700', color: COLORS.text },
  note: {
    fontSize: 12, color: COLORS.textSoft,
    textAlign: 'center', lineHeight: 18,
    marginBottom: 20,
  },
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
  confirmTxt: { fontSize: 15, fontWeight: '800', color: COLORS.white, letterSpacing: 0.2 },

  successWrap: { alignItems: 'center', paddingVertical: 30 },
  successCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 3, borderColor: COLORS.green,
  },
  successIcon:  { fontSize: 40 },
  successTitle: { fontSize: 24, fontWeight: '800', color: COLORS.green, marginBottom: 8 },
  successSub:   { fontSize: 14, color: COLORS.textSoft, textAlign: 'center' },
});

// ─── Slot Card ────────────────────────────────────────────────────────────────
const SlotCard = ({ slot, index, selected, onSelect }) => {
  const entryAnim  = useEntryAnim(200 + index * 80);
  const pressAnim  = useRef(new Animated.Value(1)).current;
  const glowAnim   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (selected) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 800, useNativeDriver: false }),
          Animated.timing(glowAnim, { toValue: 0, duration: 800, useNativeDriver: false }),
        ])
      ).start();
    } else {
      glowAnim.stopAnimation();
      glowAnim.setValue(0);
    }
  }, [selected]);

  const onPressIn  = () => {
    if (!slot.booked && slot.available)
      Animated.spring(pressAnim, { toValue: 0.96, useNativeDriver: true }).start();
  };
  const onPressOut = () =>
    Animated.spring(pressAnim, { toValue: 1, useNativeDriver: true }).start();

  const isDisabled = slot.booked || !slot.available;

  const borderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [COLORS.primary, COLORS.accent],
  });

  return (
    <Animated.View style={[entryAnim, { transform: [...entryAnim.transform, { scale: pressAnim }] }]}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={() => !isDisabled && onSelect(slot)}
        disabled={isDisabled}
      >
        <Animated.View style={[
          slotSt.card,
          selected && slotSt.cardSelected,
          isDisabled && slotSt.cardDisabled,
          selected && { borderColor },
        ]}>
          {/* Left: time block */}
          <View style={[
            slotSt.timeBlock,
            selected    && slotSt.timeBlockSelected,
            isDisabled  && slotSt.timeBlockDisabled,
          ]}>
            <Text style={[slotSt.timeMain, (selected || !isDisabled) && { color: selected ? COLORS.white : COLORS.primary }]}>
              {slot.time.split(' – ')[0]}
            </Text>
            <Text style={[slotSt.timeSub, selected && { color: 'rgba(255,255,255,0.75)' }]}>
              – {slot.time.split(' – ')[1]}
            </Text>
          </View>

          {/* Middle: label */}
          <View style={slotSt.mid}>
            <Text style={[slotSt.label, isDisabled && { color: COLORS.textSoft }]}>
              {slot.label}
            </Text>
            <Text style={[slotSt.duration, isDisabled && { color: COLORS.textSoft }]}>
              1 hour session
            </Text>
          </View>

          {/* Right: status */}
          <View style={slotSt.right}>
            {slot.booked ? (
              <View style={slotSt.bookedPill}>
                <Text style={slotSt.bookedTxt}>Booked</Text>
              </View>
            ) : !slot.available ? (
              <View style={slotSt.unavailPill}>
                <Text style={slotSt.unavailTxt}>Closed</Text>
              </View>
            ) : selected ? (
              <View style={slotSt.selectedPill}>
                <Text style={slotSt.selectedTxt}>✓ Selected</Text>
              </View>
            ) : (
              <View style={slotSt.availPill}>
                <Text style={slotSt.availTxt}>Open</Text>
              </View>
            )}
            <Text style={slotSt.price}>{fmt(PRICE_PER_HOUR)}</Text>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const slotSt = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: 18,
    marginBottom: 12,
    padding: 14,
    borderWidth: 2,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8,
    elevation: 3,
  },
  cardSelected: {
    backgroundColor: '#faf6ff',
    borderColor: COLORS.primary,
    shadowOpacity: 0.14,
    elevation: 6,
  },
  cardDisabled: {
    backgroundColor: '#f8f6fb',
    opacity: 0.65,
  },
  timeBlock: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    minWidth: 70,
    marginRight: 14,
  },
  timeBlockSelected: { backgroundColor: COLORS.primary },
  timeBlockDisabled: { backgroundColor: '#ece9f1' },
  timeMain: { fontSize: 13, fontWeight: '800', color: COLORS.primary, letterSpacing: -0.3 },
  timeSub:  { fontSize: 11, fontWeight: '500', color: COLORS.textSoft, marginTop: 2 },

  mid:      { flex: 1 },
  label:    { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 3 },
  duration: { fontSize: 12, color: COLORS.textSoft },

  right:    { alignItems: 'flex-end' },
  price:    { fontSize: 12, fontWeight: '700', color: COLORS.primary, marginTop: 4 },

  bookedPill:   { backgroundColor: '#fef2f2', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: '#fca5a5' },
  bookedTxt:    { fontSize: 10, fontWeight: '700', color: COLORS.danger },
  unavailPill:  { backgroundColor: '#f1f5f9', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: '#cbd5e1' },
  unavailTxt:   { fontSize: 10, fontWeight: '700', color: COLORS.textSoft },
  selectedPill: { backgroundColor: COLORS.greenLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: '#86efac' },
  selectedTxt:  { fontSize: 10, fontWeight: '700', color: COLORS.green },
  availPill:    { backgroundColor: COLORS.greenFade, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: '#86efac' },
  availTxt:     { fontSize: 10, fontWeight: '700', color: COLORS.green },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function FootballPitch({ navigation }) {
  const [selectedSlot,  setSelectedSlot]  = useState(null);
  const [selectedDay,   setSelectedDay]   = useState('Sat');
  const [modalVisible,  setModalVisible]  = useState(false);
  const [toastVisible,  setToastVisible]  = useState(false);
  const [toastMsg,      setToastMsg]      = useState('');
  const [toastType,     setToastType]     = useState('success');
  const [bookedSlots,   setBookedSlots]   = useState([]);

  const scrollY    = useRef(new Animated.Value(0)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;
  const chatAnim   = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1, duration: 500, useNativeDriver: true,
    }).start();

    // Pulse chat button
    Animated.loop(
      Animated.sequence([
        Animated.spring(chatAnim, { toValue: 1.05, useNativeDriver: true, tension: 120 }),
        Animated.spring(chatAnim, { toValue: 1,    useNativeDriver: true, tension: 120 }),
        Animated.delay(3500),
      ])
    ).start();
  }, []);

  // Header image parallax
  const imageTranslateY = scrollY.interpolate({
    inputRange: [-100, 0, 200],
    outputRange: [-50, 0, 80],
    extrapolate: 'clamp',
  });

  const headerScale = scrollY.interpolate({
    inputRange: [-100, 0],
    outputRange: [1.3, 1],
    extrapolate: 'clamp',
  });

  // Merge booked state into slots
  const slots = useMemo(() =>
    TIME_SLOTS.map(s => ({
      ...s,
      booked: s.booked || bookedSlots.includes(s.id),
    })),
  [bookedSlots]);

  const availableCount = slots.filter(s => !s.booked && s.available).length;

  const showToast = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setToastVisible(false);
    setTimeout(() => setToastVisible(true), 40);
  };

  const handleSelectSlot = useCallback((slot) => {
    if (selectedSlot?.id === slot.id) {
      setSelectedSlot(null);
    } else {
      setSelectedSlot(slot);
      showToast(`${slot.time} selected`, 'success');
    }
  }, [selectedSlot]);

  const handleBookNow = () => {
    if (!selectedSlot) {
      showToast('Please select a time slot first', 'warn');
      return;
    }
    setModalVisible(true);
  };

  const handleConfirmBooking = () => {
    setBookedSlots(prev => [...prev, selectedSlot.id]);
    setSelectedSlot(null);
    setModalVisible(false);
    setTimeout(() => showToast('Slot booked! Manager will contact you.', 'success'), 400);
  };

  const infoAnim = useEntryAnim(60);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* ── Custom Back Button (floating over image) ── */}
      <Animated.View style={[
        styles.floatingHeader,
        { opacity: headerAnim },
      ]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Image source={arrowbackImage} style={styles.backArrow} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.shareBtn}
          onPress={() => showToast('Link copied!', 'success')}
        >
          <Text style={styles.shareBtnTxt}>⬆</Text>
        </TouchableOpacity>
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Hero image with parallax ── */}
        <View style={styles.heroWrap}>
          <Animated.Image
            source={decorativeImage}
            style={[
              styles.heroImage,
              { transform: [{ translateY: imageTranslateY }, { scale: headerScale }] },
            ]}
            resizeMode="cover"
          />

          {/* Dark gradient overlay */}
          <View style={styles.heroOverlay} />

          {/* Hero content */}
          <View style={styles.heroContent}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeTxt}>⚽  5-a-Side Pitch</Text>
            </View>
            <Text style={styles.heroTitle}>Football Pitch</Text>
            <Text style={styles.heroSub}>Perfect for small groups & competitive matches</Text>

            {/* Quick stats bar */}
            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <Text style={styles.heroStatVal}>10</Text>
                <Text style={styles.heroStatLabel}>Players</Text>
              </View>
              <View style={styles.heroStatDiv} />
              <View style={styles.heroStat}>
                <Text style={styles.heroStatVal}>{availableCount}</Text>
                <Text style={styles.heroStatLabel}>Slots Open</Text>
              </View>
              <View style={styles.heroStatDiv} />
              <View style={styles.heroStat}>
                <Text style={styles.heroStatVal}>⭐ 4.9</Text>
                <Text style={styles.heroStatLabel}>Rating</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── Pricing card ── */}
        <Animated.View style={[styles.pricingCard, infoAnim]}>
          <View style={styles.pricingLeft}>
            <Text style={styles.pricingAmount}>{fmt(PRICE_PER_HOUR)}</Text>
            <Text style={styles.pricingPer}>per hour</Text>
          </View>
          <View style={styles.pricingRight}>
            <View style={styles.pricingBadge}>
              <Text style={styles.pricingBadgeTxt}>🟢 Available Today</Text>
            </View>
            <Text style={styles.pricingNote}>Weekdays 5pm – 9pm</Text>
            <Text style={styles.pricingNote}>Weekends 10am – 9pm</Text>
          </View>
        </Animated.View>

        {/* ── Amenities ── */}
        <Animated.View style={[styles.section, useEntryAnim(100)]}>
          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.amenitiesGrid}>
            {AMENITIES.map(a => (
              <View key={a.label} style={styles.amenityChip}>
                <Text style={styles.amenityIcon}>{a.icon}</Text>
                <Text style={styles.amenityLabel}>{a.label}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* ── Day selector ── */}
        <Animated.View style={[styles.section, useEntryAnim(140)]}>
          <Text style={styles.sectionTitle}>Select Day</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.daysRow}
          >
            {DAYS.map(day => {
              const active = day === selectedDay;
              return (
                <TouchableOpacity
                  key={day}
                  style={[styles.dayBtn, active && styles.dayBtnActive]}
                  onPress={() => { setSelectedDay(day); setSelectedSlot(null); }}
                >
                  <Text style={[styles.dayTxt, active && styles.dayTxtActive]}>{day}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* ── Time slots ── */}
        <View style={styles.section}>
          <View style={styles.slotHeader}>
            <Text style={styles.sectionTitle}>Time Slots</Text>
            <View style={styles.slotLegend}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.green }]} />
              <Text style={styles.legendTxt}>Open</Text>
              <View style={[styles.legendDot, { backgroundColor: COLORS.danger, marginLeft: 10 }]} />
              <Text style={styles.legendTxt}>Booked</Text>
            </View>
          </View>

          {slots.map((slot, index) => (
            <SlotCard
              key={slot.id}
              slot={slot}
              index={index}
              selected={selectedSlot?.id === slot.id}
              onSelect={handleSelectSlot}
            />
          ))}
        </View>

        {/* ── Rules ── */}
        <Animated.View style={[styles.section, useEntryAnim(300)]}>
          <Text style={styles.sectionTitle}>Rules & Requirements</Text>
          <View style={styles.rulesCard}>
            {RULES.map((r, i) => (
              <View key={i} style={[styles.ruleRow, i < RULES.length - 1 && styles.ruleDivider]}>
                <Text style={styles.ruleIcon}>{r.icon}</Text>
                <Text style={styles.ruleText}>{r.rule}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        <View style={{ height: 140 }} />
      </Animated.ScrollView>

      {/* ── Sticky Bottom Bar ── */}
      <View style={styles.stickyBar}>
        <Animated.View style={{ transform: [{ scale: chatAnim }] }}>
          <TouchableOpacity
            style={styles.chatBtn}
            onPress={() => navigation.navigate('ChatScreen', { activity: 'Football Pitch' })}
          >
            <Text style={styles.chatBtnTxt}>💬</Text>
          </TouchableOpacity>
        </Animated.View>

        <TouchableOpacity
          style={[styles.bookBtn, !selectedSlot && styles.bookBtnDim]}
          onPress={handleBookNow}
        >
          <Text style={styles.bookBtnTxt}>
            {selectedSlot ? `Book ${selectedSlot.time.split(' – ')[0]}  ⚽` : 'Select a Slot'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Booking Modal ── */}
      <BookingModal
        visible={modalVisible}
        slot={selectedSlot}
        day={selectedDay}
        onClose={() => setModalVisible(false)}
        onConfirm={handleConfirmBooking}
      />

      {/* ── Toast ── */}
      <Toast visible={toastVisible} message={toastMsg} type={toastType} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root:          { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { paddingBottom: 20 },

  // Floating header buttons over hero
  floatingHeader: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 44 : 56,
    left: 16, right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  backBtn: {
    width: 42, height: 42,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 21,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18, shadowRadius: 8,
    elevation: 6,
  },
  backArrow: { width: 20, height: 20, tintColor: COLORS.primary, resizeMode: 'contain' },
  shareBtn: {
    width: 42, height: 42,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 21,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18, shadowRadius: 8,
    elevation: 6,
  },
  shareBtnTxt: { fontSize: 18, color: COLORS.primary },

  // Hero
  heroWrap: {
    height: 320,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: 380,
    position: 'absolute',
    top: 0,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,5,30,0.52)',
  },
  heroContent: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    padding: 20,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accent,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
    marginBottom: 8,
  },
  heroBadgeTxt:  { fontSize: 11, fontWeight: '800', color: COLORS.white, letterSpacing: 0.5 },
  heroTitle:     { fontSize: 32, fontWeight: '800', color: COLORS.white, letterSpacing: -0.8, marginBottom: 4 },
  heroSub:       { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 16 },

  heroStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  heroStat:      { flex: 1, alignItems: 'center' },
  heroStatVal:   { fontSize: 16, fontWeight: '800', color: COLORS.white },
  heroStatLabel: { fontSize: 10, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  heroStatDiv:   { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },

  // Pricing card
  pricingCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    marginHorizontal: 16,
    marginTop: 18,
    borderRadius: 20,
    padding: 18,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32, shadowRadius: 12,
    elevation: 8,
  },
  pricingLeft:    {},
  pricingAmount:  { fontSize: 28, fontWeight: '800', color: COLORS.white, letterSpacing: -0.6 },
  pricingPer:     { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  pricingRight:   { alignItems: 'flex-end' },
  pricingBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5,
    marginBottom: 6,
  },
  pricingBadgeTxt:{ fontSize: 12, fontWeight: '700', color: COLORS.white },
  pricingNote:    { fontSize: 11, color: 'rgba(255,255,255,0.6)', textAlign: 'right' },

  // Section
  section:       { paddingHorizontal: 16, marginTop: 22 },
  sectionTitle:  { fontSize: 18, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3, marginBottom: 14 },

  slotHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  slotLegend:    { flexDirection: 'row', alignItems: 'center' },
  legendDot:     { width: 8, height: 8, borderRadius: 4 },
  legendTxt:     { fontSize: 11, color: COLORS.textSoft, marginLeft: 4, fontWeight: '500' },

  // Amenities
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: 14,
    paddingHorizontal: 12, paddingVertical: 9,
    marginRight: 8, marginBottom: 8,
    borderWidth: 1, borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4,
    elevation: 2,
  },
  amenityIcon:  { fontSize: 16, marginRight: 6 },
  amenityLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textMid },

  // Day selector
  daysRow: { paddingBottom: 4 },
  dayBtn: {
    paddingHorizontal: 18, paddingVertical: 8,
    borderRadius: 22, marginRight: 8,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  dayBtnActive:  { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dayTxt:        { fontSize: 13, fontWeight: '600', color: COLORS.textMid },
  dayTxtActive:  { color: COLORS.white },

  // Rules card
  rulesCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 20,
    paddingHorizontal: 18,
    borderWidth: 1, borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8,
    elevation: 3,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 13,
  },
  ruleDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  ruleIcon: { fontSize: 18, marginRight: 12, marginTop: 1 },
  ruleText: { flex: 1, fontSize: 13, color: COLORS.textMid, fontWeight: '500', lineHeight: 19 },

  // Sticky bottom bar
  stickyBar: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08, shadowRadius: 12,
    elevation: 12,
  },
  chatBtn: {
    width: 50, height: 50,
    backgroundColor: COLORS.chat,
    borderRadius: 25,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.chat,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 8,
    elevation: 6,
  },
  chatBtnTxt: { fontSize: 22 },
  bookBtn: {
    flex: 1, paddingVertical: 15,
    backgroundColor: COLORS.primary,
    borderRadius: 25,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.32, shadowRadius: 10,
    elevation: 8,
  },
  bookBtnDim: {
    backgroundColor: COLORS.textSoft,
    shadowOpacity: 0,
    elevation: 0,
  },
  bookBtnTxt: { fontSize: 15, fontWeight: '800', color: COLORS.white, letterSpacing: 0.2 },
});
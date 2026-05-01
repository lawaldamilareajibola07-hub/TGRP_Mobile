import React, { useState, useContext, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  Dimensions,
  FlatList,
  Animated,
  Platform,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';

// ─── Asset imports ────────────────────────────────────────────────────────────
import profileIcon      from '../assets/profileIcon.png';
import decorativeImage  from '../assets/decorative1.jpg';
import searchIcon       from '../assets/searchIcon.png';
import viewingCenterImg from '../assets/viewcenter.jpg';
import ClothierImg      from '../assets/clothier.jpg';
import RentalImg        from '../assets/rental.jpg';
import shoppingComplexImg from '../assets/shoppingcomplex.jpg';
import restaurantImg    from '../assets/restaurant.jpg';
import amalaImg         from '../assets/amala.jpg';

// ─── Constants ────────────────────────────────────────────────────────────────
const { width, height } = Dimensions.get('window');

const COLORS = {
  primary:     '#3f2347',
  primaryLight:'#5c3569',
  accent:      '#e8a045',
  accentLight: '#f5c07a',
  bg:          '#faf9fb',
  cardBg:      '#ffffff',
  surface:     '#f2eef5',
  text:        '#1a1025',
  textMid:     '#4a3d55',
  textSoft:    '#8a7d95',
  white:       '#ffffff',
  border:      '#e8e0f0',
  success:     '#27ae60',
  danger:      '#e74c3c',
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
};

// ─── Animated Hooks ───────────────────────────────────────────────────────────
const useFadeSlide = (delay = 0) => {
  const opacity   = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1, duration: 500, delay,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0, delay, tension: 60, friction: 9,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return { opacity, transform: [{ translateY }] };
};

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Pill badge shown on booking cards */
const StatusBadge = ({ status }) => {
  const color = status === 'Confirmed' ? COLORS.success : COLORS.accent;
  return (
    <View style={[badgeStyles.pill, { backgroundColor: color + '22', borderColor: color }]}>
      <View style={[badgeStyles.dot, { backgroundColor: color }]} />
      <Text style={[badgeStyles.text, { color }]}>{status}</Text>
    </View>
  );
};

const badgeStyles = StyleSheet.create({
  pill: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 20, borderWidth: 1, alignSelf: 'flex-start', marginTop: 4,
  },
  dot:  { width: 6, height: 6, borderRadius: 3, marginRight: 4 },
  text: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
});

/** Animated activity card */
const ActivityCard = ({ item, onPress, index }) => {
  const scale  = useRef(new Animated.Value(0.8)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1, delay: index * 60, tension: 70, friction: 8, useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1, delay: index * 60, duration: 300, useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onPressIn  = () => Animated.spring(pressAnim, { toValue: 0.92, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(pressAnim, { toValue: 1,    useNativeDriver: true }).start();

  return (
    <Animated.View style={{ opacity, transform: [{ scale: Animated.multiply(scale, pressAnim) }] }}>
      <TouchableOpacity
        style={styles.activityCard}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
      >
        <View style={styles.activityImgWrap}>
          <Image source={item.icon} style={styles.activityIconImage} />
          {item.badge ? (
            <View style={styles.activityBadge}>
              <Text style={styles.activityBadgeText}>{item.badge}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.activityName} numberOfLines={2}>{item.name}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

/** Animated booking card */
const BookingCard = ({ item, onPress, index }) => {
  const anim    = useRef(new Animated.Value(0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1, delay: 300 + index * 100, duration: 400, useNativeDriver: true,
    }).start();
  }, []);

  const onPressIn  = () => Animated.spring(pressAnim, { toValue: 0.97, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(pressAnim, { toValue: 1,    useNativeDriver: true }).start();

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [
        { scale: pressAnim },
        { translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) },
      ],
    }}>
      <TouchableOpacity
        style={styles.bookingCard}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
      >
        <Image source={item.image} style={styles.bookingImage} />
        <View style={styles.bookingContent}>
          <Text style={styles.bookingTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.bookingSubtitle}>{item.subtitle}</Text>
          <StatusBadge status={item.status} />
        </View>
        <View style={styles.bookingChevron}>
          <Text style={styles.chevronText}>›</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

/** Explore card with press animation */
const ExploreCard = ({ item, onPress }) => {
  const pressAnim = useRef(new Animated.Value(1)).current;

  const onPressIn  = () => Animated.spring(pressAnim, { toValue: 0.94, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(pressAnim, { toValue: 1,    useNativeDriver: true }).start();

  return (
    <Animated.View style={{ transform: [{ scale: pressAnim }] }}>
      <TouchableOpacity
        style={styles.exploreCard}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
      >
        <Image source={item.image} style={styles.exploreImage} />
        <View style={styles.exploreOverlay}>
          <Text style={styles.exploreLabel}>{item.label}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [search, setSearch]     = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const scrollY    = useRef(new Animated.Value(0)).current;
  const searchAnim = useRef(new Animated.Value(0)).current;
  const notifAnim  = useRef(new Animated.Value(0)).current;

  const userName = user?.name || user?.email?.split('@')[0] || 'Guest';
  const greeting = getGreeting();

  // Notification ping animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(notifAnim, { toValue: 1, duration: 800,  useNativeDriver: true }),
        Animated.timing(notifAnim, { toValue: 0, duration: 800,  useNativeDriver: true }),
        Animated.delay(2000),
      ])
    ).start();
  }, []);

  const onSearchFocus = () => {
    setSearchFocused(true);
    Animated.spring(searchAnim, { toValue: 1, useNativeDriver: false, tension: 80 }).start();
  };
  const onSearchBlur = () => {
    setSearchFocused(false);
    Animated.spring(searchAnim, { toValue: 0, useNativeDriver: false, tension: 80 }).start();
  };

  // Header compress on scroll
  const headerBg = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: ['rgba(250,249,251,0)', 'rgba(250,249,251,1)'],
    extrapolate: 'clamp',
  });

  const activities = [
    { id: '1', name: 'Car Rental',        screen: 'CarRentalScreen', icon: RentalImg,          badge: 'New' },
    { id: '2', name: 'Clothier',          screen: 'Clothier',        icon: ClothierImg },
    { id: '3', name: 'Shopping Complex',  screen: 'ShoppingComplex', icon: shoppingComplexImg },
    { id: '4', name: 'Football Pitch',    screen: 'FootballPitch',   icon: decorativeImage },
    { id: '5', name: 'Restaurant',        screen: 'Restaurant',      icon: restaurantImg },
    { id: '6', name: 'Amala & Swallows',  screen: 'AmalaScreen',     icon: amalaImg },
  ];

  const bookings = [
    {
      id: '1', title: 'Sunday Football Group',
      subtitle: 'Pitch booked · Today 6:00 PM',
      image: decorativeImage, status: 'Confirmed',
    },
    {
      id: '2', title: 'Birthday Event Group',
      subtitle: 'Event hall · Tomorrow 2:00 PM',
      image: decorativeImage, status: 'Pending',
    },
  ];

  const exploreItems = [
    { id: '1', image: decorativeImage, label: 'Sports Zone'    },
    { id: '2', image: decorativeImage, label: 'Food Court'     },
    { id: '3', image: decorativeImage, label: 'Fashion Hub'    },
    { id: '4', image: decorativeImage, label: 'Event Hall'     },
  ];

  const filteredActivities = search.trim()
    ? activities.filter(a => a.name.toLowerCase().includes(search.toLowerCase()))
    : activities;

  const headerAnim    = useFadeSlide(0);
  const searchBarAnim = useFadeSlide(80);
  const featuredAnim  = useFadeSlide(160);

  const searchBorderColor = searchAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [COLORS.border, COLORS.accent],
  });

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="transparent" barStyle="dark-content" translucent />

      {/* ── Sticky Floating Header ── */}
      <Animated.View style={[styles.stickyHeader, { backgroundColor: headerBg }]}>
        <Animated.View style={[styles.headerInner, headerAnim]}>
          <View>
            <Text style={styles.greetingSmall}>{greeting} 👋</Text>
            <Text style={styles.greeting}>Hi, {userName}</Text>
            <Text style={styles.subGreeting}>What would you like to do today?</Text>
          </View>

          <View style={styles.headerRight}>
            {/* Notification bell */}
            <TouchableOpacity
              style={styles.notifBtn}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Text style={styles.notifIcon}>🔔</Text>
              <Animated.View style={[
                styles.notifDot,
                { opacity: notifAnim },
              ]} />
            </TouchableOpacity>

            {/* Profile avatar */}
            <TouchableOpacity
              style={styles.profileWrap}
              onPress={() => navigation.navigate('Profile')}
            >
              <Image source={profileIcon} style={styles.profileIcon} />
              <View style={styles.onlineDot} />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>

      {/* ── Scrollable Body ── */}
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >

        {/* ── Search Bar ── */}
        <Animated.View style={[styles.searchWrapper, searchBarAnim]}>
          <Animated.View style={[styles.searchContainer, { borderColor: searchBorderColor }]}>
            <Image source={searchIcon} style={styles.searchIconImage} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search activities, venues…"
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
        </Animated.View>

        {/* ── Stats Bar ── */}
        <Animated.View style={[styles.statsBar, featuredAnim]}>
          {[
            { label: 'Bookings', value: '3' },
            { label: 'Points',   value: '840' },
            { label: 'Favourites', value: '5' },
          ].map((s, i) => (
            <React.Fragment key={s.label}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
              {i < 2 && <View style={styles.statDivider} />}
            </React.Fragment>
          ))}
        </Animated.View>

        {/* ── Featured Card ── */}
        <Animated.View style={featuredAnim}>
          <TouchableOpacity
            style={styles.featuredCard}
            onPress={() => navigation.navigate('FootballPitch')}
            activeOpacity={0.93}
          >
            <Image source={decorativeImage} style={styles.featuredImage} blurRadius={0} />
            <View style={styles.featuredGradient}>
              <View style={styles.featuredTagWrap}>
                <Text style={styles.featuredTag}>⚡ Featured Experience</Text>
              </View>
              <Text style={styles.featuredTitle}>Football Pitch</Text>
              <Text style={styles.featuredSub}>Available Today · 5:00 PM – 7:00 PM</Text>
              <View style={styles.featuredFooter}>
                <View style={styles.featuredPrice}>
                  <Text style={styles.featuredPriceText}>₦2,500</Text>
                  <Text style={styles.featuredPriceSub}>/hour</Text>
                </View>
                <View style={styles.bookButton}>
                  <Text style={styles.bookButtonText}>Book Now →</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Activities ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Activities</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AllActivities')}>
            <Text style={styles.sectionLink}>See all</Text>
          </TouchableOpacity>
        </View>

        {filteredActivities.length === 0 ? (
          <View style={styles.emptySearch}>
            <Text style={styles.emptySearchText}>No activities match "{search}"</Text>
          </View>
        ) : (
          <FlatList
            data={filteredActivities}
            keyExtractor={item => item.id}
            numColumns={3}
            scrollEnabled={false}
            contentContainerStyle={styles.activitiesGrid}
            columnWrapperStyle={styles.activityRow}
            renderItem={({ item, index }) => (
              <ActivityCard
                item={item}
                index={index}
                onPress={() => navigation.navigate(item.screen)}
              />
            )}
          />
        )}

        {/* ── Promo Banner ── */}
        <TouchableOpacity
          style={styles.promoBanner}
          onPress={() => navigation.navigate('Promotions')}
          activeOpacity={0.9}
        >
          <View>
            <Text style={styles.promoTitle}>🎉 Weekend Special</Text>
            <Text style={styles.promoSub}>Get 20% off all bookings this weekend</Text>
          </View>
          <Text style={styles.promoArrow}>→</Text>
        </TouchableOpacity>

        {/* ── Bookings ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Bookings</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AllBookings')}>
            <Text style={styles.sectionLink}>View all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bookingsContainer}>
          {bookings.map((item, index) => (
            <BookingCard
              key={item.id}
              item={item}
              index={index}
              onPress={() => navigation.navigate('BookingDetail', { booking: item })}
            />
          ))}
        </View>

        {/* ── Explore ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Explore the Centre</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.exploreContent}
        >
          {exploreItems.map(item => (
            <ExploreCard
              key={item.id}
              item={item}
              onPress={() => navigation.navigate('Explore', { section: item.label })}
            />
          ))}
        </ScrollView>

        <View style={{ height: 40 }} />
      </Animated.ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  // ── Sticky header
  stickyHeader: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    zIndex: 10,
    paddingTop: Platform.OS === 'android' ? 36 : 52,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greetingSmall: {
    fontSize: 13,
    color: COLORS.textSoft,
    fontWeight: '500',
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  subGreeting: {
    fontSize: 13,
    color: COLORS.textMid,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notifBtn: {
    width: 42, height: 42,
    backgroundColor: COLORS.surface,
    borderRadius: 21,
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  notifIcon: { fontSize: 18 },
  notifDot: {
    position: 'absolute', top: 8, right: 8,
    width: 9, height: 9, borderRadius: 5,
    backgroundColor: COLORS.danger,
    borderWidth: 1.5, borderColor: COLORS.bg,
  },
  profileWrap: {
    position: 'relative',
  },
  profileIcon: {
    width: 46, height: 46,
    borderRadius: 23,
    borderWidth: 2.5, borderColor: COLORS.primary,
    backgroundColor: COLORS.surface,
  },
  onlineDot: {
    position: 'absolute', bottom: 1, right: 1,
    width: 11, height: 11, borderRadius: 6,
    backgroundColor: COLORS.success,
    borderWidth: 2, borderColor: COLORS.bg,
  },

  // ── Scroll
  scrollContent: {
    paddingTop: Platform.OS === 'android' ? 140 : 160,
    paddingBottom: 20,
  },

  // ── Search
  searchWrapper: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 11,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  searchIconImage: {
    width: 18, height: 18,
    tintColor: COLORS.textSoft,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: 0,
  },
  clearBtn: {
    paddingHorizontal: 6, paddingVertical: 2,
  },
  clearBtnText: {
    fontSize: 13, color: COLORS.textSoft, fontWeight: '700',
  },

  // ── Stats bar
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    marginHorizontal: 20,
    borderRadius: 16,
    paddingVertical: 14,
    marginBottom: 20,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  statItem: {
    flex: 1, alignItems: 'center',
  },
  statValue: {
    fontSize: 20, fontWeight: '800', color: COLORS.white, letterSpacing: -0.3,
  },
  statLabel: {
    fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2, fontWeight: '500',
  },
  statDivider: {
    width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.2)',
  },

  // ── Featured card
  featuredCard: {
    marginHorizontal: 20,
    borderRadius: 22,
    overflow: 'hidden',
    height: 200,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  featuredImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%', height: '100%',
    resizeMode: 'cover',
  },
  featuredGradient: {
    flex: 1,
    backgroundColor: 'rgba(20,10,30,0.62)',
    padding: 18,
    justifyContent: 'space-between',
  },
  featuredTagWrap: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accent,
    borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  featuredTag: {
    fontSize: 11, fontWeight: '700', color: COLORS.white, letterSpacing: 0.5,
  },
  featuredTitle: {
    fontSize: 26, fontWeight: '800', color: COLORS.white, letterSpacing: -0.5, marginTop: 6,
  },
  featuredSub: {
    fontSize: 13, color: 'rgba(255,255,255,0.78)', marginTop: 2,
  },
  featuredFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  featuredPrice: { flexDirection: 'row', alignItems: 'baseline' },
  featuredPriceText: {
    fontSize: 20, fontWeight: '800', color: COLORS.accentLight,
  },
  featuredPriceSub: {
    fontSize: 12, color: 'rgba(255,255,255,0.65)', marginLeft: 3,
  },
  bookButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 9, paddingHorizontal: 18,
    borderRadius: 10,
  },
  bookButtonText: {
    color: COLORS.white, fontWeight: '700', fontSize: 13, letterSpacing: 0.3,
  },

  // ── Section headers
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 14,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 19, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3,
  },
  sectionLink: {
    fontSize: 13, fontWeight: '600', color: COLORS.primary,
  },

  // ── Activities grid
  activitiesGrid: {
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  activityRow: {
    justifyContent: 'space-between',
  },
  activityCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: 12,
    alignItems: 'center',
    width: (width - 48) / 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activityImgWrap: {
    position: 'relative',
    marginBottom: 8,
  },
  activityIconImage: {
    width: 62, height: 62, borderRadius: 14,
  },
  activityBadge: {
    position: 'absolute', top: -4, right: -4,
    backgroundColor: COLORS.accent,
    borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1,
    borderWidth: 1.5, borderColor: COLORS.bg,
  },
  activityBadgeText: {
    fontSize: 8, fontWeight: '800', color: COLORS.white, letterSpacing: 0.4,
  },
  activityName: {
    fontSize: 11, fontWeight: '600', color: COLORS.textMid, textAlign: 'center', lineHeight: 15,
  },
  emptySearch: {
    alignItems: 'center', paddingVertical: 30, paddingHorizontal: 20,
  },
  emptySearchText: {
    color: COLORS.textSoft, fontSize: 14,
  },

  // ── Promo banner
  promoBanner: {
    marginHorizontal: 20,
    marginBottom: 24,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  promoTitle: {
    fontSize: 15, fontWeight: '800', color: COLORS.white, marginBottom: 3,
  },
  promoSub: {
    fontSize: 12, color: 'rgba(255,255,255,0.72)',
  },
  promoArrow: {
    fontSize: 22, color: COLORS.accent, fontWeight: '700',
  },

  // ── Booking cards
  bookingsContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  bookingCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBg,
    borderRadius: 18,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bookingImage: {
    width: 62, height: 62,
    borderRadius: 13, marginRight: 12,
  },
  bookingContent: {
    flex: 1,
  },
  bookingTitle: {
    fontSize: 15, fontWeight: '700', color: COLORS.text,
  },
  bookingSubtitle: {
    fontSize: 12, color: COLORS.textSoft, marginTop: 2,
  },
  bookingChevron: {
    width: 28, height: 28,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    marginLeft: 8,
  },
  chevronText: {
    fontSize: 20, color: COLORS.primary, fontWeight: '700', lineHeight: 24,
  },

  // ── Explore
  exploreContent: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  exploreCard: {
    marginHorizontal: 7,
    borderRadius: 18,
    overflow: 'hidden',
    width: 150, height: 110,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  exploreImage: {
    width: '100%', height: '100%', resizeMode: 'cover',
  },
  exploreOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(30,10,40,0.42)',
    justifyContent: 'flex-end',
    padding: 10,
  },
  exploreLabel: {
    color: COLORS.white, fontSize: 13, fontWeight: '700', letterSpacing: 0.2,
  },
});
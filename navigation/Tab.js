import React, { useRef, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  Image,
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
import { useCart } from '../context/CartContext';
import HomeStack     from './HomeStack';
import CartScreen    from '../screens/CartScreen';
import SupportScreen from '../screens/SupportScreen';
import ProfileScreen from '../screens/ProfileScreen';

import homeIcon    from '../assets/homeIcon.png';
import orderIcon   from '../assets/orderIcon.png';
import supportIcon from '../assets/supportIcon.png';
import profileIcon from '../assets/profileIcon.png';

const Tab = createBottomTabNavigator();
const { width } = Dimensions.get('window');

const COLORS = {
  bar:     '#1e1b2e',   // dark navy-purple — matches the image bar
  pill:    '#3f2347',   // slightly lighter purple pill for active bg
  active:  '#ffffff',   // white icon + label when active
  inactive:'#8a8aa0',   // muted grey-purple when inactive
  badge:   '#ef4444',
};

const TABS = [
  { name: 'Home',    label: 'Home',    icon: homeIcon    },
  { name: 'Orders',  label: 'Orders',  icon: orderIcon   },
  { name: 'Support', label: 'Support', icon: supportIcon },
  { name: 'Profile', label: 'Profile', icon: profileIcon },
];

// ─── Single animated tab button ───────────────────────────────────────────────
const TabButton = ({ tab, isFocused, onPress, onLongPress, badgeCount }) => {
  // Pill scale + opacity animations
  const pillScale   = useRef(new Animated.Value(isFocused ? 1 : 0.7)).current;
  const pillOpacity = useRef(new Animated.Value(isFocused ? 1 : 0)).current;
  const iconScale   = useRef(new Animated.Value(isFocused ? 1.1 : 1)).current;
  const labelOpacity = useRef(new Animated.Value(isFocused ? 1 : 0.55)).current;
  const bounceAnim   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isFocused) {
      // Bounce icon up on select
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -6, duration: 160, useNativeDriver: true,
        }),
        Animated.spring(bounceAnim, {
          toValue: 0, tension: 120, friction: 6, useNativeDriver: true,
        }),
      ]).start();
    }

    Animated.parallel([
      Animated.spring(pillScale, {
        toValue: isFocused ? 1 : 0.7,
        tension: 80, friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(pillOpacity, {
        toValue: isFocused ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(iconScale, {
        toValue: isFocused ? 1.15 : 1,
        tension: 80, friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(labelOpacity, {
        toValue: isFocused ? 1 : 0.55,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isFocused]);

  return (
    <TouchableOpacity
      style={tabSt.btn}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.85}
    >
      {/* White pill highlight — active only */}
      <Animated.View style={[
        tabSt.pill,
        {
          opacity:   pillOpacity,
          transform: [{ scale: pillScale }],
        },
      ]} />

      {/* Icon + bounce */}
      <Animated.View style={[
        tabSt.iconWrap,
        { transform: [{ translateY: bounceAnim }, { scale: iconScale }] },
      ]}>
        <Image
          source={tab.icon}
          style={[
            tabSt.icon,
            { tintColor: isFocused ? COLORS.active : COLORS.inactive },
          ]}
        />

        {/* Badge */}
        {badgeCount > 0 && (
          <View style={tabSt.badge}>
            <Text style={tabSt.badgeTxt}>
              {badgeCount > 99 ? '99+' : badgeCount}
            </Text>
          </View>
        )}
      </Animated.View>

      {/* Label */}
      <Animated.Text style={[
        tabSt.label,
        {
          opacity: labelOpacity,
          color: isFocused ? COLORS.active : COLORS.inactive,
          fontWeight: isFocused ? '700' : '400',
        },
      ]}>
        {tab.label}
      </Animated.Text>
    </TouchableOpacity>
  );
};

const tabSt = StyleSheet.create({
  btn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    position: 'relative',
  },
  pill: {
    position: 'absolute',
    top: 6,
    width: 64,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 18,
  },
  iconWrap: {
    position: 'relative',
    marginBottom: 4,
  },
  icon: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -8,
    backgroundColor: COLORS.badge,
    borderRadius: 9,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: COLORS.bar,
  },
  badgeTxt: {
    fontSize: 8,
    fontWeight: '800',
    color: '#fff',
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.2,
  },
});

// ─── Custom Tab Bar ───────────────────────────────────────────────────────────
const CustomTabBar = ({ state, descriptors, navigation, cartCount }) => {
  // Sliding indicator animation
  const tabWidth  = width / TABS.length;
  const slideAnim = useRef(new Animated.Value(state.index * tabWidth)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: state.index * tabWidth,
      tension: 70,
      friction: 10,
      useNativeDriver: true,
    }).start();
  }, [state.index]);

  return (
    <View style={barSt.container}>
      {/* ── Sliding active pill underline ── */}
      <Animated.View style={[
        barSt.slideIndicator,
        {
          width: tabWidth - 24,
          transform: [{
            translateX: Animated.add(slideAnim, new Animated.Value(12)),
          }],
        },
      ]} />

      {/* ── Tab buttons ── */}
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const tab       = TABS[index];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const onLongPress = () => {
          navigation.emit({ type: 'tabLongPress', target: route.key });
        };

        const badgeCount = route.name === 'Orders' ? cartCount : 0;

        return (
          <TabButton
            key={route.key}
            tab={tab}
            isFocused={isFocused}
            onPress={onPress}
            onLongPress={onLongPress}
            badgeCount={badgeCount}
          />
        );
      })}
    </View>
  );
};

const barSt = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.bar,
    height: Platform.OS === 'ios' ? 82 : 68,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingTop: 6,
    paddingHorizontal: 8,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    // Shadow above the bar
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  slideIndicator: {
    position: 'absolute',
    top: 6,
    height: 38,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 19,
    zIndex: 0,
  },
});

// ─── Tabs Navigator ───────────────────────────────────────────────────────────
export default function Tabs() {
  const { getCartCount } = useCart();
  const cartCount = getCartCount?.() ?? 0;

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} cartCount={cartCount} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home"    component={HomeStack}     />
      <Tab.Screen name="Orders"  component={CartScreen}    />
      <Tab.Screen name="Support" component={SupportScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
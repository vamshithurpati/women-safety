// src/screens/OnboardingScreen.js
// ============================================================
//  Onboarding Screen — First time the user opens the app
//  Collects their name + trusted contact, then goes to Home
// ============================================================

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Animated, Dimensions, ScrollView, KeyboardAvoidingView,
  Platform, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, FONTS, SPACING, RADIUS } from '../utils/theme';

const { width, height } = Dimensions.get('window');

export default function OnboardingScreen({ navigation }) {
  const [step, setStep] = useState(0); // Which onboarding page we're on
  const [userName, setUserName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactRelation, setContactRelation] = useState('Mother');

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Check if user already completed onboarding
    checkExistingSetup();
    // Start entrance animation
    animateIn();
    // Start the pulse animation on the shield logo
    startPulse();
  }, []);

  const checkExistingSetup = async () => {
    const setup = await AsyncStorage.getItem('setup_complete');
    if (setup === 'true') {
      navigation.replace('Home');
    }
  };

  const animateIn = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();
  };

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1.0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  };

  const handleNext = async () => {
    if (step === 0) {
      if (!userName.trim()) {
        Alert.alert('Name Required', 'Please enter your name to continue.');
        return;
      }
      await AsyncStorage.setItem('user_name', userName.trim());
      setStep(1);
      animateIn();
    } else if (step === 1) {
      if (!contactName.trim() || !contactPhone.trim()) {
        Alert.alert('Contact Required', 'Please enter your trusted contact\'s name and phone number.');
        return;
      }
      // Validate phone number format
      const phoneRegex = /^\+?[0-9]{10,13}$/;
      if (!phoneRegex.test(contactPhone.replace(/\s/g, ''))) {
        Alert.alert('Invalid Phone', 'Please enter a valid phone number with country code (e.g. +918639144220)');
        return;
      }
      // Save trusted contact
      const contact = { name: contactName, phone: contactPhone, relationship: contactRelation };
      await AsyncStorage.setItem('trusted_contact', JSON.stringify(contact));
      await AsyncStorage.setItem('setup_complete', 'true');
      
      setStep(2); // Show success screen
      animateIn();

      // Auto-navigate to home after 2.5 seconds
      setTimeout(() => navigation.replace('Home'), 2500);
    }
  };

  // ---- STEP 0: Welcome + Name ----
  const renderWelcome = () => (
    <View style={styles.stepContainer}>
      {/* Animated Shield Logo */}
      <Animated.View style={[styles.logoContainer, { transform: [{ scale: pulseAnim }] }]}>
        <LinearGradient
          colors={['#A855F7', '#EC4899']}
          style={styles.logoGradient}
        >
          <Text style={styles.logoIcon}>🛡️</Text>
        </LinearGradient>
        {/* Glow rings */}
        <View style={[styles.glowRing, { width: 120, height: 120, opacity: 0.3 }]} />
        <View style={[styles.glowRing, { width: 150, height: 150, opacity: 0.15 }]} />
      </Animated.View>

      <Text style={styles.appName}>SHAKTI SHIELD</Text>
      <Text style={styles.appTagline}>A I  ·  S A F E T Y  ·  C O M P A N I O N</Text>

      <View style={styles.divider} />

      <Text style={styles.welcomeText}>
        Your 24/7 AI guardian that listens, detects, and responds to distress — automatically.
      </Text>

      <Text style={styles.label}>What's your name?</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        placeholderTextColor={COLORS.text_hint}
        value={userName}
        onChangeText={setUserName}
        autoFocus
        returnKeyType="next"
        onSubmitEditing={handleNext}
      />

      <TouchableOpacity style={styles.primaryButton} onPress={handleNext} activeOpacity={0.8}>
        <LinearGradient colors={['#A855F7', '#EC4899']} style={styles.buttonGradient} start={{x:0,y:0}} end={{x:1,y:0}}>
          <Text style={styles.buttonText}>Get Protected →</Text>
        </LinearGradient>
      </TouchableOpacity>

      <Text style={styles.footerText}>Binary Beast · CMR College of Engineering & Technology</Text>
    </View>
  );

  // ---- STEP 1: Trusted Contact Setup ----
  const renderContactSetup = () => (
    <View style={styles.stepContainer}>
      <View style={styles.stepBadge}>
        <Text style={styles.stepBadgeText}>Step 2 of 2</Text>
      </View>
      
      <Text style={styles.stepTitle}>Your Guardian Angel</Text>
      <Text style={styles.stepSubtitle}>
        Who should receive an emergency SMS alert when you need help?
      </Text>

      <Text style={styles.label}>Contact Name</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Mom, Dad, Sister"
        placeholderTextColor={COLORS.text_hint}
        value={contactName}
        onChangeText={setContactName}
        autoFocus
      />

      <Text style={styles.label}>Phone Number (with country code)</Text>
      <TextInput
        style={styles.input}
        placeholder="+918639144220"
        placeholderTextColor={COLORS.text_hint}
        value={contactPhone}
        onChangeText={setContactPhone}
        keyboardType="phone-pad"
      />

      <Text style={styles.label}>Relationship</Text>
      <View style={styles.relationRow}>
        {['Mother', 'Father', 'Sister', 'Friend'].map(rel => (
          <TouchableOpacity
            key={rel}
            style={[styles.relationChip, contactRelation === rel && styles.relationChipActive]}
            onPress={() => setContactRelation(rel)}
          >
            <Text style={[styles.relationChipText, contactRelation === rel && styles.relationChipTextActive]}>
              {rel}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoIcon}>📱</Text>
        <Text style={styles.infoText}>
          When a distress keyword is detected, an SMS with your live GPS location will be sent instantly.
        </Text>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={handleNext} activeOpacity={0.8}>
        <LinearGradient colors={['#A855F7', '#EC4899']} style={styles.buttonGradient} start={{x:0,y:0}} end={{x:1,y:0}}>
          <Text style={styles.buttonText}>Activate Protection →</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  // ---- STEP 2: Success ----
  const renderSuccess = () => (
    <View style={[styles.stepContainer, { alignItems: 'center' }]}>
      <Text style={{ fontSize: 80, marginBottom: 20 }}>✨</Text>
      <Text style={[styles.appName, { color: COLORS.success }]}>You Are Protected</Text>
      <Text style={styles.stepSubtitle}>
        Welcome, {userName}!{'\n'}SHAKTI SHIELD is now active.{'\n\n'}
        Your guardian: {contactName}
      </Text>
      <View style={styles.activatingIndicator}>
        <Text style={styles.activatingText}>Starting your protection...</Text>
      </View>
    </View>
  );

  return (
    <LinearGradient colors={['#0D0A1A', '#120F22', '#1A1530']} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
              {step === 0 && renderWelcome()}
              {step === 1 && renderContactSetup()}
              {step === 2 && renderSuccess()}
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: SPACING.xl, justifyContent: 'center' },
  stepContainer: { flex: 1, paddingVertical: SPACING.xl },
  
  logoContainer: { alignItems: 'center', marginBottom: SPACING.xl, position: 'relative' },
  logoGradient: {
    width: 90, height: 90, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
  },
  logoIcon: { fontSize: 44 },
  glowRing: {
    position: 'absolute', borderRadius: 999,
    borderWidth: 1, borderColor: '#A855F7',
  },

  appName: {
    fontSize: FONTS.size_3xl, fontWeight: FONTS.black,
    color: COLORS.text_primary, textAlign: 'center',
    letterSpacing: 4,
  },
  appTagline: {
    fontSize: FONTS.size_sm, color: COLORS.purple_light,
    textAlign: 'center', letterSpacing: 3, marginTop: 4,
  },
  divider: {
    height: 1, backgroundColor: 'rgba(168,85,247,0.3)',
    marginVertical: SPACING.xl,
  },
  welcomeText: {
    fontSize: FONTS.size_base, color: COLORS.text_secondary,
    textAlign: 'center', lineHeight: 24, marginBottom: SPACING.xl,
  },

  stepBadge: {
    alignSelf: 'flex-start', backgroundColor: 'rgba(168,85,247,0.2)',
    borderWidth: 1, borderColor: 'rgba(168,85,247,0.4)',
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full, marginBottom: SPACING.lg,
  },
  stepBadgeText: { color: COLORS.purple_light, fontSize: FONTS.size_sm, fontWeight: FONTS.semibold },

  stepTitle: {
    fontSize: FONTS.size_2xl, fontWeight: FONTS.bold,
    color: COLORS.text_primary, marginBottom: SPACING.sm,
  },
  stepSubtitle: {
    fontSize: FONTS.size_base, color: COLORS.text_secondary,
    lineHeight: 24, marginBottom: SPACING.xl,
  },

  label: {
    fontSize: FONTS.size_sm, fontWeight: FONTS.semibold,
    color: COLORS.purple_light, marginBottom: SPACING.sm,
    letterSpacing: 1, textTransform: 'uppercase',
  },
  input: {
    backgroundColor: 'rgba(26,21,48,0.8)',
    borderWidth: 1, borderColor: 'rgba(168,85,247,0.3)',
    borderRadius: RADIUS.md, padding: SPACING.base,
    color: COLORS.text_primary, fontSize: FONTS.size_base,
    marginBottom: SPACING.lg,
  },

  relationRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.lg },
  relationChip: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(168,85,247,0.3)',
    backgroundColor: 'rgba(26,21,48,0.8)',
  },
  relationChipActive: {
    backgroundColor: 'rgba(168,85,247,0.25)', borderColor: COLORS.purple_primary,
  },
  relationChipText: { color: COLORS.text_muted, fontSize: FONTS.size_sm },
  relationChipTextActive: { color: COLORS.purple_primary, fontWeight: FONTS.semibold },

  infoCard: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: 'rgba(59,130,246,0.1)', borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.3)', borderRadius: RADIUS.md,
    padding: SPACING.base, marginBottom: SPACING.xl, gap: SPACING.sm,
  },
  infoIcon: { fontSize: 20 },
  infoText: { flex: 1, color: COLORS.blue_cyber, fontSize: FONTS.size_sm, lineHeight: 20 },

  primaryButton: { borderRadius: RADIUS.full, overflow: 'hidden', marginBottom: SPACING.lg },
  buttonGradient: { padding: SPACING.base + 2, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: FONTS.size_md, fontWeight: FONTS.bold, letterSpacing: 0.5 },

  footerText: {
    textAlign: 'center', color: COLORS.text_hint,
    fontSize: FONTS.size_xs, marginTop: SPACING.sm,
  },

  activatingIndicator: {
    marginTop: SPACING.xl, paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md, backgroundColor: 'rgba(16,185,129,0.15)',
    borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.success,
  },
  activatingText: { color: COLORS.success, fontWeight: FONTS.semibold },
});

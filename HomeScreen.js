/**
 * HOME SCREEN — The main shield control center
 * ─────────────────────────────────────────────────────
 * This is the first screen users see.
 * Features:
 * - Animated SHAKTI SHIELD logo
 * - Big protection toggle button
 * - Live monitoring status
 * - Quick SOS manual trigger (for emergencies + demos)
 * - Status indicators
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  ScrollView, Alert, StatusBar, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/appStore';
import { initializeAudio, startVoiceMonitoring, stopVoiceMonitoring, simulateKeywordDetection } from '../services/voiceMonitor';
import { requestLocationPermission } from '../services/location';
import { triggerSOS } from '../services/sos';
import SOSModal from '../components/SOSModal';
import PulseRing from '../components/PulseRing';
import { COLORS, FONTS } from '../utils/theme';

const { width, height } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const {
    isProtectionActive, setProtectionActive,
    monitoringStatus, setMonitoringStatus,
    sosActive, startSOS, completeSOS, updateSOSProgress,
    alertHistory, loadAlertHistory,
  } = useAppStore();
  
  const [isStarting, setIsStarting] = useState(false);
  const [currentSOSResult, setCurrentSOSResult] = useState(null);
  
  // Animations
  const shieldScale = useRef(new Animated.Value(1)).current;
  const shieldOpacity = useRef(new Animated.Value(1)).current;
  const statusFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadAlertHistory();
    startStatusAnimation();
  }, []);

  const startStatusAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(statusFade, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(statusFade, { toValue: 0.3, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  };

  // Shield pulse animation when active
  useEffect(() => {
    if (isProtectionActive) {
      Animated.loop(
        Animated.sequence([
          Animated.spring(shieldScale, { toValue: 1.08, useNativeDriver: true, tension: 50 }),
          Animated.spring(shieldScale, { toValue: 1.0, useNativeDriver: true, tension: 50 }),
        ])
      ).start();
    } else {
      shieldScale.setValue(1);
    }
  }, [isProtectionActive]);

  /**
   * Toggle protection ON or OFF
   */
  const handleProtectionToggle = async () => {
    if (isStarting) return; // Prevent double-tap
    
    if (isProtectionActive) {
      // TURN OFF
      await stopVoiceMonitoring();
      setProtectionActive(false);
      setMonitoringStatus('Tap shield to activate protection');
    } else {
      // TURN ON
      setIsStarting(true);
      setMonitoringStatus('Initializing...');
      
      try {
        // Request permissions
        const hasLocation = await requestLocationPermission();
        if (!hasLocation) {
          Alert.alert(
            'Location Required',
            'SHAKTI SHIELD needs your location to send emergency alerts with your exact position. Please enable location in Settings.',
            [{ text: 'OK' }]
          );
        }
        
        // Initialize audio
        await initializeAudio();
        
        // Start monitoring with keyword detection callback
        await startVoiceMonitoring(
          handleKeywordDetected,    // Called when keyword detected
          (status) => setMonitoringStatus(status)  // Status updates
        );
        
        setProtectionActive(true);
        setMonitoringStatus('Listening for distress keywords...');
        
      } catch (error) {
        Alert.alert(
          'Setup Error',
          `Could not start protection: ${error.message}\n\nPlease check microphone permissions in Settings.`
        );
        setMonitoringStatus('Error — tap to retry');
      }
      
      setIsStarting(false);
    }
  };

  /**
   * Called when voice monitoring detects a distress keyword
   */
  const handleKeywordDetected = async (detectionData) => {
    console.log('🚨 Keyword detected:', detectionData.keyword);
    startSOS();
    
    try {
      const result = await triggerSOS(
        detectionData.keyword,
        (progress) => updateSOSProgress(progress)
      );
      
      setCurrentSOSResult(result);
      completeSOS(result);
    } catch (error) {
      console.error('SOS failed:', error);
      Alert.alert('SOS Error', 'Emergency alert could not be fully sent. Please call 112 immediately.');
    }
  };

  /**
   * Manual SOS button (for demo and panic situations)
   */
  const handleManualSOS = () => {
    Alert.alert(
      '🚨 MANUAL SOS',
      'This will immediately send an emergency alert with your location. Use only in genuine emergencies.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'SEND SOS NOW', 
          style: 'destructive',
          onPress: () => {
            if (isProtectionActive) {
              simulateKeywordDetection('MANUAL SOS');
            } else {
              // Even if monitoring is off, manual SOS still works
              handleKeywordDetected({ keyword: 'MANUAL SOS', timestamp: new Date().toISOString() });
            }
          }
        },
      ]
    );
  };

  /**
   * DEMO button — for hackathon judges
   * Simulates a keyword detection so they can see the full workflow
   */
  const handleDemo = () => {
    if (!isProtectionActive) {
      Alert.alert('Demo Mode', 'Please activate protection first, then use Demo to simulate detection.');
      return;
    }
    simulateKeywordDetection('help');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      
      {/* Background gradient */}
      <LinearGradient
        colors={[COLORS.background, '#120025', '#0a0015']}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Decorative grid lines */}
      <View style={styles.gridOverlay} pointerEvents="none">
        {[...Array(8)].map((_, i) => (
          <View key={i} style={[styles.gridLine, { top: i * (height / 8) }]} />
        ))}
      </View>

      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* ── HEADER ─────────────────────────────────────────── */}
          <View style={styles.header}>
            <Text style={styles.teamLabel}>BINARY BEAST  •  CMR CET</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
              <Text style={styles.settingsIcon}>⚙️</Text>
            </TouchableOpacity>
          </View>
          
          {/* ── LOGO & TITLE ────────────────────────────────────── */}
          <View style={styles.titleSection}>
            <Text style={styles.appTitle}>SHAKTI</Text>
            <Text style={styles.appTitleAccent}>SHIELD AI</Text>
            <Text style={styles.appSubtitle}>Smart Safety Watch Companion</Text>
          </View>

          {/* ── MAIN SHIELD BUTTON ──────────────────────────────── */}
          <View style={styles.shieldSection}>
            
            {/* Pulse rings behind the shield */}
            {isProtectionActive && (
              <>
                <PulseRing size={260} delay={0} color={COLORS.primary} />
                <PulseRing size={300} delay={500} color={COLORS.accent} />
                <PulseRing size={340} delay={1000} color={COLORS.primary} />
              </>
            )}
            
            {/* The main shield button */}
            <Animated.View style={{ transform: [{ scale: shieldScale }] }}>
              <TouchableOpacity
                onPress={handleProtectionToggle}
                disabled={isStarting}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={isProtectionActive 
                    ? [COLORS.primary, COLORS.primaryDark, '#4a0080']
                    : ['#1a1a2e', '#16213e', '#0f3460']
                  }
                  style={[styles.shieldButton, isProtectionActive && styles.shieldButtonActive]}
                >
                  <Text style={styles.shieldIcon}>🛡️</Text>
                  <Text style={styles.shieldStatusText}>
                    {isStarting ? 'STARTING...' : isProtectionActive ? 'PROTECTED' : 'TAP TO PROTECT'}
                  </Text>
                  <Text style={styles.shieldSubText}>
                    {isStarting ? 'Please wait' : isProtectionActive ? 'Tap to disable' : 'Activate Shield'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>

          {/* ── STATUS CARD ──────────────────────────────────────── */}
          <View style={styles.statusCard}>
            <LinearGradient
              colors={['rgba(139,92,246,0.15)', 'rgba(236,72,153,0.08)']}
              style={styles.statusCardGradient}
            >
              <View style={styles.statusRow}>
                <Animated.View style={[
                  styles.statusDot,
                  { backgroundColor: isProtectionActive ? COLORS.success : COLORS.muted },
                  isProtectionActive && { opacity: statusFade }
                ]} />
                <Text style={styles.statusText}>{monitoringStatus}</Text>
              </View>
              
              <View style={styles.statsRow}>
                <View style={styles.stat}>
                  <Text style={styles.statNumber}>{alertHistory.length}</Text>
                  <Text style={styles.statLabel}>Alerts Sent</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                  <Text style={styles.statNumber}>{isProtectionActive ? 'ON' : 'OFF'}</Text>
                  <Text style={styles.statLabel}>Shield Status</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                  <Text style={styles.statNumber}>24/7</Text>
                  <Text style={styles.statLabel}>Monitoring</Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* ── KEYWORD INDICATORS ───────────────────────────────── */}
          <View style={styles.keywordsSection}>
            <Text style={styles.sectionTitle}>ACTIVE KEYWORDS</Text>
            <View style={styles.keywordGrid}>
              {['Help', 'Save Me', 'Danger', 'Stop', 'Bachao', 'SOS'].map(kw => (
                <View key={kw} style={styles.keywordChip}>
                  <Text style={styles.keywordText}>{kw}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── ACTION BUTTONS ───────────────────────────────────── */}
          <View style={styles.actionButtons}>
            {/* Manual SOS */}
            <TouchableOpacity onPress={handleManualSOS} activeOpacity={0.8}>
              <LinearGradient
                colors={['#cc0033', '#880022']}
                style={styles.manualSOSButton}
              >
                <Text style={styles.manualSOSIcon}>🆘</Text>
                <Text style={styles.manualSOSText}>MANUAL SOS</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            {/* Demo trigger */}
            <TouchableOpacity 
              onPress={handleDemo}
              style={styles.demoButton}
              activeOpacity={0.8}
            >
              <Text style={styles.demoText}>🎬 Demo</Text>
            </TouchableOpacity>
          </View>

          {/* ── NAVIGATION QUICK ACTIONS ─────────────────────────── */}
          <View style={styles.quickNav}>
            <TouchableOpacity 
              style={styles.quickNavItem}
              onPress={() => navigation.navigate('History')}
            >
              <Text style={styles.quickNavIcon}>📋</Text>
              <Text style={styles.quickNavText}>Alert History</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickNavItem}
              onPress={() => navigation.navigate('Settings')}
            >
              <Text style={styles.quickNavIcon}>⚙️</Text>
              <Text style={styles.quickNavText}>Settings</Text>
            </TouchableOpacity>
          </View>

          {/* Bottom padding */}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>

      {/* ── SOS MODAL (full screen overlay during emergency) ─── */}
      <SOSModal
        visible={sosActive}
        result={currentSOSResult}
        onDismiss={() => setCurrentSOSResult(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  safeArea: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  
  gridOverlay: { ...StyleSheet.absoluteFillObject, opacity: 0.03 },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: '#ffffff' },
  
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 16, paddingBottom: 8,
  },
  teamLabel: { color: COLORS.muted, fontSize: 11, letterSpacing: 1.5, fontFamily: FONTS.mono },
  settingsIcon: { fontSize: 22 },
  
  titleSection: { alignItems: 'center', marginTop: 8, marginBottom: 20 },
  appTitle: {
    fontSize: 42, fontWeight: '900', color: COLORS.text,
    letterSpacing: 8, lineHeight: 48,
  },
  appTitleAccent: {
    fontSize: 42, fontWeight: '900',
    color: 'transparent', letterSpacing: 8, lineHeight: 48,
    // Simulate gradient text with a border effect
    textShadowColor: COLORS.primary, textShadowRadius: 20,
  },
  appSubtitle: {
    color: COLORS.muted, fontSize: 13, letterSpacing: 2,
    marginTop: 6, textAlign: 'center',
  },
  
  shieldSection: {
    alignItems: 'center', justifyContent: 'center',
    height: 260, marginBottom: 24,
  },
  shieldButton: {
    width: 200, height: 200, borderRadius: 100,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(139,92,246,0.4)',
  },
  shieldButtonActive: {
    borderColor: COLORS.primary, shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 30,
    elevation: 20,
  },
  shieldIcon: { fontSize: 52, marginBottom: 8 },
  shieldStatusText: {
    color: COLORS.text, fontSize: 13, fontWeight: '800', letterSpacing: 2,
  },
  shieldSubText: { color: COLORS.muted, fontSize: 11, marginTop: 2 },
  
  statusCard: {
    borderRadius: 16, overflow: 'hidden', marginBottom: 20,
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.2)',
  },
  statusCardGradient: { padding: 16 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  statusText: { color: COLORS.textSecondary, fontSize: 13, flex: 1 },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statNumber: { color: COLORS.primary, fontSize: 24, fontWeight: '800' },
  statLabel: { color: COLORS.muted, fontSize: 11, marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.1)' },
  
  keywordsSection: { marginBottom: 20 },
  sectionTitle: {
    color: COLORS.muted, fontSize: 11, letterSpacing: 2,
    marginBottom: 10, fontFamily: FONTS.mono,
  },
  keywordGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  keywordChip: {
    backgroundColor: 'rgba(139,92,246,0.15)',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6,
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)',
  },
  keywordText: { color: COLORS.primary, fontSize: 12, fontWeight: '600' },
  
  actionButtons: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  manualSOSButton: {
    flex: 1, borderRadius: 14, padding: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  manualSOSIcon: { fontSize: 20 },
  manualSOSText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  demoButton: {
    backgroundColor: 'rgba(139,92,246,0.15)', borderRadius: 14, padding: 16,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)',
    paddingHorizontal: 20,
  },
  demoText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  
  quickNav: { flexDirection: 'row', gap: 12 },
  quickNavItem: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14, padding: 16, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  quickNavIcon: { fontSize: 24, marginBottom: 6 },
  quickNavText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
});

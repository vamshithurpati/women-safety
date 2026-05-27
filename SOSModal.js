/**
 * SOS MODAL — Full-screen emergency overlay
 */

import React, { useEffect, useRef } from 'react';
import {
  Modal, View, Text, StyleSheet, Animated, TouchableOpacity,
  ScrollView, Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '../store/appStore';
import { COLORS } from '../utils/theme';

export default function SOSModal({ visible, result, onDismiss }) {
  const { sosProgress } = useAppStore();
  
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 8, duration: 80, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -8, duration: 80, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 8, duration: 80, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 80, useNativeDriver: true }),
      ]).start();
      
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1.0, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [visible]);

  useEffect(() => {
    if (sosProgress) {
      Animated.timing(progressAnim, {
        toValue: sosProgress.progress || 0,
        duration: 400,
        useNativeDriver: false,
      }).start();
    }
  }, [sosProgress]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const isComplete = result !== null && result !== undefined;
  const isVisible = visible || isComplete;

  if (!isVisible) return null;

  return (
    <Modal visible={isVisible} transparent={false} animationType="slide">
      <LinearGradient colors={['#1a0000', '#2d0000', '#0a0015']} style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          
          {!isComplete ? (
            <>
              <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
                <Text style={styles.sosLabel}>🚨 S·O·S 🚨</Text>
              </Animated.View>
              <Text style={styles.alertTitle}>EMERGENCY ALERT</Text>
              <Text style={styles.alertSubtitle}>SENDING NOW</Text>
              <Animated.Text style={[styles.bigSOS, { transform: [{ scale: pulseAnim }] }]}>
                🆘
              </Animated.Text>
              <View style={styles.stepCard}>
                <Text style={styles.stepMessage}>{sosProgress?.message || 'Initializing...'}</Text>
                <View style={styles.progressTrack}>
                  <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
                </View>
                <Text style={styles.progressPercent}>
                  {Math.round((sosProgress?.progress || 0) * 100)}%
                </Text>
              </View>
              <Text style={styles.pleaseWait}>Please stay calm.{'\n'}Help is being notified.</Text>
            </>
          ) : (
            <>
              <Text style={styles.checkmark}>✅</Text>
              <Text style={styles.completeTitle}>SOS SENT</Text>
              <Text style={styles.completeSubtitle}>Emergency alert dispatched</Text>
              <View style={styles.resultCard}>
                <ResultRow icon="⚠️" label="Keyword Detected" value={result?.keyword} />
                <ResultRow icon="📍" label="Location" value={result?.address || 'Captured'} />
                <ResultRow icon="📱" label="Contact Notified" value={result?.emergencyContact} />
                <ResultRow 
                  icon={result?.smsSent ? '✉️' : '⚠️'} 
                  label="SMS Status" 
                  value={result?.smsSent ? (result?.demoMode ? 'Sent (Demo Mode)' : 'Delivered ✓') : 'Failed — call 112!'} 
                  valueColor={result?.smsSent ? COLORS.success : '#ff4444'}
                />
                <ResultRow icon="⏱️" label="Response Time" value={`${((result?.elapsedMs || 0) / 1000).toFixed(1)}s`} />
              </View>
              
              {result?.location?.mapsLink && (
                <TouchableOpacity style={styles.mapsButton} onPress={() => Linking.openURL(result.location.mapsLink)}>
                  <Text style={styles.mapsButtonText}>🗺️ View Location on Maps</Text>
                </TouchableOpacity>
              )}
              
              <View style={styles.falseAlarmNote}>
                <Text style={styles.falseAlarmText}>False alarm? Reply "SAFE" to your emergency contact.</Text>
              </View>
              
              <TouchableOpacity style={styles.dismissButton} onPress={onDismiss}>
                <Text style={styles.dismissText}>I AM SAFE — CONTINUE</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </LinearGradient>
    </Modal>
  );
}

function ResultRow({ icon, label, value, valueColor }) {
  return (
    <View style={styles.resultRow}>
      <Text style={styles.resultIcon}>{icon}</Text>
      <View style={styles.resultTextGroup}>
        <Text style={styles.resultLabel}>{label}</Text>
        <Text style={[styles.resultValue, valueColor && { color: valueColor }]}>{value || 'N/A'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, paddingTop: 60 },
  sosLabel: { fontSize: 28, fontWeight: '900', letterSpacing: 8, color: '#ff3333', textAlign: 'center', marginBottom: 8 },
  alertTitle: { fontSize: 32, fontWeight: '900', color: '#ffffff', letterSpacing: 4, textAlign: 'center' },
  alertSubtitle: { fontSize: 18, color: '#ff6666', letterSpacing: 6, marginBottom: 20, textAlign: 'center' },
  bigSOS: { fontSize: 80, textAlign: 'center', marginBottom: 30 },
  stepCard: { width: '100%', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,80,80,0.3)' },
  stepMessage: { color: '#ffffff', fontSize: 16, textAlign: 'center', marginBottom: 16, fontWeight: '600' },
  progressTrack: { height: 8, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: '#ff3333', borderRadius: 4 },
  progressPercent: { color: '#ff6666', textAlign: 'center', fontSize: 14, fontWeight: '700' },
  pleaseWait: { color: 'rgba(255,255,255,0.6)', textAlign: 'center', fontSize: 16, lineHeight: 24 },
  checkmark: { fontSize: 72, marginBottom: 16, textAlign: 'center' },
  completeTitle: { fontSize: 36, fontWeight: '900', color: '#ffffff', letterSpacing: 4, textAlign: 'center' },
  completeSubtitle: { color: COLORS.success, fontSize: 16, letterSpacing: 2, marginBottom: 24, textAlign: 'center' },
  resultCard: { width: '100%', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', gap: 12 },
  resultRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  resultIcon: { fontSize: 18, marginTop: 2 },
  resultTextGroup: { flex: 1 },
  resultLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11, letterSpacing: 1 },
  resultValue: { color: '#ffffff', fontSize: 14, fontWeight: '600', marginTop: 2 },
  mapsButton: { backgroundColor: 'rgba(52,168,83,0.2)', borderRadius: 12, padding: 14, width: '100%', alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: 'rgba(52,168,83,0.4)' },
  mapsButtonText: { color: '#4ade80', fontSize: 15, fontWeight: '700' },
  falseAlarmNote: { backgroundColor: 'rgba(255,200,0,0.1)', borderRadius: 10, padding: 12, width: '100%', marginBottom: 20 },
  falseAlarmText: { color: '#ffd700', textAlign: 'center', fontSize: 13 },
  dismissButton: { backgroundColor: COLORS.primary, borderRadius: 14, padding: 18, width: '100%', alignItems: 'center' },
  dismissText: { color: '#ffffff', fontSize: 15, fontWeight: '900', letterSpacing: 2 },
});

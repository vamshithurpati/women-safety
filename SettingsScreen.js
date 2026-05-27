/**
 * SETTINGS SCREEN
 */
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/appStore';
import { saveEmergencyContact, DISTRESS_KEYWORDS } from '../services/sms';
import { COLORS } from '../utils/theme';

export default function SettingsScreen() {
  const { emergencyContact, userName, updateSettings } = useAppStore();
  const [contactInput, setContactInput] = useState(emergencyContact);
  const [nameInput, setNameInput] = useState(userName);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (!contactInput.startsWith('+') || contactInput.length < 10) {
      Alert.alert('Invalid Number', 'Please enter a valid phone number with country code (e.g., +918639144220)');
      return;
    }
    
    await saveEmergencyContact(contactInput);
    updateSettings({ emergencyContact: contactInput, userName: nameInput });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.background, '#120025']} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>SETTINGS</Text>

          {/* Emergency Contact */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🚨 EMERGENCY CONTACT</Text>
            <Text style={styles.sectionDesc}>
              This number will receive SMS alerts when a distress keyword is detected.
              Must include country code (e.g., +91 for India).
            </Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput
                style={styles.input}
                value={contactInput}
                onChangeText={setContactInput}
                keyboardType="phone-pad"
                placeholder="+918639144220"
                placeholderTextColor={COLORS.muted}
              />
            </View>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>Your Name</Text>
              <TextInput
                style={styles.input}
                value={nameInput}
                onChangeText={setNameInput}
                placeholder="Your name"
                placeholderTextColor={COLORS.muted}
              />
            </View>
            <TouchableOpacity
              style={[styles.saveButton, saved && styles.saveButtonSuccess]}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>
                {saved ? '✅ Saved!' : 'Save Settings'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Active Keywords */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🎙️ ACTIVE KEYWORDS</Text>
            <Text style={styles.sectionDesc}>
              SHAKTI SHIELD listens for these words/phrases in English, Hindi, and Telugu:
            </Text>
            <View style={styles.keywordGrid}>
              {DISTRESS_KEYWORDS.map(kw => (
                <View key={kw} style={styles.keywordChip}>
                  <Text style={styles.keywordText}>{kw}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* About */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ℹ️ ABOUT</Text>
            <View style={styles.aboutCard}>
              <AboutRow label="App" value="SHAKTI SHIELD AI v1.0" />
              <AboutRow label="Team" value="Binary Beast" />
              <AboutRow label="College" value="CMR College of Engineering & Technology" />
              <AboutRow label="Hackathon" value="AI Hackathon — Women Safety" />
              <AboutRow label="Backend" value="Supabase" />
              <AboutRow label="SMS" value="Twilio" />
            </View>
          </View>

          {/* Emergency Numbers */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🆘 EMERGENCY NUMBERS (INDIA)</Text>
            <View style={styles.aboutCard}>
              <AboutRow label="Police" value="100" />
              <AboutRow label="Women Helpline" value="1091" />
              <AboutRow label="Emergency" value="112" />
              <AboutRow label="Ambulance" value="108" />
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function AboutRow({ label, value }) {
  return (
    <View style={styles.aboutRow}>
      <Text style={styles.aboutLabel}>{label}</Text>
      <Text style={styles.aboutValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20 },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '900', letterSpacing: 3, marginBottom: 24 },
  section: { marginBottom: 28 },
  sectionTitle: { color: COLORS.primary, fontSize: 12, fontWeight: '800', letterSpacing: 2, marginBottom: 8 },
  sectionDesc: { color: COLORS.muted, fontSize: 13, lineHeight: 20, marginBottom: 16 },
  inputWrapper: { marginBottom: 14 },
  inputLabel: { color: COLORS.textSecondary, fontSize: 12, marginBottom: 6 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 12, padding: 14,
    color: COLORS.text, fontSize: 15, borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)',
  },
  saveButton: { backgroundColor: COLORS.primary, borderRadius: 12, padding: 16, alignItems: 'center' },
  saveButtonSuccess: { backgroundColor: '#16a34a' },
  saveButtonText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  keywordGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  keywordChip: { backgroundColor: 'rgba(139,92,246,0.15)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)' },
  keywordText: { color: COLORS.primary, fontSize: 12, fontWeight: '600' },
  aboutCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, gap: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  aboutRow: { flexDirection: 'row', justifyContent: 'space-between' },
  aboutLabel: { color: COLORS.muted, fontSize: 13 },
  aboutValue: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600', flex: 1, textAlign: 'right' },
});

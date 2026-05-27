/**
 * HISTORY SCREEN — Alert log
 */
import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/appStore';
import { COLORS } from '../utils/theme';

export default function HistoryScreen() {
  const { alertHistory, clearHistory } = useAppStore();

  const handleClear = () => {
    Alert.alert('Clear History', 'Delete all alert records? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete All', style: 'destructive', onPress: clearHistory },
    ]);
  };

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true,
      });
    } catch { return iso; }
  };

  const renderAlert = ({ item, index }) => (
    <View style={styles.alertCard}>
      <LinearGradient
        colors={['rgba(139,92,246,0.12)', 'rgba(236,72,153,0.06)']}
        style={styles.alertCardGradient}
      >
        <View style={styles.alertHeader}>
          <View style={styles.alertBadge}>
            <Text style={styles.alertNumber}>#{alertHistory.length - index}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.alertKeyword}>"{item.keyword}"</Text>
            <Text style={styles.alertTime}>{formatDate(item.timestamp)}</Text>
          </View>
          <View style={[styles.smsStatus, { backgroundColor: item.smsSent ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)' }]}>
            <Text style={{ color: item.smsSent ? COLORS.success : COLORS.danger, fontSize: 12, fontWeight: '700' }}>
              {item.smsSent ? 'SMS ✓' : 'SMS ✗'}
            </Text>
          </View>
        </View>
        
        <View style={styles.alertDetails}>
          <Text style={styles.alertDetailLabel}>📍 Location</Text>
          <Text style={styles.alertDetailValue}>{item.address || 'Location captured'}</Text>
        </View>
        
        <View style={styles.alertDetails}>
          <Text style={styles.alertDetailLabel}>📱 Contact Notified</Text>
          <Text style={styles.alertDetailValue}>{item.contactNotified}</Text>
        </View>
        
        {item.mapsLink && (
          <TouchableOpacity onPress={() => Linking.openURL(item.mapsLink)} style={styles.mapLinkButton}>
            <Text style={styles.mapLinkText}>🗺️ Open on Maps</Text>
          </TouchableOpacity>
        )}
      </LinearGradient>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.background, '#120025']} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={styles.title}>ALERT HISTORY</Text>
          {alertHistory.length > 0 && (
            <TouchableOpacity onPress={handleClear}>
              <Text style={styles.clearText}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>
        
        {alertHistory.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🛡️</Text>
            <Text style={styles.emptyTitle}>No Alerts Yet</Text>
            <Text style={styles.emptySubtitle}>
              When SHAKTI SHIELD detects a distress keyword, the alert details will appear here.
            </Text>
          </View>
        ) : (
          <FlatList
            data={alertHistory}
            keyExtractor={item => item.id}
            renderItem={renderAlert}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16,
  },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '900', letterSpacing: 3 },
  clearText: { color: COLORS.danger, fontSize: 14, fontWeight: '600' },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  alertCard: { marginBottom: 12, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(139,92,246,0.2)' },
  alertCardGradient: { padding: 16 },
  alertHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  alertBadge: { backgroundColor: 'rgba(139,92,246,0.3)', borderRadius: 8, padding: 6, minWidth: 36, alignItems: 'center' },
  alertNumber: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  alertKeyword: { color: COLORS.text, fontSize: 16, fontWeight: '700', textTransform: 'uppercase' },
  alertTime: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
  smsStatus: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  alertDetails: { marginBottom: 8 },
  alertDetailLabel: { color: COLORS.muted, fontSize: 11, letterSpacing: 1 },
  alertDetailValue: { color: COLORS.textSecondary, fontSize: 13, marginTop: 2 },
  mapLinkButton: { marginTop: 8, backgroundColor: 'rgba(6,182,212,0.15)', borderRadius: 8, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(6,182,212,0.3)' },
  mapLinkText: { color: COLORS.accentBlue, fontSize: 13, fontWeight: '700' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIcon: { fontSize: 72, marginBottom: 16 },
  emptyTitle: { color: COLORS.text, fontSize: 22, fontWeight: '800', marginBottom: 8 },
  emptySubtitle: { color: COLORS.muted, fontSize: 15, textAlign: 'center', lineHeight: 22 },
});

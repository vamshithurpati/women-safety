// src/services/alertService.js
// ============================================================
//  Alert Service — sends SMS via Twilio when SOS is triggered
//  Also handles phone calls and in-app notifications
// ============================================================

import * as Notifications from 'expo-notifications';
import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================
//  TWILIO SMS SENDER
//  Twilio is a service that lets you send SMS from code
//  We call a Supabase Edge Function so your Twilio keys 
//  stay SECRET and never exposed in the mobile app
// ============================================================

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/**
 * sendEmergencySMS — The core alert function
 * 
 * @param {string} toPhone - Trusted contact's phone number e.g. "+918639144220"
 * @param {number} latitude - GPS latitude
 * @param {number} longitude - GPS longitude  
 * @param {string} keyword - The distress word that was detected
 * @param {string} mapsLink - Google Maps URL
 */
export async function sendEmergencySMS({ toPhone, latitude, longitude, keyword, mapsLink }) {
  const message = 
    `🆘 SHAKTI SHIELD ALERT!\n\n` +
    `⚠️ Distress keyword detected: "${keyword}"\n\n` +
    `📍 LIVE LOCATION:\n${mapsLink}\n\n` +
    `📌 Coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}\n\n` +
    `⏰ Time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}\n\n` +
    `This is an automated emergency alert from SHAKTI SHIELD AI.\n` +
    `Please call or reach the person immediately.`;

  try {
    // --- METHOD 1: Via Supabase Edge Function (RECOMMENDED for production) ---
    // This keeps your Twilio credentials safe on the server side
    const response = await fetch(`${SUPABASE_URL}/functions/v1/send-sms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ to: toPhone, message }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ SMS sent via Supabase Edge Function:', result);
      await logAlertLocally({ toPhone, latitude, longitude, keyword, mapsLink });
      return { success: true, method: 'supabase-edge' };
    }
    
    // --- METHOD 2: Fallback — open native SMS app (works without Twilio setup) ---
    console.warn('⚠️ Edge function failed, falling back to native SMS...');
    return await sendNativeSMS(toPhone, message);

  } catch (error) {
    console.error('❌ SMS send failed:', error.message);
    // Always try fallback so user is never left without help
    return await sendNativeSMS(toPhone, message);
  }
}

/**
 * Fallback: Opens native SMS app pre-filled with emergency message
 * This works even without Twilio — great for hackathon demo!
 */
export async function sendNativeSMS(phoneNumber, message) {
  try {
    const smsUrl = `sms:${phoneNumber}?body=${encodeURIComponent(message)}`;
    const canOpen = await Linking.canOpenURL(smsUrl);
    
    if (canOpen) {
      await Linking.openURL(smsUrl);
      return { success: true, method: 'native-sms' };
    }
    
    return { success: false, method: 'none', error: 'SMS not available' };
  } catch (error) {
    return { success: false, method: 'none', error: error.message };
  }
}

/**
 * Trigger an emergency phone call to trusted contact
 * On Android this directly dials the number
 */
export async function makeEmergencyCall(phoneNumber) {
  try {
    const callUrl = `tel:${phoneNumber}`;
    await Linking.openURL(callUrl);
    return { success: true };
  } catch (error) {
    console.error('❌ Call failed:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Show an in-app notification banner
 * This appears even when the app is in the background
 */
export async function showLocalNotification({ title, body }) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: title || '🆘 SHAKTI SHIELD ALERT',
      body: body || 'Emergency SOS has been triggered!',
      sound: true,
      priority: Notifications.AndroidNotificationPriority.MAX,
      vibrate: [0, 500, 200, 500, 200, 500],
      color: '#FF0066',
    },
    trigger: null, // Show immediately
  });
}

/**
 * Save alert log to local device storage (offline backup)
 */
async function logAlertLocally({ toPhone, latitude, longitude, keyword, mapsLink }) {
  try {
    const existingLogs = await AsyncStorage.getItem('alert_logs');
    const logs = existingLogs ? JSON.parse(existingLogs) : [];
    
    logs.unshift({
      id: Date.now().toString(),
      toPhone,
      latitude,
      longitude,
      keyword,
      mapsLink,
      timestamp: new Date().toISOString(),
    });
    
    // Keep only last 100 alerts
    const trimmedLogs = logs.slice(0, 100);
    await AsyncStorage.setItem('alert_logs', JSON.stringify(trimmedLogs));
  } catch (error) {
    console.error('Failed to log alert locally:', error);
  }
}

/**
 * Get locally stored alert logs (fallback if Supabase is offline)
 */
export async function getLocalAlertLogs() {
  try {
    const logs = await AsyncStorage.getItem('alert_logs');
    return logs ? JSON.parse(logs) : [];
  } catch {
    return [];
  }
}

/**
 * Setup notification permissions and configuration
 * Call this once when the app starts
 */
export async function setupNotifications() {
  // Set how notifications look when app is in foreground
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });

  // Request permission from the user
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    console.warn('⚠️ Notification permission not granted');
    return false;
  }
  
  return true;
}

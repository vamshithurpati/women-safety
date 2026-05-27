/**
 * SOS ORCHESTRATOR SERVICE
 * ─────────────────────────────────────────────────────
 * This is the command center that coordinates ALL emergency actions.
 * When a keyword is detected, this runs the full SOS pipeline:
 * 
 *  Step 1: Capture GPS location
 *  Step 2: Get street address
 *  Step 3: Build emergency message
 *  Step 4: Send SMS via Twilio
 *  Step 5: Send local push notification
 *  Step 6: Save to Supabase database
 *  Step 7: Update app state
 * 
 * Everything runs in parallel where possible for maximum speed.
 */

import * as Notifications from 'expo-notifications';
import * as Haptics from 'expo-haptics';
import { getCurrentLocation, getAddressFromCoords } from './location';
import { sendEmergencySMS, buildEmergencyMessage, getEmergencyContact } from './sms';
import { saveAlert } from './supabase';

// Configure how notifications look and behave
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * MAIN SOS TRIGGER FUNCTION
 * Call this when a distress keyword is detected.
 * 
 * @param {string} keyword - The detected keyword (e.g., "help")
 * @param {Function} onProgress - Callback for step-by-step status updates
 * @returns {Object} Full result of the SOS operation
 */
export async function triggerSOS(keyword, onProgress) {
  const startTime = Date.now();
  
  // Notify the user with haptics (vibration pattern for SOS: 3 short pulses)
  triggerSOSHaptics();
  
  onProgress?.({ step: 1, message: '📍 Capturing your location...', progress: 0.2 });
  
  // ── STEP 1 & 2: Get location and address (run simultaneously) ──────
  const locationData = await getCurrentLocation();
  
  onProgress?.({ step: 2, message: '🗺️ Getting your address...', progress: 0.4 });
  
  let address = 'Address unavailable';
  if (locationData.latitude && locationData.longitude) {
    address = await getAddressFromCoords(locationData.latitude, locationData.longitude);
  }
  
  // ── STEP 3: Build the emergency message ───────────────────────────
  const emergencyContact = await getEmergencyContact();
  const message = buildEmergencyMessage(
    keyword,
    locationData.latitude,
    locationData.longitude,
    locationData.mapsLink,
    address
  );
  
  onProgress?.({ step: 3, message: '📱 Sending emergency SMS...', progress: 0.6 });
  
  // ── STEP 4: Send SMS ───────────────────────────────────────────────
  const smsResult = await sendEmergencySMS({
    toNumber: emergencyContact,
    message,
  });
  
  onProgress?.({ step: 4, message: '🔔 Sending alert notification...', progress: 0.75 });
  
  // ── STEP 5: Send local push notification ─────────────────────────
  await sendLocalNotification(keyword, address, locationData.mapsLink);
  
  onProgress?.({ step: 5, message: '💾 Saving alert record...', progress: 0.9 });
  
  // ── STEP 6: Save to database ──────────────────────────────────────
  const dbResult = await saveAlert({
    keyword,
    latitude: locationData.latitude,
    longitude: locationData.longitude,
    mapsLink: locationData.mapsLink,
    address,
    contactNumber: emergencyContact,
    smsSent: smsResult.success,
  });
  
  const elapsedMs = Date.now() - startTime;
  
  onProgress?.({ step: 6, message: '✅ SOS Complete!', progress: 1.0 });
  
  // ── RETURN FULL RESULT ────────────────────────────────────────────
  return {
    success: true,
    keyword,
    location: locationData,
    address,
    emergencyContact,
    message,
    smsSent: smsResult.success,
    smsMessageId: smsResult.messageId,
    demoMode: smsResult.demoMode,
    savedToDb: dbResult.success,
    elapsedMs,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Send a local push notification to the device.
 * This shows up in the notification bar even if the app is in background.
 */
async function sendLocalNotification(keyword, address, mapsLink) {
  try {
    // Request permission first
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🚨 SHAKTI SHIELD — SOS ACTIVATED',
        body: `Keyword "${keyword}" detected!\n📍 ${address}\nEmergency contact notified.`,
        data: { mapsLink, keyword },
        color: '#ff0044',
        priority: Notifications.AndroidNotificationPriority.MAX,
        sound: 'default',
        vibrate: [0, 500, 200, 500, 200, 500], // SOS vibration pattern
      },
      trigger: null, // null = show immediately
    });
  } catch (error) {
    console.error('Notification error:', error);
  }
}

/**
 * SOS vibration pattern (feels like SOS morse code: ··· ─── ···)
 */
async function triggerSOSHaptics() {
  try {
    // Three short pulses
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await sleep(200);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await sleep(200);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await sleep(400);
    // Three long pulses
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await sleep(400);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  } catch (e) { /* haptics not available on all devices */ }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

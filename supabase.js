/**
 * SUPABASE SERVICE
 * ─────────────────────────────────────────────────────
 * This file sets up the connection to your Supabase database.
 * Supabase is a free, open-source Firebase alternative that
 * stores your alert history in the cloud.
 * 
 * HOW IT WORKS:
 * 1. We use your Supabase URL and Key (from .env file)
 * 2. We create a "client" that lets us read/write to the database
 * 3. We use AsyncStorage so the user stays logged in between app opens
 */

import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// These come from your .env file (the EXPO_PUBLIC_ prefix makes them
// accessible in the app code)
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'placeholder_key';

// Create the Supabase client
// AsyncStorage keeps the session alive even after the app is closed
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

/**
 * Save an emergency alert to the database
 * @param {Object} alertData - All details about the emergency
 */
export async function saveAlert(alertData) {
  try {
    const { data, error } = await supabase
      .from('alerts')  // The table name in Supabase
      .insert([
        {
          keyword_detected: alertData.keyword,
          latitude: alertData.latitude,
          longitude: alertData.longitude,
          maps_link: alertData.mapsLink,
          contact_notified: alertData.contactNumber,
          sms_sent: alertData.smsSent,
          timestamp: new Date().toISOString(),
          device_info: alertData.deviceInfo || 'Android Device',
        }
      ])
      .select();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error saving alert to Supabase:', error);
    // Even if cloud save fails, the app continues — safety first!
    return { success: false, error: error.message };
  }
}

/**
 * Fetch all past alerts from the database
 * Returns them sorted by newest first
 */
export async function fetchAlerts() {
  try {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(50); // Only fetch last 50 alerts

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return { success: false, data: [] };
  }
}

/**
 * Delete all alerts (for privacy)
 */
export async function clearAllAlerts() {
  try {
    const { error } = await supabase
      .from('alerts')
      .delete()
      .neq('id', 0); // This deletes all rows
    
    if (error) throw error;
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

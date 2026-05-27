/**
 * SMS / ALERT SERVICE
 * ─────────────────────────────────────────────────────
 * Handles sending emergency SMS alerts via Twilio.
 * 
 * HOW TWILIO WORKS:
 * Twilio is a cloud service that lets apps send real SMS messages.
 * You pay per message (~₹0.5–1 per SMS). For the hackathon demo,
 * we also have a "mock mode" that shows what would be sent.
 * 
 * IMPORTANT: In production apps, you'd call Twilio from a backend
 * server (to hide your API keys). For the hackathon demo, we're
 * calling it directly from the app — which is fine for a prototype!
 */

import * as SecureStore from 'expo-secure-store';

// ── DISTRESS KEYWORDS ──────────────────────────────────────────────
// These are the words/phrases that trigger the SOS alert.
// Add more in any language for better coverage!
export const DISTRESS_KEYWORDS = [
  // English
  'help',
  'help me',
  'save me',
  'danger',
  'stop',
  'i am in problem',
  'sos',
  'emergency',
  'call police',
  'let me go',
  'leave me',
  'dont touch me',
  "don't touch me",
  'run',
  'fire',
  'attack',
  // Hindi
  'bachao',          // "save me"
  'madad',           // "help"
  'choddo',          // "let go"
  'chhodo',          // "let go"
  'hatao',           // "move away"
  'police bulao',    // "call police"
  // Telugu
  'aapu',            // "stop"
  'nanu vidipi',     // "let me go"
  'sahayam',         // "help"
];

/**
 * Check if a transcribed speech contains any distress keyword.
 * Case-insensitive and handles partial matches.
 * 
 * @param {string} spokenText - The text recognized from speech
 * @returns {string|null} The matched keyword, or null if no match
 */
export function detectDistressKeyword(spokenText) {
  if (!spokenText) return null;
  
  const lowerText = spokenText.toLowerCase().trim();
  
  for (const keyword of DISTRESS_KEYWORDS) {
    if (lowerText.includes(keyword.toLowerCase())) {
      return keyword; // Return the matched keyword
    }
  }
  
  return null; // No keyword found
}

/**
 * Build the emergency SMS message.
 * This is what the trusted contact will receive.
 */
export function buildEmergencyMessage(keyword, latitude, longitude, mapsLink, address) {
  const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  
  return `🚨 SHAKTI SHIELD EMERGENCY ALERT 🚨

⚠️ DISTRESS DETECTED: "${keyword.toUpperCase()}"

📍 LOCATION:
${address || 'Fetching address...'}

🗺️ LIVE MAP LINK:
${mapsLink}

📊 Coordinates:
Lat: ${latitude?.toFixed(6) || 'N/A'}
Long: ${longitude?.toFixed(6) || 'N/A'}

⏰ Time: ${timestamp}

━━━━━━━━━━━━━━━━━━━━
This alert was sent automatically by SHAKTI SHIELD AI.
If this is a false alarm, please reply "SAFE" to confirm.
━━━━━━━━━━━━━━━━━━━━`;
}

/**
 * Send emergency SMS via Twilio.
 * 
 * For the hackathon demo: if Twilio credentials are not set,
 * this function will simulate a successful send and log the message.
 * 
 * @param {Object} params - SMS details
 * @returns {Object} { success, messageId, error }
 */
export async function sendEmergencySMS({ toNumber, message }) {
  const accountSid = process.env.EXPO_PUBLIC_TWILIO_ACCOUNT_SID;
  const authToken = process.env.EXPO_PUBLIC_TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.EXPO_PUBLIC_TWILIO_PHONE_NUMBER;

  // ── DEMO MODE ──────────────────────────────────────────────────────
  // If Twilio is not configured, log and return success for the demo
  if (!accountSid || accountSid.startsWith('AC') === false || accountSid === 'ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx') {
    console.log('📱 [DEMO MODE] SMS would be sent to:', toNumber);
    console.log('📝 [DEMO MODE] Message content:\n', message);
    
    // Simulate a 1 second delay like a real API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      success: true,
      messageId: 'DEMO_' + Date.now(),
      demoMode: true,
    };
  }

  // ── REAL TWILIO SEND ───────────────────────────────────────────────
  try {
    // Twilio API endpoint
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    
    // Create the request body
    const body = new URLSearchParams({
      To: toNumber,
      From: fromNumber,
      Body: message,
    }).toString();

    // Base64 encode credentials (this is how Twilio authenticates)
    const credentials = btoa(`${accountSid}:${authToken}`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`,
      },
      body,
    });

    const result = await response.json();

    if (response.ok) {
      return { success: true, messageId: result.sid };
    } else {
      throw new Error(result.message || 'Twilio error');
    }
  } catch (error) {
    console.error('Twilio SMS error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get the saved emergency contact number.
 * Uses SecureStore (encrypted storage on device).
 */
export async function getEmergencyContact() {
  try {
    const saved = await SecureStore.getItemAsync('emergency_contact');
    return saved || process.env.EXPO_PUBLIC_DEFAULT_EMERGENCY_NUMBER || '+918639144220';
  } catch {
    return '+918639144220';
  }
}

/**
 * Save the emergency contact number securely.
 */
export async function saveEmergencyContact(number) {
  try {
    await SecureStore.setItemAsync('emergency_contact', number);
    return true;
  } catch (error) {
    console.error('Error saving contact:', error);
    return false;
  }
}

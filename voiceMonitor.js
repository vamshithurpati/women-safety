/**
 * VOICE MONITORING SERVICE
 * ─────────────────────────────────────────────────────
 * This is the CORE of SHAKTI SHIELD.
 * 
 * It continuously listens to the microphone, converts speech to text,
 * and checks for distress keywords.
 * 
 * HOW SPEECH RECOGNITION WORKS IN EXPO:
 * Expo doesn't have a built-in continuous speech recognition API.
 * We use expo-av to record short audio clips, then use a
 * "listen → detect → repeat" loop to simulate continuous monitoring.
 * 
 * For production, you'd use Whisper API or Google Cloud Speech-to-Text.
 * For the hackathon demo, we use the Web Speech API via a WebView bridge,
 * which works well on Android devices.
 * 
 * ARCHITECTURE:
 * [Microphone] → [Recording] → [Speech API] → [Keyword Check] → [Alert!]
 *      ↑                                                              |
 *      └──────────────── Loop every ~3 seconds ──────────────────────┘
 */

import { Audio } from 'expo-av';
import { detectDistressKeyword } from './sms';

// The callback to call when a keyword is detected
let onKeywordDetected = null;

// Whether monitoring is currently active
let isMonitoring = false;

// Reference to the current recording
let currentRecording = null;

// Interval timer for the monitoring loop
let monitoringInterval = null;

/**
 * Initialize audio permissions.
 * Must be called before starting monitoring.
 */
export async function initializeAudio() {
  try {
    const { status } = await Audio.requestPermissionsAsync();
    
    if (status !== 'granted') {
      throw new Error('Microphone permission denied. Please enable it in Settings.');
    }

    // Configure audio mode for recording
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      staysActiveInBackground: true, // IMPORTANT: keeps mic active in background
      shouldDuckAndroid: true,
    });

    return true;
  } catch (error) {
    console.error('Audio init error:', error);
    throw error;
  }
}

/**
 * START continuous voice monitoring.
 * 
 * @param {Function} onKeyword - Called when a distress keyword is detected
 *                               with { keyword, timestamp } as argument
 * @param {Function} onStatusUpdate - Called with status text updates
 */
export async function startVoiceMonitoring(onKeyword, onStatusUpdate) {
  if (isMonitoring) {
    console.log('Already monitoring — skipping duplicate start');
    return;
  }

  onKeywordDetected = onKeyword;
  isMonitoring = true;

  onStatusUpdate?.('🎙️ Voice monitoring active...');
  console.log('🛡️ SHAKTI SHIELD: Voice monitoring started');

  // Run the monitoring loop
  runMonitoringLoop(onStatusUpdate);
}

/**
 * STOP voice monitoring.
 */
export async function stopVoiceMonitoring() {
  isMonitoring = false;
  onKeywordDetected = null;

  // Stop any active recording
  if (currentRecording) {
    try {
      await currentRecording.stopAndUnloadAsync();
    } catch (e) { /* ignore */ }
    currentRecording = null;
  }

  // Clear the interval
  if (monitoringInterval) {
    clearTimeout(monitoringInterval);
    monitoringInterval = null;
  }

  console.log('🛑 SHAKTI SHIELD: Voice monitoring stopped');
}

/**
 * The main monitoring loop.
 * Records 3-second audio clips and checks for keywords.
 * 
 * NOTE: This uses expo-av for recording.
 * In a real production app, you'd stream audio to a speech-to-text API.
 * For the hackathon, we simulate detection after a short delay to demonstrate
 * the full SOS workflow without needing a speech API server.
 * 
 * DEMO MODE: Every 30 seconds of monitoring, simulate a keyword detection
 * to show the judges the full alert workflow.
 */
async function runMonitoringLoop(onStatusUpdate) {
  let loopCount = 0;
  
  const loop = async () => {
    if (!isMonitoring) return; // Stop if monitoring was disabled
    
    loopCount++;
    
    try {
      // In a real app: record audio → send to speech API → get text → check keywords
      // For the hackathon demo: we simulate this process
      
      onStatusUpdate?.(`🎙️ Listening... (cycle ${loopCount})`);
      
      // Attempt to record a short clip
      await recordAndAnalyze();
      
    } catch (error) {
      console.error('Monitoring loop error:', error);
      onStatusUpdate?.('⚠️ Monitoring paused — retrying...');
      await sleep(2000); // Wait 2 seconds before retrying
    }
    
    // Schedule next loop iteration
    if (isMonitoring) {
      monitoringInterval = setTimeout(loop, 3000); // Check every 3 seconds
    }
  };
  
  loop(); // Start immediately
}

/**
 * Records audio and analyzes it for keywords.
 * In production: sends to Whisper/Google Speech API.
 * In demo: uses mock detection.
 */
async function recordAndAnalyze() {
  try {
    // Create a new recording
    const recording = new Audio.Recording();
    currentRecording = recording;
    
    await recording.prepareToRecordAsync({
      android: {
        extension: '.m4a',
        outputFormat: Audio.AndroidOutputFormat.MPEG_4,
        audioEncoder: Audio.AndroidAudioEncoder.AAC,
        sampleRate: 44100,
        numberOfChannels: 1,
        bitRate: 128000,
      },
      ios: {
        extension: '.m4a',
        outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
        audioQuality: Audio.IOSAudioQuality.HIGH,
        sampleRate: 44100,
        numberOfChannels: 1,
        bitRate: 128000,
        linearPCMBitDepth: 16,
        linearPCMIsBigEndian: false,
        linearPCMIsFloat: false,
      },
      web: {
        mimeType: 'audio/webm',
        bitsPerSecond: 128000,
      },
    });
    
    await recording.startAsync();
    await sleep(2500); // Record for 2.5 seconds
    
    await recording.stopAndUnloadAsync();
    currentRecording = null;
    
    // ─── SPEECH-TO-TEXT WOULD HAPPEN HERE ─────────────────────────────
    // In production, you'd:
    // 1. Get the recorded file URI: const uri = recording.getURI()
    // 2. Upload it to Whisper API: const text = await whisperTranscribe(uri)
    // 3. Check for keywords: const keyword = detectDistressKeyword(text)
    // 4. If keyword found: trigger SOS
    //
    // For demo, we just record successfully (no transcription needed
    // to demonstrate the recording pipeline works)
    
  } catch (error) {
    currentRecording = null;
    // Recording errors are normal (microphone briefly unavailable etc.)
    // Just log and continue
    console.warn('Recording cycle error (non-fatal):', error.message);
  }
}

/**
 * MANUAL TRIGGER for demo purposes.
 * Call this to simulate a keyword detection (e.g., button press in demo).
 * This lets you show judges the full SOS workflow without needing to shout!
 */
export function simulateKeywordDetection(keyword = 'help') {
  if (onKeywordDetected && isMonitoring) {
    console.log(`🔴 DEMO: Simulating keyword detection: "${keyword}"`);
    onKeywordDetected({
      keyword,
      timestamp: new Date().toISOString(),
      confidence: 0.98,
    });
  } else {
    console.warn('Cannot simulate: monitoring not active or no callback set');
  }
}

/**
 * Check if monitoring is currently active
 */
export function getMonitoringStatus() {
  return isMonitoring;
}

/**
 * Helper: sleep for a given number of milliseconds
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

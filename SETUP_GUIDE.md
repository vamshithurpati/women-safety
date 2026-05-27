# 🛡️ SHAKTI SHIELD AI — Complete Setup Guide
### Team: Binary Beast | CMR College of Engineering & Technology

---

## 📁 Project Structure

```
shakti-shield/
├── App.js                          ← App entry point
├── app.json                        ← Expo config & permissions
├── package.json                    ← Dependencies
├── babel.config.js                 ← Build config
├── .env                            ← 🔑 Your secret keys (fill this in!)
├── supabase_setup.sql              ← Run this in Supabase
│
└── src/
    ├── services/
    │   ├── supabase.js             ← Database connection
    │   ├── location.js             ← GPS capture
    │   ├── sms.js                  ← Twilio SMS + keyword detection
    │   ├── voiceMonitor.js         ← Microphone monitoring loop
    │   └── sos.js                  ← SOS pipeline orchestrator
    │
    ├── screens/
    │   ├── HomeScreen.js           ← Main shield UI
    │   ├── HistoryScreen.js        ← Alert history log
    │   └── SettingsScreen.js       ← Contact & preferences
    │
    ├── components/
    │   ├── SOSModal.js             ← Emergency overlay screen
    │   └── PulseRing.js            ← Animated ring effect
    │
    ├── store/
    │   └── appStore.js             ← Global app state (Zustand)
    │
    ├── navigation/
    │   └── AppNavigator.js         ← Screen routing
    │
    └── utils/
        └── theme.js                ← Colors & design tokens
```

---

## 🚀 Step-by-Step Setup (Follow in Order!)

### STEP 1: Install Prerequisites

1. **Install Node.js** (v18 or higher)
   - Download from: https://nodejs.org
   - After installing, open a terminal and type: `node --version`
   - You should see something like `v18.17.0`

2. **Install Expo CLI**
   ```bash
   npm install -g expo-cli eas-cli
   ```

3. **Install Expo Go on your Android phone**
   - Search "Expo Go" on Google Play Store and install it
   - OR download from: https://expo.dev/go

---

### STEP 2: Set Up the Project

1. **Open a terminal** (Command Prompt or PowerShell on Windows)

2. **Navigate to the project folder:**
   ```bash
   cd shakti-shield
   ```

3. **Install all dependencies:**
   ```bash
   npm install
   ```
   This will take 3–5 minutes. You'll see it downloading packages.

---

### STEP 3: Set Up Supabase (Free Database)

1. Go to **https://supabase.com** and click "Start your project"
2. Sign up with your email (it's free!)
3. Click "New Project" and fill in:
   - **Name:** shakti-shield
   - **Password:** (make a strong password)
   - **Region:** Singapore (closest to India)
4. Wait ~2 minutes for the project to be created
5. Go to **SQL Editor** (left sidebar) → **New Query**
6. Copy ALL the contents of `supabase_setup.sql` and paste it
7. Click **Run** (the green button)
8. You should see "Success. No rows returned"

9. Now get your API keys:
   - Click **Settings** (gear icon) → **API**
   - Copy the **URL** (looks like `https://abcxyz.supabase.co`)
   - Copy the **anon public** key (long string starting with `eyJ...`)

---

### STEP 4: Set Up Twilio SMS (For Real SMS Sending)

> **Note:** For the hackathon demo, you can SKIP this and use Demo Mode. Real SMS requires Twilio.

1. Go to **https://twilio.com** and click "Sign up for free"
2. Verify your phone number
3. Get a free trial phone number (US number)
4. From the dashboard, copy:
   - **Account SID** (starts with `AC...`)
   - **Auth Token**
   - **Phone Number** (e.g., `+1234567890`)

> ⚠️ **Important:** Twilio trial accounts can only send SMS to **verified numbers**.
> Verify the target phone (+918639144220) in Twilio's "Verified Caller IDs" section.

---

### STEP 5: Fill in Your Environment Variables

Open the `.env` file in a text editor and replace the placeholder values:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_ACTUAL_PROJECT_ID.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

EXPO_PUBLIC_TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
EXPO_PUBLIC_TWILIO_AUTH_TOKEN=your_actual_auth_token
EXPO_PUBLIC_TWILIO_PHONE_NUMBER=+1xxxxxxxxxx

EXPO_PUBLIC_DEFAULT_EMERGENCY_NUMBER=+918639144220
```

---

### STEP 6: Run the App

1. **Start Expo:**
   ```bash
   npx expo start
   ```

2. You'll see a **QR code** in the terminal

3. **On your Android phone:**
   - Open Expo Go app
   - Tap "Scan QR Code"
   - Scan the QR code from the terminal

4. The app will load on your phone in about 30 seconds!

---

### STEP 7: Test the App (Hackathon Demo Flow)

1. Open the app — you'll see the SHAKTI SHIELD home screen
2. Tap **"TAP TO PROTECT"** — grant ALL permissions when asked:
   - ✅ Microphone access
   - ✅ Location (Allow Always)
   - ✅ Notifications
3. The shield button will pulse purple — you're protected!
4. To demonstrate the full SOS flow:
   - Tap the **"🎬 Demo"** button
   - Watch the SOS modal appear with real-time progress
   - It will capture your GPS, build the message, and (in demo mode) simulate sending SMS
5. After SOS completes:
   - Tap "I AM SAFE — CONTINUE"
   - Check the **Alert History** tab to see the saved record

---

## 🎯 How to Demo for Hackathon Judges

### The Wow Moment Script:

**"Imagine a woman is in danger..."**

1. Show the app with shield INACTIVE
2. "She activates SHAKTI SHIELD with one tap"
3. Tap the shield — watch it pulse to life
4. "Now she's protected. The AI is listening."
5. "She's grabbed by someone. She shouts 'HELP!'"
6. Press the 🎬 Demo button
7. Watch the dramatic red SOS screen appear
8. "In real-time, the app has captured her exact GPS location..."
9. "Generated a Google Maps link..."
10. "Sent an emergency SMS to her trusted contact..."
11. "All in under 3 seconds!"
12. Show the alert history — "Every incident is logged forever."

---

## ⚡ Troubleshooting

| Problem | Solution |
|---------|----------|
| "Microphone permission denied" | Go to Android Settings → Apps → Expo Go → Permissions → Enable Microphone |
| App won't load | Make sure phone and laptop are on the SAME WiFi network |
| Location not working | Settings → Apps → Expo Go → Permissions → Location → Allow all the time |
| SMS not sending | You're in Demo Mode — Twilio not configured yet. That's OK for demo! |
| App crashes on start | Run `npm install` again, then `npx expo start --clear` |

---

## 🏆 Hackathon Scoring Checklist

- ✅ **Real-world problem:** Women's safety — a critical issue in India
- ✅ **AI-powered:** Keyword detection using speech recognition
- ✅ **Technical depth:** React Native, Supabase, Twilio, GPS
- ✅ **Demo-ready:** Full SOS workflow works in seconds
- ✅ **Startup potential:** SaaS model with monthly subscriptions
- ✅ **Social impact:** Can save lives — emotionally resonant
- ✅ **Multilingual:** Keywords in English, Hindi, and Telugu
- ✅ **Beautiful UI:** Premium futuristic dark design

---

## 💡 Startup Pitch Points

- **Market:** 700M+ women in India
- **Revenue model:** ₹99/month subscription, B2B for colleges/workplaces
- **Differentiators:** Background monitoring, multilingual, history log, wearable-ready
- **Future:** Smartwatch integration, panic button hardware, AI voice emotion detection

---

*Built with ❤️ by Team Binary Beast | CMR College of Engineering & Technology*

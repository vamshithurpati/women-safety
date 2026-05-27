/**
 * APP.JS — Entry point for SHAKTI SHIELD AI
 * ─────────────────────────────────────────────────────
 * This is the root of the React Native app.
 * It sets up the app and loads the navigation.
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import AppNavigator from './src/navigation/AppNavigator';
import { useAppStore } from './src/store/appStore';

// Set up how notifications appear when app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function App() {
  const { loadAlertHistory } = useAppStore();

  useEffect(() => {
    // Load saved alert history when app starts
    loadAlertHistory();
    
    // Request notification permissions
    Notifications.requestPermissionsAsync().catch(() => {});
    
    console.log('🛡️ SHAKTI SHIELD AI — Started by Team Binary Beast');
    console.log('🎓 CMR College of Engineering & Technology');
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor="#0a0015" />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

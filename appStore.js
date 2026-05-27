/**
 * APP STATE STORE (using Zustand)
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useAppStore = create((set, get) => ({
  isProtectionActive: false,
  monitoringStatus: 'Inactive',
  sosActive: false,
  sosProgress: null,
  lastSOSResult: null,
  alertHistory: [],
  emergencyContact: '+918639144220',
  userName: 'User',
  sensitivityLevel: 'medium',
  
  setProtectionActive: (active) => set({ 
    isProtectionActive: active,
    monitoringStatus: active ? 'Protection Active' : 'Inactive',
  }),
  
  setMonitoringStatus: (status) => set({ monitoringStatus: status }),
  
  startSOS: () => set({ 
    sosActive: true, 
    sosProgress: { step: 0, message: 'Initializing SOS...', progress: 0 }
  }),
  
  updateSOSProgress: (progress) => set({ sosProgress: progress }),
  
  completeSOS: (result) => {
    const newAlert = {
      id: Date.now().toString(),
      keyword: result.keyword,
      address: result.address,
      mapsLink: result.location?.mapsLink,
      contactNotified: result.emergencyContact,
      smsSent: result.smsSent,
      timestamp: result.timestamp || new Date().toISOString(),
    };
    
    set(state => ({ 
      sosActive: false,
      sosProgress: null,
      lastSOSResult: result,
      alertHistory: [newAlert, ...state.alertHistory].slice(0, 50),
    }));
    
    get().saveAlertHistory();
  },
  
  cancelSOS: () => set({ sosActive: false, sosProgress: null }),
  
  loadAlertHistory: async () => {
    try {
      const saved = await AsyncStorage.getItem('alert_history');
      if (saved) set({ alertHistory: JSON.parse(saved) });
    } catch (e) {}
  },
  
  saveAlertHistory: async () => {
    try {
      const { alertHistory } = get();
      await AsyncStorage.setItem('alert_history', JSON.stringify(alertHistory));
    } catch (e) {}
  },
  
  updateSettings: (settings) => set(settings),
  
  clearHistory: async () => {
    set({ alertHistory: [] });
    await AsyncStorage.removeItem('alert_history');
  },
}));

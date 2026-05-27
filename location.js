/**
 * LOCATION SERVICE
 * ─────────────────────────────────────────────────────
 * Handles getting the user's GPS coordinates.
 * When an emergency keyword is detected, we instantly
 * grab the location and generate a Google Maps link.
 */

import * as Location from 'expo-location';

/**
 * Ask the user for location permission.
 * This MUST be called before trying to get location.
 * Returns true if permission was granted, false if denied.
 */
export async function requestLocationPermission() {
  try {
    // First ask for "when app is open" permission
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    
    if (foregroundStatus !== 'granted') {
      console.warn('Location permission denied by user');
      return false;
    }

    // Then ask for "always on" permission (needed for background protection)
    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    
    if (backgroundStatus !== 'granted') {
      console.warn('Background location permission denied — protection may be limited');
      // We still return true — foreground protection still works
    }

    return true;
  } catch (error) {
    console.error('Error requesting location permission:', error);
    return false;
  }
}

/**
 * Get the current GPS location of the device.
 * This is called when an emergency keyword is detected.
 * 
 * @returns {Object} { latitude, longitude, mapsLink, accuracy }
 */
export async function getCurrentLocation() {
  try {
    // Check if we have permission first
    const { status } = await Location.getForegroundPermissionsAsync();
    
    if (status !== 'granted') {
      throw new Error('Location permission not granted');
    }

    // Get the location — highAccuracy takes a bit longer but gives better results
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
      timeInterval: 5000,    // Wait max 5 seconds
      distanceInterval: 0,   // We want the location even if user hasn't moved
    });

    const { latitude, longitude } = location.coords;
    
    // Generate a Google Maps link that anyone can tap to see the location
    // This link opens Google Maps at the exact coordinates
    const mapsLink = `https://maps.google.com/?q=${latitude},${longitude}`;
    
    // Also generate a more detailed link that shows the marker
    const detailedMapsLink = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

    return {
      latitude,
      longitude,
      mapsLink: detailedMapsLink,
      accuracy: location.coords.accuracy,
      timestamp: location.timestamp,
    };
  } catch (error) {
    console.error('Error getting location:', error);
    
    // If location fails, return a fallback so the app doesn't crash
    return {
      latitude: null,
      longitude: null,
      mapsLink: 'Location unavailable — GPS error',
      accuracy: null,
      error: error.message,
    };
  }
}

/**
 * Convert coordinates to a human-readable address (reverse geocoding)
 * Example: "MG Road, Bengaluru, Karnataka, India"
 */
export async function getAddressFromCoords(latitude, longitude) {
  try {
    if (!latitude || !longitude) return 'Location unavailable';
    
    const [result] = await Location.reverseGeocodeAsync({ latitude, longitude });
    
    if (result) {
      const parts = [
        result.street,
        result.district,
        result.city,
        result.region,
      ].filter(Boolean); // Remove null/undefined parts
      
      return parts.join(', ') || 'Location found (address unavailable)';
    }
    
    return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  } catch (error) {
    return `${latitude?.toFixed(5) || '?'}, ${longitude?.toFixed(5) || '?'}`;
  }
}

/**
 * DESIGN THEME — Colors, fonts, and shared styles
 * ─────────────────────────────────────────────────────
 * All colors are defined here so you can easily change the
 * look of the entire app by modifying this one file.
 */

export const COLORS = {
  // Main brand colors
  background: '#0a0015',        // Deep dark purple-black
  primary: '#8b5cf6',           // Electric purple
  primaryDark: '#6d28d9',       // Deep purple
  accent: '#ec4899',            // Hot pink
  accentBlue: '#06b6d4',        // Electric blue
  
  // Text colors
  text: '#ffffff',              // Pure white
  textSecondary: '#c4b5fd',     // Light purple
  muted: 'rgba(255,255,255,0.4)',  // Dimmed white
  
  // Status colors
  success: '#4ade80',           // Green
  warning: '#fbbf24',           // Amber
  danger: '#f87171',            // Red
  
  // UI element colors
  cardBg: 'rgba(139,92,246,0.1)',
  cardBorder: 'rgba(139,92,246,0.25)',
  divider: 'rgba(255,255,255,0.08)',
};

export const FONTS = {
  mono: 'monospace',           // For code/technical labels
};

// Shared shadow style for cards
export const CARD_SHADOW = {
  shadowColor: '#8b5cf6',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.3,
  shadowRadius: 12,
  elevation: 8,
};

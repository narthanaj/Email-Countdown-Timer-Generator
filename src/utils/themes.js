/**
 * Theme Definitions
 * Centralized theme configuration for countdown timer
 */

const THEMES = {
  dark: {
    name: 'Dark',
    background: '#1a1a2e',
    cardBackground: '#16213e',
    text: '#ffffff',
    label: '#8892b0',
    accent: '#e94560',
    shadow: 'rgba(0, 0, 0, 0.5)'
  },
  light: {
    name: 'Light',
    background: '#f5f5f5',
    cardBackground: '#ffffff',
    text: '#1a1a2e',
    label: '#666666',
    accent: '#e94560',
    shadow: 'rgba(0, 0, 0, 0.1)'
  },
  red: {
    name: 'Red',
    background: '#2d0a0a',
    cardBackground: '#4a1515',
    text: '#ffffff',
    label: '#ff9999',
    accent: '#ff4444',
    shadow: 'rgba(0, 0, 0, 0.5)'
  },
  blue: {
    name: 'Blue',
    background: '#0a1628',
    cardBackground: '#152238',
    text: '#ffffff',
    label: '#88c8ff',
    accent: '#4dabf7',
    shadow: 'rgba(0, 0, 0, 0.5)'
  },
  green: {
    name: 'Green',
    background: '#0a1f0a',
    cardBackground: '#153315',
    text: '#ffffff',
    label: '#88ff88',
    accent: '#44ff44',
    shadow: 'rgba(0, 0, 0, 0.5)'
  },
  purple: {
    name: 'Purple',
    background: '#1a0a2e',
    cardBackground: '#2d1548',
    text: '#ffffff',
    label: '#c8a8ff',
    accent: '#9d4edd',
    shadow: 'rgba(0, 0, 0, 0.5)'
  },
  orange: {
    name: 'Orange',
    background: '#2e1a0a',
    cardBackground: '#4a2a10',
    text: '#ffffff',
    label: '#ffcc88',
    accent: '#ff8c00',
    shadow: 'rgba(0, 0, 0, 0.5)'
  }
};

/**
 * Get theme by name (case-insensitive)
 */
function getTheme(themeName) {
  const key = (themeName || 'dark').toLowerCase();
  return THEMES[key] || THEMES.dark;
}

/**
 * Check if theme exists
 */
function isValidTheme(themeName) {
  return themeName && themeName.toLowerCase() in THEMES;
}

/**
 * Get list of available theme names
 */
function getThemeNames() {
  return Object.keys(THEMES);
}

/**
 * Get themes for display in UI
 */
function getThemesForUI() {
  return Object.entries(THEMES).map(([key, value]) => ({
    id: key,
    name: value.name
  }));
}

module.exports = {
  THEMES,
  getTheme,
  isValidTheme,
  getThemeNames,
  getThemesForUI
};

import type { PartialThemeTokens } from '../themeTypes';

/**
 * BRUTALIST
 * Raw concrete aesthetic. No decoration, no shadows, no rounding.
 * Stark black/white with a single red accent. Maximum information density.
 */
export const brutalistTheme: PartialThemeTokens = {
  colors: {
    background: '#ffffff',
    surface: '#f0f0f0',
    surfaceSecondary: '#e8e8e8',
    cardBackground: '#ffffff',
    border: '#000000',
    divider: '#000000',

    textPrimary: '#000000',
    textSecondary: '#333333',
    textMuted: '#666666',

    accentPrimary: '#ff0000',
    accentSecondary: '#0000ff',

    success: '#008000',
    warning: '#ff8c00',
    danger: '#ff0000',

    grid: '#cccccc',
    tooltipBackground: '#000000',
    tooltipBorder: '#ffffff',

    chartPalette: [
      '#ff0000',
      '#0000ff',
      '#008000',
      '#ff8c00',
      '#800080',
      '#006666',
      '#cc6600',
      '#333333',
    ],
  },

  typography: {
    headingFont: 'Syne, Arial, sans-serif',
    bodyFont: 'DM Sans, Arial, sans-serif',
    fontWeightHeading: 900,
    fontWeightBody: 400,
  },

  cardStyle: {
    borderRadius: '0px',
    borderWidth: '2px',
    shadow: 'none',
    hoverEffect: 'none',
  },

  chartStyle: {
    gridOpacity: 0.3,
    lineThickness: 3,
    barRadius: 0,
    tooltipBlur: '0px',
    chartAccents: {
      bar: '#ff0000',
      pie: '#0000ff',
      line: '#008000',
    },
  },

  motion: {
    transitionSpeed: '0ms',
    hoverScale: 1,
  },

  meta: {
    themeName: 'Brutalist',
    mood: ['light', 'brutalist', 'raw', 'stark', 'minimal'],
    appearance: 'light',
  },
};

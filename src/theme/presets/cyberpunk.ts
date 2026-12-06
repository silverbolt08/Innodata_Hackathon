import type { PartialThemeTokens } from '../themeTypes';

/**
 * CYBERPUNK
 * Neon-on-black aesthetic. Hot pink and cyan accents.
 * Sharp corners, glowing shadows, high contrast.
 */
export const cyberpunkTheme: PartialThemeTokens = {
  colors: {
    background: '#0a0a0f',
    surface: '#0f0f1a',
    surfaceSecondary: '#12121f',
    cardBackground: '#141425',
    border: 'rgba(0,255,255,0.12)',
    divider: 'rgba(0,255,255,0.06)',

    textPrimary: '#e0f0ff',
    textSecondary: '#8899bb',
    textMuted: '#556688',

    accentPrimary: '#00fff2',
    accentSecondary: '#ff00aa',

    success: '#00ff88',
    warning: '#ffcc00',
    danger: '#ff2255',

    grid: 'rgba(0,255,242,0.06)',
    tooltipBackground: '#141425',
    tooltipBorder: 'rgba(0,255,242,0.2)',

    chartPalette: [
      '#00fff2',
      '#ff00aa',
      '#ffcc00',
      '#00ff88',
      '#aa44ff',
      '#ff6633',
      '#44ddff',
      '#ff44aa',
    ],
  },

  typography: {
    headingFont: 'Syne, monospace',
    bodyFont: 'DM Sans, monospace',
  },

  cardStyle: {
    borderRadius: '4px',
    borderWidth: '1px',
    shadow: '0 0 20px rgba(0,255,242,0.08), 0 0 60px rgba(255,0,170,0.04)',
    hoverEffect: '0 0 30px rgba(0,255,242,0.15)',
  },

  chartStyle: {
    gridOpacity: 0.08,
    lineThickness: 2,
    barRadius: 2,
    tooltipBlur: '16px',
    chartAccents: {
      bar: '#00fff2',
      pie: '#ff00aa',
      line: '#ffcc00',
    },
  },

  motion: {
    transitionSpeed: '200ms',
    hoverScale: 1.03,
  },

  meta: {
    themeName: 'Cyberpunk',
    mood: ['dark', 'cyberpunk', 'neon', 'futuristic'],
    appearance: 'dark',
  },
};

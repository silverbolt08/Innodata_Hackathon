import type { PartialThemeTokens } from '../themeTypes';

/**
 * LUXURY GLASS
 * Glassmorphism-inspired premium aesthetic. Frosted surfaces,
 * soft golds, refined spacing. Feels like a high-end financial dashboard.
 */
export const luxuryGlassTheme: PartialThemeTokens = {
  colors: {
    background: '#0c0c14',
    surface: 'rgba(255,255,255,0.04)',
    surfaceSecondary: 'rgba(255,255,255,0.02)',
    cardBackground: 'rgba(255,255,255,0.06)',
    border: 'rgba(255,215,170,0.1)',
    divider: 'rgba(255,255,255,0.04)',

    textPrimary: '#f0e6d6',
    textSecondary: '#b0a090',
    textMuted: '#706050',

    accentPrimary: '#d4a56a',
    accentSecondary: '#8b7ec8',

    success: '#7ac5a0',
    warning: '#d4a56a',
    danger: '#c86464',

    grid: 'rgba(212,165,106,0.06)',
    tooltipBackground: 'rgba(12,12,20,0.9)',
    tooltipBorder: 'rgba(212,165,106,0.15)',

    chartPalette: [
      '#d4a56a',
      '#8b7ec8',
      '#7ac5a0',
      '#c87e8a',
      '#6aa8d4',
      '#c8b46a',
      '#a07ec8',
      '#6ad4b0',
    ],
  },

  spacing: {
    pagePadding: '2.5rem',
    sectionGap: '2rem',
    cardPadding: '1.5rem',
    gridGap: '1.5rem',
  },

  cardStyle: {
    borderRadius: '1.25rem',
    borderWidth: '1px',
    shadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)',
    hoverEffect: '0 12px 40px rgba(0,0,0,0.4)',
  },

  chartStyle: {
    gridOpacity: 0.05,
    lineThickness: 2,
    barRadius: 8,
    tooltipBlur: '24px',
    chartAccents: {
      bar: '#d4a56a',
      pie: '#8b7ec8',
      line: '#7ac5a0',
    },
  },

  motion: {
    transitionSpeed: '400ms',
    hoverScale: 1.01,
  },

  meta: {
    themeName: 'Luxury Glass',
    mood: ['dark', 'luxury', 'glassmorphism', 'premium', 'elegant'],
    appearance: 'dark',
  },
};

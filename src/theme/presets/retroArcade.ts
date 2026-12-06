import type { PartialThemeTokens } from '../themeTypes';

/**
 * RETRO ARCADE
 * 80s arcade cabinet aesthetic. Bold primaries, pixel-inspired edges,
 * warm CRT glow feel. Purple/gold/magenta palette.
 */
export const retroArcadeTheme: PartialThemeTokens = {
  colors: {
    background: '#1a0a2e',
    surface: '#220e3a',
    surfaceSecondary: '#2a1248',
    cardBackground: '#2e1650',
    border: 'rgba(255,200,50,0.15)',
    divider: 'rgba(255,200,50,0.08)',

    textPrimary: '#ffe8b0',
    textSecondary: '#c8a0d0',
    textMuted: '#8866aa',

    accentPrimary: '#ffd700',
    accentSecondary: '#ff44cc',

    success: '#44ff88',
    warning: '#ffaa00',
    danger: '#ff4455',

    grid: 'rgba(255,215,0,0.06)',
    tooltipBackground: '#2e1650',
    tooltipBorder: 'rgba(255,215,0,0.2)',

    chartPalette: [
      '#ffd700',
      '#ff44cc',
      '#44ff88',
      '#ff6644',
      '#44ccff',
      '#ff8844',
      '#cc66ff',
      '#88ff44',
    ],
  },

  cardStyle: {
    borderRadius: '8px',
    borderWidth: '2px',
    shadow: '0 4px 0 rgba(255,215,0,0.1), 0 0 40px rgba(255,68,204,0.06)',
    hoverEffect: '0 6px 0 rgba(255,215,0,0.15)',
  },

  chartStyle: {
    gridOpacity: 0.08,
    lineThickness: 3,
    barRadius: 3,
    tooltipBlur: '4px',
    chartAccents: {
      bar: '#ffd700',
      pie: '#ff44cc',
      line: '#44ff88',
    },
  },

  motion: {
    transitionSpeed: '150ms',
    hoverScale: 1.04,
  },

  meta: {
    themeName: 'Retro Arcade',
    mood: ['dark', 'retro', '80s', 'arcade', 'nostalgic'],
    appearance: 'dark',
  },
};

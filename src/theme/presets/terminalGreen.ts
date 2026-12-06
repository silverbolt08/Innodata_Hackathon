import type { PartialThemeTokens } from '../themeTypes';

/**
 * TERMINAL GREEN
 * CRT terminal / hacker aesthetic. Phosphor green on black.
 * Monospace everything. Scanline vibes, zero decoration.
 */
export const terminalGreenTheme: PartialThemeTokens = {
  colors: {
    background: '#0a0a0a',
    surface: '#0e0e0e',
    surfaceSecondary: '#111111',
    cardBackground: '#0e0e0e',
    border: 'rgba(0,255,65,0.15)',
    divider: 'rgba(0,255,65,0.08)',

    textPrimary: '#00ff41',
    textSecondary: '#00cc33',
    textMuted: '#00882a',

    accentPrimary: '#00ff41',
    accentSecondary: '#00cc33',

    success: '#00ff41',
    warning: '#ccff00',
    danger: '#ff3333',

    grid: 'rgba(0,255,65,0.05)',
    tooltipBackground: '#0a0a0a',
    tooltipBorder: 'rgba(0,255,65,0.25)',

    chartPalette: [
      '#00ff41',
      '#00cc33',
      '#33ff77',
      '#66ffaa',
      '#00ff99',
      '#44ff44',
      '#00dd55',
      '#88ffbb',
    ],
  },

  typography: {
    headingFont: 'DM Sans, monospace',
    bodyFont: 'DM Sans, monospace',
    fontWeightHeading: 700,
    fontWeightBody: 400,
  },

  cardStyle: {
    borderRadius: '2px',
    borderWidth: '1px',
    shadow: '0 0 8px rgba(0,255,65,0.06)',
    hoverEffect: '0 0 16px rgba(0,255,65,0.1)',
  },

  chartStyle: {
    gridOpacity: 0.08,
    lineThickness: 1.5,
    barRadius: 0,
    tooltipBlur: '0px',
    chartAccents: {
      bar: '#00ff41',
      pie: '#00cc33',
      line: '#33ff77',
    },
  },

  motion: {
    transitionSpeed: '100ms',
    hoverScale: 1,
  },

  meta: {
    themeName: 'Terminal',
    mood: ['dark', 'terminal', 'hacker', 'monochrome', 'retro'],
    appearance: 'dark',
  },
};

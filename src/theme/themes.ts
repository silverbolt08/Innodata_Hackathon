// ─── Built-in Theme Definitions ──────────────────────────────────────────────
// Each theme is a COMPLETE ThemeTokens object — no partial/optional fields.
//
// These serve as:
//   1. Default themes for dark/light switching
//   2. Fallback base for resolveTheme() when merging LLM-generated partials
//   3. Reference implementations for the token contract
// ─────────────────────────────────────────────────────────────────────────────

import type { ThemeTokens } from './themeTypes';

export const darkTheme: ThemeTokens = {
  colors: {
    background: '#0d0f12',
    surface: '#13161c',
    surfaceSecondary: '#13161c',
    cardBackground: '#1a1e26',
    border: 'rgba(255,255,255,0.07)',
    divider: 'rgba(255,255,255,0.05)',

    textPrimary: '#e2e8f0',
    textSecondary: '#94a3b8',
    textMuted: '#6b7280',

    accentPrimary: '#6ee7b7',
    accentSecondary: '#818cf8',

    success: '#6ee7b7',
    warning: '#fbbf24',
    danger: '#f87171',

    grid: 'rgba(255,255,255,0.04)',
    tooltipBackground: '#1a1e26',
    tooltipBorder: 'rgba(255,255,255,0.1)',

    chartPalette: [
      '#6ee7b7',
      '#818cf8',
      '#fb923c',
      '#f472b6',
      '#34d399',
      '#60a5fa',
      '#a78bfa',
      '#fbbf24',
    ],
  },

  typography: {
    headingFont: 'Syne, sans-serif',
    bodyFont: 'DM Sans, sans-serif',
    titleSize: '1rem',
    bodySize: '0.875rem',
    captionSize: '0.6875rem',
    fontWeightHeading: 700,
    fontWeightBody: 400,
  },

  spacing: {
    pagePadding: '2rem',
    sectionGap: '1.5rem',
    cardPadding: '1.25rem',
    gridGap: '1.5rem',
  },

  cardStyle: {
    borderRadius: '1rem',
    borderWidth: '1px',
    shadow: 'none',
    hoverEffect: 'none',
  },

  chartStyle: {
    gridOpacity: 0.04,
    lineThickness: 2.5,
    axisThickness: 0,
    barRadius: 6,
    tooltipBlur: '8px',
    chartAccents: {
      bar: '#6ee7b7',
      pie: '#818cf8',
      line: '#fb923c',
    },
  },

  motion: {
    transitionSpeed: '300ms',
    hoverScale: 1.02,
  },

  meta: {
    themeName: 'Midnight',
    mood: ['dark', 'professional', 'modern'],
    appearance: 'dark',
  },
};

export const lightTheme: ThemeTokens = {
  colors: {
    background: '#f5f7fb',
    surface: '#eef2f7',
    surfaceSecondary: '#f8fafc',
    cardBackground: '#ffffff',
    border: '#d1d5db',
    divider: '#e5e7eb',

    textPrimary: '#111827',
    textSecondary: '#6b7280',
    textMuted: '#9ca3af',

    accentPrimary: '#5fae99',
    accentSecondary: '#7c7cc2',

    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',

    grid: '#e5e7eb',
    tooltipBackground: '#ffffff',
    tooltipBorder: '#d1d5db',

    chartPalette: [
      '#5f8fa3',
      '#7c7cc2',
      '#c9925a',
      '#b67cb4',
      '#5fae99',
      '#7c9bd6',
      '#9b8bc6',
      '#c3a56b',
    ],
  },

  typography: {
    headingFont: 'Syne, sans-serif',
    bodyFont: 'DM Sans, sans-serif',
    titleSize: '1rem',
    bodySize: '0.875rem',
    captionSize: '0.6875rem',
    fontWeightHeading: 700,
    fontWeightBody: 400,
  },

  spacing: {
    pagePadding: '2rem',
    sectionGap: '1.5rem',
    cardPadding: '1.25rem',
    gridGap: '1.5rem',
  },

  cardStyle: {
    borderRadius: '1rem',
    borderWidth: '1px',
    shadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.06)',
    hoverEffect: '0 2px 8px rgba(0,0,0,0.08)',
  },

  chartStyle: {
    gridOpacity: 1,
    lineThickness: 2.5,
    axisThickness: 0,
    barRadius: 6,
    tooltipBlur: '12px',
    chartAccents: {
      bar: '#5fae99',
      pie: '#7c7cc2',
      line: '#c9925a',
    },
  },

  motion: {
    transitionSpeed: '300ms',
    hoverScale: 1.02,
  },

  meta: {
    themeName: 'Daylight',
    mood: ['light', 'clean', 'professional'],
    appearance: 'light',
  },
};

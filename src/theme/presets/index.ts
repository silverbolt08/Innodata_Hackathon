// ─── Theme Preset Registry ───────────────────────────────────────────────────
// Central registry of all available theme presets.
// Each preset is a PartialThemeTokens — resolved against a base theme at runtime.
//
// Adding a new preset:
//   1. Create a new file in src/theme/presets/
//   2. Export a PartialThemeTokens
//   3. Add to THEME_PRESETS below
// ─────────────────────────────────────────────────────────────────────────────

import type { PartialThemeTokens } from '../themeTypes';
import { cyberpunkTheme } from './cyberpunk';
import { retroArcadeTheme } from './retroArcade';
import { brutalistTheme } from './brutalist';
import { luxuryGlassTheme } from './luxuryGlass';
import { terminalGreenTheme } from './terminalGreen';

export interface ThemePreset {
  /** Unique identifier */
  id: string;
  /** Display name */
  name: string;
  /** Short description */
  description: string;
  /** Primary accent color — used for the preset pill UI */
  swatch: string;
  /** The partial token data */
  tokens: PartialThemeTokens;
}

/**
 * Built-in theme presets.
 * 'dark' and 'light' are handled separately as full ThemeTokens.
 */
export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    description: 'Neon-on-black, sharp corners, glowing shadows',
    swatch: '#00fff2',
    tokens: cyberpunkTheme,
  },
  {
    id: 'retro-arcade',
    name: 'Retro Arcade',
    description: '80s cabinet vibes, gold and magenta',
    swatch: '#ffd700',
    tokens: retroArcadeTheme,
  },
  {
    id: 'brutalist',
    name: 'Brutalist',
    description: 'Raw, zero decoration, stark contrast',
    swatch: '#ff0000',
    tokens: brutalistTheme,
  },
  {
    id: 'luxury-glass',
    name: 'Luxury Glass',
    description: 'Glassmorphism, frosted gold, premium feel',
    swatch: '#d4a56a',
    tokens: luxuryGlassTheme,
  },
  {
    id: 'terminal',
    name: 'Terminal',
    description: 'Phosphor green, CRT hacker aesthetic',
    swatch: '#00ff41',
    tokens: terminalGreenTheme,
  },
];

export function getPresetById(id: string): ThemePreset | undefined {
  return THEME_PRESETS.find((p) => p.id === id);
}

// ─── Semantic Debug Utilities ─────────────────────────────────────────────────
// Helpers for the SemanticDebugCard component.
// Provides human-readable labels and chart-ready data structures.
// ─────────────────────────────────────────────────────────────────────────────

import type { SemanticStyleProfile } from './semanticTypes';

export interface SemanticDimensionMeta {
  key: string;
  label: string;
  value: number;
  description: string;
  /** 0-100 display value */
  displayValue: number;
}

/**
 * Extract all 9 top-level numeric dimensions as labeled metadata
 * for rendering in a radar chart or table.
 */
export function getSemanticDimensions(profile: SemanticStyleProfile): SemanticDimensionMeta[] {
  return [
    { key: 'energy',          label: 'Energy',          value: profile.energy,          displayValue: profile.energy,          description: 'Visual intensity and vibrancy' },
    { key: 'softness',        label: 'Softness',        value: profile.softness,        displayValue: profile.softness,        description: 'Roundness and warmth of surfaces' },
    { key: 'futurism',        label: 'Futurism',        value: profile.futurism,        displayValue: profile.futurism,        description: 'Alienness and tech-forward aesthetic' },
    { key: 'luxury',          label: 'Luxury',          value: profile.luxury,          displayValue: profile.luxury,          description: 'Premium and opulent feel' },
    { key: 'playfulness',     label: 'Playfulness',     value: profile.playfulness,     displayValue: profile.playfulness,     description: 'Whimsy and consumer-friendliness' },
    { key: 'minimalism',      label: 'Minimalism',      value: profile.minimalism,      displayValue: profile.minimalism,      description: 'Restraint and whitespace' },
    { key: 'expressiveness',  label: 'Expressiveness',  value: profile.expressiveness,  displayValue: profile.expressiveness,  description: 'Color range and visual boldness' },
    { key: 'professionalism', label: 'Professionalism', value: profile.professionalism, displayValue: profile.professionalism, description: 'Corporate and institutional tone' },
    { key: 'density',         label: 'Density',         value: profile.density,         displayValue: profile.density,         description: 'Information compactness' },
  ];
}

/**
 * Get geometry/motion/visual sub-dimensions for a detail view.
 */
export function getSemanticSubDimensions(profile: SemanticStyleProfile): SemanticDimensionMeta[] {
  return [
    { key: 'roundness',     label: 'Roundness',     value: profile.geometry.roundness,           displayValue: profile.geometry.roundness,          description: 'Corner radius softness' },
    { key: 'sharpness',     label: 'Grid Sharpness',value: profile.geometry.sharpness,           displayValue: profile.geometry.sharpness,          description: 'Chart grid and structural lines' },
    { key: 'borderStr',     label: 'Border Weight', value: profile.geometry.borderStrength,      displayValue: profile.geometry.borderStrength,     description: 'Border visibility' },
    { key: 'motIntensity',  label: 'Motion',        value: profile.motion.intensity,             displayValue: profile.motion.intensity,            description: 'Animation speed and scale' },
    { key: 'motSmoothness', label: 'Smoothness',    value: profile.motion.smoothness,            displayValue: profile.motion.smoothness,           description: 'Easing and fluidity' },
    { key: 'glow',          label: 'Glow',          value: profile.visualLanguage.glow,          displayValue: profile.visualLanguage.glow,         description: 'Neon/halo light effects' },
    { key: 'transparency',  label: 'Glass',         value: profile.visualLanguage.transparency,  displayValue: profile.visualLanguage.transparency,  description: 'Frosted glass / transparency' },
    { key: 'layering',      label: 'Depth',         value: profile.visualLanguage.layering,      displayValue: profile.visualLanguage.layering,     description: 'Shadow depth and 3D layering' },
  ];
}

/**
 * Get a color for a dimension bar based on its value.
 * High → vibrant, low → muted.
 */
export function getDimensionBarColor(value: number, accent: string): string {
  if (value >= 75) return accent;
  if (value >= 40) return accent + '99';
  return accent + '44';
}

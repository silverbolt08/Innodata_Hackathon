// ─── Semantic Presets ────────────────────────────────────────────────────────
// Hand-authored semantic profiles for canonical aesthetic archetypes.
// These are SEMANTIC INTENT DEFINITIONS, not themes.
//
// These can be:
//   1. Applied directly (no AI needed)
//   2. Used as reference for the LLM extraction system prompt
//   3. Used as test cases for the semantic compiler
// ─────────────────────────────────────────────────────────────────────────────

import type { SemanticStyleProfile } from './semanticTypes';

export interface SemanticPreset {
  id: string;
  name: string;
  description: string;
  examplePrompts: string[];
  profile: SemanticStyleProfile;
}

export const SEMANTIC_PRESETS: SemanticPreset[] = [
  // ── Cyberpunk ────────────────────────────────────────────────────────────
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    description: 'Neon-soaked dystopian future. High energy, glowing, aggressive.',
    examplePrompts: [
      'cyberpunk trading terminal',
      'neon hacker dashboard',
      'blade runner aesthetic',
      'dystopian futuristic UI',
    ],
    profile: {
      appearance: 'dark',
      mood: ['cyberpunk', 'neon', 'aggressive', 'futuristic', 'dystopian'],
      colorFamily: 'cyan',
      energy: 90,
      softness: 10,
      density: 70,
      futurism: 95,
      luxury: 20,
      professionalism: 40,
      playfulness: 30,
      minimalism: 15,
      expressiveness: 95,
      geometry: { roundness: 5, sharpness: 90, borderStrength: 70 },
      motion: { intensity: 80, smoothness: 30 },
      typography: { style: 'technical', weight: 'bold' },
      visualLanguage: { glow: 95, transparency: 20, layering: 50, noise: 10 },
    },
  },

  // ── Brutalist ────────────────────────────────────────────────────────────
  {
    id: 'brutalist',
    name: 'Brutalist',
    description: 'Raw, undecorated, confrontational. Zero softness. Maximum structure.',
    examplePrompts: [
      'brutalist design',
      'raw minimal no decoration',
      'stark black and white UI',
      'anti-design dashboard',
    ],
    profile: {
      appearance: 'light',
      mood: ['brutalist', 'raw', 'stark', 'confrontational', 'structural'],
      colorFamily: 'neutral',
      energy: 60,
      softness: 0,
      density: 80,
      futurism: 5,
      luxury: 0,
      professionalism: 85,
      playfulness: 0,
      minimalism: 85,
      expressiveness: 70,
      geometry: { roundness: 0, sharpness: 100, borderStrength: 100 },
      motion: { intensity: 0, smoothness: 0 },
      typography: { style: 'retro', weight: 'bold' },
      visualLanguage: { glow: 0, transparency: 0, layering: 5, noise: 5 },
    },
  },

  // ── Retro Arcade ─────────────────────────────────────────────────────────
  {
    id: 'retro-arcade',
    name: 'Retro Arcade',
    description: '80s arcade cabinet. Bold primaries, pixel aesthetic, nostalgia.',
    examplePrompts: [
      'retro 80s arcade',
      'pixel game UI',
      'vintage arcade cabinet',
      'neon 80s aesthetic',
    ],
    profile: {
      appearance: 'dark',
      mood: ['retro', '80s', 'arcade', 'nostalgic', 'playful', 'colorful'],
      colorFamily: 'pink',
      energy: 85,
      softness: 20,
      density: 55,
      futurism: 30,
      luxury: 10,
      professionalism: 10,
      playfulness: 90,
      minimalism: 5,
      expressiveness: 90,
      geometry: { roundness: 15, sharpness: 60, borderStrength: 80 },
      motion: { intensity: 70, smoothness: 20 },
      typography: { style: 'retro', weight: 'bold' },
      visualLanguage: { glow: 60, transparency: 0, layering: 30, noise: 5 },
    },
  },

  // ── Luxury Fintech ───────────────────────────────────────────────────────
  {
    id: 'luxury-fintech',
    name: 'Luxury Fintech',
    description: 'Premium financial analytics. Gold accents, frosted glass, refined.',
    examplePrompts: [
      'luxury fintech dashboard',
      'premium financial analytics',
      'private banking UI',
      'wealth management dashboard',
      'bloomberg terminal luxury',
    ],
    profile: {
      appearance: 'dark',
      mood: ['luxury', 'premium', 'elegant', 'financial', 'refined'],
      colorFamily: 'gold',
      energy: 25,
      softness: 70,
      density: 45,
      futurism: 55,
      luxury: 95,
      professionalism: 90,
      playfulness: 0,
      minimalism: 65,
      expressiveness: 40,
      geometry: { roundness: 75, sharpness: 15, borderStrength: 25 },
      motion: { intensity: 25, smoothness: 95 },
      typography: { style: 'editorial', weight: 'light' },
      visualLanguage: { glow: 15, transparency: 80, layering: 85, noise: 0 },
    },
  },

  // ── Terminal Military ────────────────────────────────────────────────────
  {
    id: 'terminal-military',
    name: 'Terminal Military',
    description: 'CRT command center. Phosphor green, monochrome, tactical.',
    examplePrompts: [
      'military command center UI',
      'tactical operations dashboard',
      'CRT terminal green',
      'hacker command interface',
      'NORAD display aesthetic',
    ],
    profile: {
      appearance: 'dark',
      mood: ['military', 'terminal', 'tactical', 'monochrome', 'hacker'],
      colorFamily: 'green',
      energy: 50,
      softness: 0,
      density: 90,
      futurism: 40,
      luxury: 0,
      professionalism: 100,
      playfulness: 0,
      minimalism: 80,
      expressiveness: 30,
      geometry: { roundness: 0, sharpness: 100, borderStrength: 40 },
      motion: { intensity: 20, smoothness: 10 },
      typography: { style: 'technical', weight: 'medium' },
      visualLanguage: { glow: 30, transparency: 0, layering: 10, noise: 5 },
    },
  },

  // ── Apple Keynote ────────────────────────────────────────────────────────
  {
    id: 'apple-keynote',
    name: 'Apple Keynote',
    description: 'Clean, spacious, confident. Pristine white or deep space gray.',
    examplePrompts: [
      'Apple keynote slides',
      'Apple WWDC style',
      'clean Apple design language',
      'iOS aesthetic dashboard',
      'minimal tech presentation',
    ],
    profile: {
      appearance: 'dark',
      mood: ['minimal', 'clean', 'confident', 'premium', 'tech'],
      colorFamily: 'neutral',
      energy: 30,
      softness: 75,
      density: 20,
      futurism: 70,
      luxury: 80,
      professionalism: 95,
      playfulness: 10,
      minimalism: 95,
      expressiveness: 20,
      geometry: { roundness: 80, sharpness: 5, borderStrength: 5 },
      motion: { intensity: 40, smoothness: 98 },
      typography: { style: 'modern', weight: 'light' },
      visualLanguage: { glow: 0, transparency: 30, layering: 25, noise: 0 },
    },
  },

  // ── Playful Startup ──────────────────────────────────────────────────────
  {
    id: 'playful-startup',
    name: 'Playful Startup',
    description: 'Energetic, colorful, friendly. Consumer product vibes.',
    examplePrompts: [
      'playful startup dashboard',
      'consumer product UI',
      'colorful friendly analytics',
      'social media app style',
      'Duolingo-style dashboard',
    ],
    profile: {
      appearance: 'light',
      mood: ['playful', 'colorful', 'friendly', 'energetic', 'consumer'],
      colorFamily: 'pink',
      energy: 80,
      softness: 85,
      density: 30,
      futurism: 40,
      luxury: 20,
      professionalism: 30,
      playfulness: 95,
      minimalism: 25,
      expressiveness: 90,
      geometry: { roundness: 90, sharpness: 5, borderStrength: 30 },
      motion: { intensity: 80, smoothness: 70 },
      typography: { style: 'playful', weight: 'bold' },
      visualLanguage: { glow: 20, transparency: 10, layering: 20, noise: 0 },
    },
  },
];

export function getSemanticPresetById(id: string): SemanticPreset | undefined {
  return SEMANTIC_PRESETS.find((p) => p.id === id);
}

// ─── Semantic → Theme Compiler ───────────────────────────────────────────────
// THE VISUAL COMPILER.
//
// Input:  SemanticStyleProfile (LLM-generated, validated, normalized)
// Output: PartialThemeTokens  (passed to resolveTheme() → ThemeProvider)
//
// Rules:
//   - Fully deterministic: same input ALWAYS produces same output
//   - No randomness, no external calls
//   - Pure functions only
//   - Every decision is traceable to a semantic dimension
//
// Pipeline:
//   SemanticStyleProfile
//     ↓ compileColors()
//     ↓ compileTypography()
//     ↓ compileSpacing()
//     ↓ compileCardStyle()
//     ↓ compileChartStyle()
//     ↓ compileMotion()
//     ↓ compileMeta()
//   PartialThemeTokens
// ─────────────────────────────────────────────────────────────────────────────

import type { SemanticStyleProfile } from './semanticTypes';
import type { SemanticCompilationResult, SemanticRationale } from './semanticTypes';
import type { PartialThemeTokens } from '../theme/themeTypes';

// ─── Math Utilities ──────────────────────────────────────────────────────────

/** Linearly interpolate between a and b using t in [0,1] */
function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * Math.max(0, Math.min(1, t)));
}

/** Normalize a 0–100 dimension to 0–1 */
function n(dim: number): number {
  return dim / 100;
}

/** Convert HSL to hex string */
function hsl(h: number, s: number, l: number): string {
  return `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`;
}

/** Convert HSL with alpha to hsla string */
function hsla(h: number, s: number, l: number, a: number): string {
  return `hsla(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%, ${a.toFixed(2)})`;
}

// ─── Color Compiler ──────────────────────────────────────────────────────────

interface AccentHSL { h: number; s: number; l: number }

// Hue center for each color family (mid-range of the family's hue band)
const COLOR_FAMILY_HUE: Record<string, number> = {
  green:   132,  // 120–145°
  cyan:    185,  // 175–200°
  blue:    225,  // 210–240°
  purple:  275,  // 260–290°
  pink:    315,  // 300–330°
  red:     5,    // 340–15°
  orange:  28,   // 20–40°
  gold:    46,   // 42–52°
  warm:    42,   // 30–55°
  neutral: -1,   // Sentinel: use dimension-based fallback
};

function deriveAccentHue(p: SemanticStyleProfile): number {
  // colorFamily takes ABSOLUTE priority when explicitly set
  const familyHue = COLOR_FAMILY_HUE[p.colorFamily];
  if (familyHue !== undefined && familyHue >= 0) {
    // Fine-tune within the family band using energy/expressiveness for variety
    const bandWidth = 15; // ±15° within family band
    const offset = (p.expressiveness / 100 - 0.5) * bandWidth;
    return ((familyHue + offset) + 360) % 360;
  }

  // Fallback: dimension-driven hue (only when colorFamily === 'neutral')
  const { futurism, luxury, playfulness, energy } = p;
  const dom = Math.max(futurism, luxury, playfulness, energy);
  if (dom === futurism && futurism > 60) return lerp(175, 200, n(futurism));
  if (dom === luxury && luxury > 55) return lerp(35, 48, n(luxury));
  if (dom === playfulness && playfulness > 55) return lerp(280, 320, n(playfulness));
  if (dom === energy && energy > 70) return lerp(0, 25, n(energy));
  return lerp(160, 180, n(p.professionalism)); // professional teal default
}


function deriveAccentSaturation(p: SemanticStyleProfile): number {
  // High energy + expressiveness → very saturated (80–100%)
  // Luxury → moderate saturation, golden (55–70%)
  // Minimalism → desaturated (30–50%)
  const base = lerp(45, 95, n(p.expressiveness));
  const luxAdjust = p.luxury > 60 ? -15 : 0;
  const minAdjust = -lerp(0, 25, n(p.minimalism));
  return Math.max(25, Math.min(100, base + luxAdjust + minAdjust));
}

function deriveAccentLightness(p: SemanticStyleProfile, dark: boolean): number {
  if (dark) {
    // Dark mode: accents need to be bright
    const base = lerp(50, 70, n(p.energy));
    const glowBoost = lerp(0, 8, n(p.visualLanguage.glow));
    return Math.min(80, base + glowBoost);
  } else {
    // Light mode: accents can be darker/richer
    return lerp(35, 52, n(p.expressiveness));
  }
}

function deriveChartPalette(accent: AccentHSL, p: SemanticStyleProfile): string[] {
  // Generate 8 harmonious colors rotating around the hue wheel
  // Expressiveness controls how wide the spread is (30°–180°)
  const spread = lerp(30, 180, n(p.expressiveness));
  const step = spread / 7;
  const sShift = p.visualLanguage.glow > 50 ? 10 : 0;
  const dark = p.appearance === 'dark';

  return Array.from({ length: 8 }, (_, i) => {
    const hue = (accent.h + i * step) % 360;
    const sat = Math.min(100, accent.s + (i % 2 === 0 ? 0 : sShift));
    const light = dark
      ? lerp(45, 70, n((i * 15) % 60 + 30))
      : lerp(35, 55, n((i * 15) % 60 + 30));
    return hsl(hue, sat, light);
  });
}

function compileColors(p: SemanticStyleProfile): PartialThemeTokens['colors'] {
  const dark = p.appearance === 'dark';
  const accentH = deriveAccentHue(p);
  const accentS = deriveAccentSaturation(p);
  const accentL = deriveAccentLightness(p, dark);
  const accent: AccentHSL = { h: accentH, s: accentS, l: accentL };

  // Background: pure black for high futurism/glow, warmer for luxury, white/off-white for light
  let bgL: number, surfL: number, cardL: number;
  if (dark) {
    bgL = lerp(4, 12, n(100 - p.futurism));
    bgL = p.luxury > 60 ? Math.max(bgL - 2, 3) : bgL;
    surfL = bgL + lerp(2, 6, n(p.luxury));
    cardL = surfL + lerp(2, 5, n(100 - p.minimalism));
  } else {
    // Light mode: background range 96.5% - 98.5%
    bgL = lerp(96.5, 98.5, n(100 - p.density));
    surfL = bgL - 2.5;
    cardL = 100;
  }

  // Background hue: neutral (0 sat) for minimalism, slight tint for futurism/expressiveness
  const bgSat = dark 
    ? lerp(0, 15, n(p.futurism * 0.5)) 
    : (p.minimalism > 60 ? lerp(1, 4, n(p.expressiveness)) : lerp(4, 8, n(p.expressiveness)));
  const bgHue = dark ? (accentH + 210) % 360 : accentH; // complementary tint in dark, matching wash in light

  // Transparency in surfaces (glassmorphism)
  const glassAlpha = n(p.visualLanguage.transparency);

  const background = dark
    ? hsl(bgHue, bgSat, bgL)
    : hsl(bgHue, bgSat, bgL); // Beautiful light tint background!

  const surface = p.visualLanguage.transparency > 40 && dark
    ? hsla(accentH, 15, surfL + 5, 0.04 + glassAlpha * 0.08)
    : hsl(bgHue, bgSat, surfL);

  const cardBackground = dark
    ? (p.visualLanguage.transparency > 40
        ? hsla(accentH, 15, cardL + 5, 0.06 + glassAlpha * 0.1)
        : hsl(bgHue, bgSat, cardL))
    : (p.visualLanguage.transparency > 40 
        ? `rgba(255, 255, 255, ${(0.92 - glassAlpha * 0.1).toFixed(2)})` 
        : '#ffffff');

  // Border
  const borderStrengthAlpha = 0.04 + n(p.geometry.borderStrength) * 0.4;
  const border = dark
    ? hsla(accentH, accentS * 0.5, 80, borderStrengthAlpha)
    : hsla(accentH, 8, 20, 0.04 + n(p.geometry.borderStrength) * 0.12);

  const divider = dark
    ? hsla(0, 0, 100, borderStrengthAlpha * 0.5)
    : hsla(accentH, 8, 20, 0.02 + n(p.geometry.borderStrength) * 0.06);

  // Text: Charcoal, Graphite, and Soft Gray for light mode
  const textPrimary = dark 
    ? hsl(0, 0, lerp(80, 98, n(p.minimalism))) 
    : hsl(accentH, 12, lerp(12, 18, n(100 - p.minimalism)));
  const textSecondary = dark 
    ? hsl(accentH, 10, lerp(45, 65, n(100 - p.density))) 
    : hsl(accentH, 8, lerp(36, 44, n(100 - p.density)));
  const textMuted = dark 
    ? hsl(accentH, 8, lerp(30, 45, n(100 - p.density))) 
    : hsl(accentH, 6, lerp(52, 60, n(100 - p.density)));

  // Accents
  const accentPrimary = hsl(accentH, accentS, accentL);
  const secondaryH = (accentH + 40) % 360; // Analogous
  const accentSecondary = hsl(secondaryH, accentS - 5, accentL - 5);

  // Semantic colors
  const success = hsl(145, 65, dark ? 58 : 40);
  const warning = hsl(38, 90, dark ? 60 : 45);
  const danger = hsl(355, 75, dark ? 62 : 50);

  // Chart grid
  const grid = dark
    ? hsla(accentH, 30, 80, 0.03 + n(p.geometry.sharpness) * 0.08)
    : hsla(accentH, 8, 20, 0.03 + n(p.geometry.sharpness) * 0.05);

  // Tooltip
  const tooltipBg = dark
    ? hsla(bgHue, bgSat * 2, cardL, p.visualLanguage.transparency > 40 ? 0.85 : 1)
    : 'rgba(255, 255, 255, 0.94)';
  const tooltipBorder = dark
    ? hsla(accentH, accentS * 0.4, 70, 0.15)
    : hsla(accentH, 8, 20, 0.06);

  // Chart palette
  const chartPalette = deriveChartPalette(accent, p);

  return {
    background,
    surface: String(surface),
    surfaceSecondary: String(surface),
    cardBackground: String(cardBackground),
    border: String(border),
    divider: String(divider),
    textPrimary,
    textSecondary,
    textMuted,
    accentPrimary,
    accentSecondary,
    success,
    warning,
    danger,
    grid: String(grid),
    tooltipBackground: String(tooltipBg),
    tooltipBorder: String(tooltipBorder),
    chartPalette,
  };
}

// ─── Typography Compiler ─────────────────────────────────────────────────────

const FONT_MAP: Record<string, { heading: string; body: string }> = {
  modern:    { heading: 'Syne, sans-serif',              body: 'DM Sans, sans-serif' },
  technical: { heading: 'Space Grotesk, monospace',      body: 'Space Grotesk, monospace' },
  retro:     { heading: 'Syne, sans-serif',              body: 'DM Sans, sans-serif' },
  editorial: { heading: 'Playfair Display, serif',       body: 'DM Sans, sans-serif' },
  playful:   { heading: 'Nunito, sans-serif',            body: 'Nunito, sans-serif' },
};

function compileTypography(p: SemanticStyleProfile): PartialThemeTokens['typography'] {
  const fonts = FONT_MAP[p.typography.style] ?? FONT_MAP.modern;
  const weightMap: Record<string, number> = { light: 300, medium: 500, bold: 700 };
  const headingWeight = p.typography.weight === 'bold' ? 800 : weightMap[p.typography.weight] ?? 600;
  const bodyWeight = p.typography.weight === 'light' ? 300 : 400;

  // Density affects sizing — compact = smaller
  const baseSize = lerp(0.8125, 1.125, n(100 - p.density));
  const titleSize = `${(baseSize).toFixed(4)}rem`;
  const bodySize = `${(baseSize * 0.875).toFixed(4)}rem`;
  const captionSize = `${(baseSize * 0.6875).toFixed(4)}rem`;

  return {
    headingFont: fonts.heading,
    bodyFont: fonts.body,
    titleSize,
    bodySize,
    captionSize,
    fontWeightHeading: headingWeight,
    fontWeightBody: bodyWeight,
  };
}

// ─── Spacing Compiler ────────────────────────────────────────────────────────

function compileSpacing(p: SemanticStyleProfile): PartialThemeTokens['spacing'] {
  // Luxury → generous spacing; Density → compact; Minimalism → airy
  let spacingMult = 1 + n(p.luxury) * 0.5 - n(p.density) * 0.4 + n(p.minimalism) * 0.2;
  if (p.appearance === 'light') {
    spacingMult *= 1.15; // Editorial breathing room
  }
  const base = Math.max(0.75, Math.min(2.5, 1.25 * spacingMult));

  return {
    pagePadding: `${(base * 1.6).toFixed(2)}rem`,
    sectionGap: `${(base * 1.2).toFixed(2)}rem`,
    cardPadding: `${(base).toFixed(2)}rem`,
    gridGap: `${(base * 1.2).toFixed(2)}rem`,
  };
}

// ─── Card Style Compiler ─────────────────────────────────────────────────────

function compileCardStyle(p: SemanticStyleProfile): PartialThemeTokens['cardStyle'] {
  const dark = p.appearance === 'dark';

  // Roundness: 0 → 0px, 100 → 1.5rem
  const radiusPx = lerp(0, 24, n(p.geometry.roundness));
  const borderRadius = radiusPx === 0 ? '0px' : `${(radiusPx / 16).toFixed(3)}rem`;

  // Border
  const borderWidthPx = p.geometry.borderStrength < 10 ? 0 : p.geometry.borderStrength < 40 ? 1 : 2;
  const borderWidth = `${borderWidthPx}px`;

  // Shadow
  let shadow = 'none';
  if (!dark) {
    // Stripe/Linear-style layered soft shadows with an inner white shine
    const blur = lerp(8, 48, n(p.visualLanguage.layering || 30));
    const opacity = lerp(0.02, 0.08, n((p.luxury || 30) + (p.visualLanguage.layering || 30)) / 2);
    const yOffset = lerp(1, 8, n(p.visualLanguage.layering || 30));
    shadow = `0 1px 3px rgba(15, 23, 42, 0.01), 0 ${yOffset}px ${blur}px rgba(15, 23, 42, ${opacity.toFixed(3)}), inset 0 1px 0 rgba(255, 255, 255, 0.9)`;
    if (p.visualLanguage.glow > 50) {
      const accentH = deriveAccentHue(p);
      shadow += `, 0 0 ${lerp(12, 30, n(p.visualLanguage.glow))}px ${hsla(accentH, 80, 50, 0.03)}`;
    }
  } else if (p.visualLanguage.glow > 50) {
    // Glow shadow
    const accentH = deriveAccentHue(p);
    const glowSpread = lerp(10, 40, n(p.visualLanguage.glow));
    const glowAlpha = (n(p.visualLanguage.glow) * 0.3).toFixed(2);
    shadow = `0 0 ${glowSpread}px ${hsla(accentH, 80, 60, Number(glowAlpha))}`;
  } else if (p.luxury > 40 || p.visualLanguage.layering > 40) {
    // Depth shadow
    const blur = lerp(8, 48, n(p.visualLanguage.layering));
    const opacity = lerp(0.1, 0.4, n(p.luxury + p.visualLanguage.layering) / 2);
    if (dark) {
      shadow = `0 ${lerp(2, 12, n(p.visualLanguage.layering))}px ${blur}px rgba(0,0,0,${opacity.toFixed(2)})`;
      if (p.visualLanguage.transparency > 40) {
        shadow += `, inset 0 1px 0 rgba(255,255,255,0.05)`;
      }
    } else {
      shadow = `0 ${lerp(1, 8, n(p.visualLanguage.layering))}px ${blur}px rgba(0,0,0,${(opacity * 0.5).toFixed(2)})`;
    }
  }

  const hoverEffect = p.motion.intensity < 10 
    ? 'none' 
    : (dark 
        ? shadow 
        : `0 2px 6px rgba(15, 23, 42, 0.01), 0 ${lerp(4, 16, n(p.visualLanguage.layering || 30))}px ${lerp(12, 60, n(p.visualLanguage.layering || 30))}px rgba(15, 23, 42, ${(lerp(0.04, 0.14, n((p.luxury || 30) + (p.visualLanguage.layering || 30)) / 2)).toFixed(3)}), inset 0 1px 0 rgba(255, 255, 255, 0.9)`);

  return { borderRadius, borderWidth, shadow, hoverEffect };
}

// ─── Chart Style Compiler ────────────────────────────────────────────────────

function compileChartStyle(p: SemanticStyleProfile, accentH: number, accentS: number, accentL: number): PartialThemeTokens['chartStyle'] {
  const dark = p.appearance === 'dark';

  const gridOpacity = lerp(1, 12, n(p.geometry.sharpness)) / 100;
  const lineThickness = lerp(1, 4, n(p.expressiveness));
  const barRadius = p.geometry.roundness < 10 ? 0 : lerp(2, 12, n(p.geometry.roundness));
  const tooltipBlur = p.visualLanguage.transparency < 20 ? '0px' : `${lerp(4, 24, n(p.visualLanguage.transparency))}px`;

  // Per-type accents: shift hue slightly for variety
  const barAccent = hsl(accentH, accentS, accentL);
  const pieAccent = hsl((accentH + 30) % 360, accentS, dark ? accentL - 5 : accentL + 5);
  const lineAccent = hsl((accentH + 60) % 360, accentS, accentL);

  return {
    gridOpacity,
    lineThickness,
    axisThickness: p.geometry.borderStrength < 30 ? 0 : 1,
    barRadius,
    tooltipBlur,
    chartAccents: { bar: barAccent, pie: pieAccent, line: lineAccent },
  };
}

// ─── Motion Compiler ─────────────────────────────────────────────────────────

function compileMotion(p: SemanticStyleProfile): PartialThemeTokens['motion'] {
  if (p.motion.intensity === 0) {
    return { transitionSpeed: '0ms', hoverScale: 1 };
  }
  // Smoothness → easing curve (not exposed in tokens, but affects duration feel)
  // High smoothness → longer easing to feel fluid
  const baseMs = lerp(80, 500, n(p.motion.intensity));
  const smoothnessMult = 1 + n(p.motion.smoothness) * 0.4;
  const ms = Math.round(baseMs * smoothnessMult);
  const hoverScale = 1 + n(p.motion.intensity) * 0.03;

  return {
    transitionSpeed: `${ms}ms`,
    hoverScale: Number(hoverScale.toFixed(3)),
  };
}

// ─── Main Compiler ───────────────────────────────────────────────────────────

/**
 * Deterministically compile a SemanticStyleProfile into PartialThemeTokens.
 *
 * Same input → always same output.
 * No randomness. No external calls.
 */
export function semanticToTheme(profile: SemanticStyleProfile): SemanticCompilationResult {
  const accentH = deriveAccentHue(profile);
  const accentS = deriveAccentSaturation(profile);
  const accentL = deriveAccentLightness(profile, profile.appearance === 'dark');

  const colors = compileColors(profile);
  const typography = compileTypography(profile);
  const spacing = compileSpacing(profile);
  const cardStyle = compileCardStyle(profile);
  const chartStyle = compileChartStyle(profile, accentH, accentS, accentL);
  const motion = compileMotion(profile);

  const tokens: PartialThemeTokens = {
    colors,
    typography,
    spacing,
    cardStyle,
    chartStyle,
    motion,
    meta: {
      themeName: profile.mood.slice(0, 2).map(m => m.charAt(0).toUpperCase() + m.slice(1)).join(' '),
      mood: profile.mood,
      appearance: profile.appearance,
    },
  };

  // Build rationale
  const rationale: SemanticRationale = {
    appearance: `${profile.appearance === 'dark' ? 'Dark' : 'Light'} base selected from appearance field.`,
    colors: `Accent hue ${Math.round(accentH)}° derived from dominant dimension: ${
      profile.futurism > 60 ? 'futurism→cyan' :
      profile.luxury > 55 ? 'luxury→gold' :
      profile.playfulness > 55 ? 'playfulness→purple' :
      profile.energy > 70 ? 'energy→red-orange' : 'professionalism→teal'
    }. Saturation ${Math.round(accentS)}% from expressiveness (${profile.expressiveness}).`,
    palette: `8-color palette spanning ${Math.round(30 + n(profile.expressiveness) * 150)}° of hue wheel. Spread driven by expressiveness (${profile.expressiveness}).`,
    typography: `${profile.typography.style} style → ${FONT_MAP[profile.typography.style]?.heading ?? 'Syne'}. Weight: ${profile.typography.weight}.`,
    spacing: `${profile.luxury > 60 ? 'Generous' : profile.density > 60 ? 'Compact' : 'Standard'} spacing. Luxury: ${profile.luxury}, Density: ${profile.density}.`,
    cardGeometry: `Border radius: ${(cardStyle as {borderRadius: string}).borderRadius} from roundness (${profile.geometry.roundness}). Border: ${(cardStyle as {borderWidth: string}).borderWidth} from borderStrength (${profile.geometry.borderStrength}).`,
    shadow: `${profile.visualLanguage.glow > 50 ? 'Glow shadow' : profile.luxury > 40 ? 'Depth shadow' : 'No shadow'} from glow (${profile.visualLanguage.glow}) + layering (${profile.visualLanguage.layering}) + luxury (${profile.luxury}).`,
    motion: `${(motion as {transitionSpeed: string}).transitionSpeed} transition from intensity (${profile.motion.intensity}) × smoothness (${profile.motion.smoothness}). Hover scale: ${(motion as {hoverScale: number}).hoverScale}.`,
    chartStyle: `Grid opacity ${((chartStyle as {gridOpacity: number}).gridOpacity).toFixed(3)} from sharpness (${profile.geometry.sharpness}). Bar radius ${(chartStyle as {barRadius: number}).barRadius}px from roundness.`,
  };

  return { tokens, rationale };
}

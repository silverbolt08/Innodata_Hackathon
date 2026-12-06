// ─── Theme Token Validator ────────────────────────────────────────────────────
// Runtime validation for ThemeTokens.
// The renderer must NEVER crash due to malformed theme data.
//
// Strategy:
//   - Validate shape and value types
//   - Collect warnings (never throw)
//   - Log warnings in dev mode
//   - Return structured result
// ─────────────────────────────────────────────────────────────────────────────

import type { ThemeTokens } from './themeTypes';

export interface ValidationResult {
  /** Whether the theme is structurally complete */
  valid: boolean;
  /** Human-readable warnings for missing or malformed tokens */
  warnings: string[];
}

// ─── Validation Helpers ──────────────────────────────────────────────────────

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && value > 0;
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && value >= 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === 'string');
}

const COLOR_PATTERN = /^(#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(|[a-z]+$)/;

function looksLikeColor(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  return COLOR_PATTERN.test(value.trim());
}

// ─── Section Validators ──────────────────────────────────────────────────────

function validateColors(colors: unknown, warnings: string[]): void {
  if (!colors || typeof colors !== 'object') {
    warnings.push('[colors] Missing or not an object');
    return;
  }
  const c = colors as Record<string, unknown>;

  const requiredColorKeys = [
    'background', 'surface', 'surfaceSecondary', 'cardBackground',
    'border', 'divider', 'textPrimary', 'textSecondary', 'textMuted',
    'accentPrimary', 'accentSecondary', 'success', 'warning', 'danger',
    'grid', 'tooltipBackground', 'tooltipBorder',
  ];

  for (const key of requiredColorKeys) {
    if (!isNonEmptyString(c[key])) {
      warnings.push(`[colors.${key}] Missing or empty`);
    } else if (!looksLikeColor(c[key])) {
      warnings.push(`[colors.${key}] Value "${c[key]}" does not look like a valid color`);
    }
  }

  if (!isStringArray(c.chartPalette)) {
    warnings.push('[colors.chartPalette] Must be a non-empty array of color strings');
  }
}

function validateTypography(typography: unknown, warnings: string[]): void {
  if (!typography || typeof typography !== 'object') {
    warnings.push('[typography] Missing or not an object');
    return;
  }
  const t = typography as Record<string, unknown>;

  for (const key of ['headingFont', 'bodyFont', 'titleSize', 'bodySize', 'captionSize']) {
    if (!isNonEmptyString(t[key])) {
      warnings.push(`[typography.${key}] Missing or empty`);
    }
  }
  for (const key of ['fontWeightHeading', 'fontWeightBody']) {
    if (!isPositiveNumber(t[key])) {
      warnings.push(`[typography.${key}] Must be a positive number`);
    }
  }
}

function validateSpacing(spacing: unknown, warnings: string[]): void {
  if (!spacing || typeof spacing !== 'object') {
    warnings.push('[spacing] Missing or not an object');
    return;
  }
  const s = spacing as Record<string, unknown>;

  for (const key of ['pagePadding', 'sectionGap', 'cardPadding', 'gridGap']) {
    if (!isNonEmptyString(s[key])) {
      warnings.push(`[spacing.${key}] Missing or empty`);
    }
  }
}

function validateCardStyle(cardStyle: unknown, warnings: string[]): void {
  if (!cardStyle || typeof cardStyle !== 'object') {
    warnings.push('[cardStyle] Missing or not an object');
    return;
  }
  const cs = cardStyle as Record<string, unknown>;

  for (const key of ['borderRadius', 'borderWidth', 'shadow', 'hoverEffect']) {
    if (typeof cs[key] !== 'string') {
      warnings.push(`[cardStyle.${key}] Missing or not a string`);
    }
  }
}

function validateChartStyle(chartStyle: unknown, warnings: string[]): void {
  if (!chartStyle || typeof chartStyle !== 'object') {
    warnings.push('[chartStyle] Missing or not an object');
    return;
  }
  const cs = chartStyle as Record<string, unknown>;

  for (const key of ['gridOpacity', 'lineThickness', 'axisThickness', 'barRadius']) {
    if (!isNonNegativeNumber(cs[key])) {
      warnings.push(`[chartStyle.${key}] Must be a non-negative number`);
    }
  }
  if (typeof cs.tooltipBlur !== 'string') {
    warnings.push('[chartStyle.tooltipBlur] Missing or not a string');
  }

  // chartAccents
  if (!cs.chartAccents || typeof cs.chartAccents !== 'object') {
    warnings.push('[chartStyle.chartAccents] Missing or not an object');
  } else {
    const accents = cs.chartAccents as Record<string, unknown>;
    for (const key of ['bar', 'pie', 'line']) {
      if (!isNonEmptyString(accents[key])) {
        warnings.push(`[chartStyle.chartAccents.${key}] Missing or empty`);
      }
    }
  }
}

function validateMotion(motion: unknown, warnings: string[]): void {
  if (!motion || typeof motion !== 'object') {
    warnings.push('[motion] Missing or not an object');
    return;
  }
  const m = motion as Record<string, unknown>;

  if (!isNonEmptyString(m.transitionSpeed)) {
    warnings.push('[motion.transitionSpeed] Missing or empty');
  }
  if (!isPositiveNumber(m.hoverScale)) {
    warnings.push('[motion.hoverScale] Must be a positive number');
  }
}

function validateMeta(meta: unknown, warnings: string[]): void {
  if (!meta || typeof meta !== 'object') {
    warnings.push('[meta] Missing or not an object');
    return;
  }
  const m = meta as Record<string, unknown>;

  if (!isNonEmptyString(m.themeName)) {
    warnings.push('[meta.themeName] Missing or empty');
  }
  if (!Array.isArray(m.mood)) {
    warnings.push('[meta.mood] Must be an array of strings');
  }
  if (m.appearance !== 'dark' && m.appearance !== 'light') {
    warnings.push('[meta.appearance] Must be "dark" or "light"');
  }
}

// ─── Main Validator ──────────────────────────────────────────────────────────

/**
 * Validate a ThemeTokens object at runtime.
 *
 * - Never throws
 * - Returns structured result with warnings
 * - Logs warnings in dev mode
 */
export function validateThemeTokens(input: unknown): ValidationResult {
  const warnings: string[] = [];

  if (!input || typeof input !== 'object') {
    return { valid: false, warnings: ['Theme input is not an object'] };
  }

  const theme = input as Record<string, unknown>;

  validateColors(theme.colors, warnings);
  validateTypography(theme.typography, warnings);
  validateSpacing(theme.spacing, warnings);
  validateCardStyle(theme.cardStyle, warnings);
  validateChartStyle(theme.chartStyle, warnings);
  validateMotion(theme.motion, warnings);
  validateMeta(theme.meta, warnings);

  const valid = warnings.length === 0;

  // Dev-mode logging
  if (import.meta.env.DEV && warnings.length > 0) {
    console.warn(
      `[ThemeValidator] ${warnings.length} warning(s) in theme tokens:\n` +
      warnings.map((w) => `  ⚠ ${w}`).join('\n')
    );
  }

  return { valid, warnings };
}

/**
 * Quick check: is the input a structurally complete ThemeTokens?
 */
export function isValidTheme(input: unknown): input is ThemeTokens {
  return validateThemeTokens(input).valid;
}

// ─── Theme Token Type System ─────────────────────────────────────────────────
// Strict, strongly-typed contract for the entire visual appearance layer.
// The renderer is fully token-driven: every visual decision flows from here.
//
// Future pipeline:
//   User Prompt → LangChain → ThemeTokens JSON → Validator → Resolver → Renderer
//
// The LLM will ONLY generate structured ThemeTokens — never raw CSS, Tailwind,
// or React code.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Color Tokens ────────────────────────────────────────────────────────────

export interface ThemeColors {
  /** Page-level background */
  background: string;
  /** Primary surface (panels, sidebars) */
  surface: string;
  /** Secondary surface (nested panels, muted areas) */
  surfaceSecondary: string;
  /** Card background */
  cardBackground: string;
  /** Standard border color */
  border: string;
  /** Divider / subtle separator */
  divider: string;

  /** Primary text */
  textPrimary: string;
  /** Secondary text (labels, descriptions) */
  textSecondary: string;
  /** Muted text (hints, disabled) */
  textMuted: string;

  /** Primary accent (CTAs, highlights) */
  accentPrimary: string;
  /** Secondary accent (complementary highlights) */
  accentSecondary: string;

  /** Semantic: success */
  success: string;
  /** Semantic: warning */
  warning: string;
  /** Semantic: danger / error */
  danger: string;

  /** Chart grid line color */
  grid: string;
  /** Tooltip background */
  tooltipBackground: string;
  /** Tooltip border */
  tooltipBorder: string;

  /** Ordered palette for chart series / pie slices */
  chartPalette: string[];
}

// ─── Typography Tokens ───────────────────────────────────────────────────────

export interface ThemeTypography {
  /** Font family for headings / display text */
  headingFont: string;
  /** Font family for body / UI text */
  bodyFont: string;

  /** Title font size (e.g. '1rem', '16px') */
  titleSize: string;
  /** Body font size */
  bodySize: string;
  /** Caption / small text size */
  captionSize: string;

  /** Font weight for headings (e.g. 700) */
  fontWeightHeading: number;
  /** Font weight for body text (e.g. 400) */
  fontWeightBody: number;
}

// ─── Spacing Tokens ──────────────────────────────────────────────────────────

export interface ThemeSpacing {
  /** Outer page padding */
  pagePadding: string;
  /** Gap between major sections */
  sectionGap: string;
  /** Inner card padding */
  cardPadding: string;
  /** Grid gap between cards */
  gridGap: string;
}

// ─── Card Style Tokens ───────────────────────────────────────────────────────

export interface ThemeCardStyle {
  /** Border radius (e.g. '1rem', '16px') */
  borderRadius: string;
  /** Border width (e.g. '1px') */
  borderWidth: string;
  /** Box shadow */
  shadow: string;
  /** Hover effect — applied as CSS transform or additional shadow */
  hoverEffect: string;
}

// ─── Chart Style Tokens ──────────────────────────────────────────────────────

export interface ThemeChartStyle {
  /** Opacity for chart grid lines (0–1) */
  gridOpacity: number;
  /** Stroke width for line charts */
  lineThickness: number;
  /** Stroke width for axis lines */
  axisThickness: number;
  /** Border radius for bar tops (px) */
  barRadius: number;
  /** Backdrop filter blur for tooltips (e.g. '8px') */
  tooltipBlur: string;
  /**
   * Per-chart-type accent overrides.
   * Provides backward compatibility with the explainability/debug system.
   * Falls back to chartPalette slices if not provided.
   */
  chartAccents: {
    bar: string;
    pie: string;
    line: string;
  };
}

// ─── Motion Tokens ───────────────────────────────────────────────────────────

export interface ThemeMotion {
  /** CSS transition duration (e.g. '300ms', '0.3s') */
  transitionSpeed: string;
  /** Scale factor on hover (e.g. 1.02) */
  hoverScale: number;
}

// ─── Meta Tokens ─────────────────────────────────────────────────────────────

export type ThemeAppearance = 'dark' | 'light';

export interface ThemeMeta {
  /** Human-readable theme name */
  themeName: string;
  /** Mood descriptors for explainability (e.g. ['dark', 'cyberpunk', 'neon']) */
  mood: string[];
  /** Light or dark appearance — drives CSS-level decisions */
  appearance: ThemeAppearance;
}

// ─── Composite Token Interface ───────────────────────────────────────────────

export interface ThemeTokens {
  colors: ThemeColors;
  typography: ThemeTypography;
  spacing: ThemeSpacing;
  cardStyle: ThemeCardStyle;
  chartStyle: ThemeChartStyle;
  motion: ThemeMotion;
  meta: ThemeMeta;
}

// ─── Utility Types ───────────────────────────────────────────────────────────

/**
 * Deep partial variant of ThemeTokens.
 * Used as the input surface for:
 *   - LLM-generated theme fragments
 *   - resolveTheme() partial overrides
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/** Shorthand for partial theme input */
export type PartialThemeTokens = DeepPartial<ThemeTokens>;

import { themeTokens } from '../tokens/themeTokens';

export const typeScale = {
  display: {
    fontFamily: themeTokens.typography.fonts.display,
    fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
    fontWeight: 800,
    lineHeight: 1.05,
    letterSpacing: themeTokens.typography.tracking.tightest,
  },
  hero: {
    fontFamily: themeTokens.typography.fonts.heading,
    fontSize: 'clamp(1.75rem, 4vw, 2.75rem)',
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: themeTokens.typography.tracking.tighter,
  },
  heading: {
    fontFamily: themeTokens.typography.fonts.heading,
    fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)',
    fontWeight: 600,
    lineHeight: 1.2,
    letterSpacing: themeTokens.typography.tracking.tight,
  },
  subheading: {
    fontFamily: themeTokens.typography.fonts.heading,
    fontSize: '1.125rem',
    fontWeight: 500,
    lineHeight: 1.25,
    letterSpacing: themeTokens.typography.tracking.tight,
  },
  body: {
    fontFamily: themeTokens.typography.fonts.body,
    fontSize: '0.875rem',
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: themeTokens.typography.tracking.normal,
  },
  metadata: {
    fontFamily: themeTokens.typography.fonts.body,
    fontSize: '0.75rem',
    fontWeight: 500,
    lineHeight: 1.4,
    letterSpacing: themeTokens.typography.tracking.wide,
  },
  chartLabel: {
    fontFamily: themeTokens.typography.fonts.mono,
    fontSize: '0.75rem',
    fontWeight: 400,
    lineHeight: 1.2,
    letterSpacing: themeTokens.typography.tracking.normal,
  },
  micro: {
    fontFamily: themeTokens.typography.fonts.body,
    fontSize: '0.625rem',
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: themeTokens.typography.tracking.widest,
    textTransform: 'uppercase' as const,
  },
};

/**
 * Returns a React style object matching a specific scale key.
 */
export function getTextStyle(scaleKey: keyof typeof typeScale) {
  const scale = typeScale[scaleKey];
  return {
    fontFamily: scale.fontFamily,
    fontSize: scale.fontSize,
    fontWeight: scale.fontWeight,
    lineHeight: scale.lineHeight,
    letterSpacing: scale.letterSpacing,
    ...('textTransform' in scale ? { textTransform: scale.textTransform } : {}),
  };
}

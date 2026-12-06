import { type CSSProperties } from 'react';
import type { ThemeTokens } from '../../theme/themeTypes';
import { themeTokens } from '../tokens/themeTokens';

/**
 * Generates custom visual inline styles for premium chart tooltips.
 */
export function getPremiumTooltipStyle(theme: ThemeTokens, accentColor: string): CSSProperties {
  const isDark = theme.meta.appearance === 'dark';
  
  return {
    backgroundColor: isDark ? 'rgba(17, 20, 27, 0.82)' : 'rgba(255, 255, 255, 0.92)',
    border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
    borderRadius: themeTokens.radius.inner,
    padding: '0.75rem 1.125rem',
    boxShadow: isDark
      ? `0 20px 40px -10px rgba(0, 0, 0, 0.7), 0 0 25px -5px ${accentColor}20, inset 0 1px 0px rgba(255, 255, 255, 0.04)`
      : `0 16px 36px -10px rgba(0, 0, 0, 0.08), inset 0 1px 0px rgba(255, 255, 255, 0.6)`,
    backdropFilter: `blur(${themeTokens.surfaces.blur.tooltip})`,
    WebkitBackdropFilter: `blur(${themeTokens.surfaces.blur.tooltip})`,
    fontFamily: themeTokens.typography.fonts.body,
    transition: 'all 200ms cubic-bezier(0.16, 1, 0.3, 1)',
  };
}

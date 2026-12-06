import type { ThemeTokens } from '../../theme/themeTypes';
import type { PlacementTier } from '../../composer/composerTypes';

/**
 * Maps a Composer placement tier to a semantic elevation/shadow.
 */
export function getCardElevation(tier: PlacementTier, theme: ThemeTokens): string {
  switch (tier) {
    case 'hero':
      return '0 10px 30px -5px rgba(0, 0, 0, 0.3), 0 4px 10px -3px rgba(0, 0, 0, 0.1)';
    case 'primary':
      return theme.cardStyle.shadow;
    case 'secondary':
      return '0 2px 8px -2px rgba(0, 0, 0, 0.1)';
    case 'supporting':
      return 'none';
  }
}

/**
 * Maps a Composer placement tier + density to internal padding.
 */
export function getCardPadding(tier: PlacementTier, densityScore: number, theme: ThemeTokens): string {
  // Base padding by tier
  let padding = '1rem';
  switch (tier) {
    case 'hero':
      padding = '2rem';
      break;
    case 'primary':
      padding = '1.5rem';
      break;
    case 'secondary':
      padding = theme.spacing.cardPadding;
      break;
    case 'supporting':
      padding = '0.75rem';
      break;
  }

  // If chart is extremely dense, we give it a tiny bit more breathing room
  // regardless of tier, unless it's already a hero where it has plenty.
  if (densityScore > 80 && tier !== 'hero') {
    // Add 0.5rem to the base string (crude but effective inline adjustment)
    // For a real production app we'd parse and calc(), but inline calc() works:
    return `calc(${padding} + 0.5rem)`;
  }

  return padding;
}

/**
 * Maps placement tier and visual weight to border glow intensity.
 */
export function getBorderGlow(tier: PlacementTier, weight: number, theme: ThemeTokens): string {
  if (tier !== 'hero') return 'none';

  // Hero gets a glow based on visual weight (max 100)
  const intensity = Math.min(1, Math.max(0.2, weight / 100));
  const glowColor = theme.colors.accentPrimary;

  // Convert hex/rgb to rgba using a simple string replacement if possible,
  // or just rely on a box-shadow spread.
  // We'll use an outline/box-shadow combo.
  return `0 0 ${20 * intensity}px ${glowColor}40`; // 40 is hex for ~25% opacity
}

/**
 * Typography scale overrides based on placement tier.
 */
export function getTypographyScale(tier: PlacementTier) {
  switch (tier) {
    case 'hero':
      return { title: 'text-2xl font-bold tracking-tight', meta: 'text-sm opacity-90' };
    case 'primary':
      return { title: 'text-lg font-semibold', meta: 'text-xs opacity-80' };
    case 'secondary':
      return { title: 'text-base font-semibold', meta: 'text-[10px] opacity-70' };
    case 'supporting':
      return { title: 'text-sm font-medium', meta: 'text-[9px] opacity-60' };
  }
}

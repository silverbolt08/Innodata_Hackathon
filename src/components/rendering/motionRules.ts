import type { Variants } from 'framer-motion';
import type { PlacementTier } from '../../composer/composerTypes';

/**
 * Generates Framer Motion variants based on placement tier and render order.
 * This establishes an orchestration-aware motion hierarchy where hero cards
 * animate first and most dramatically, followed by primary/secondary, with
 * supporting cards appearing last/quietly.
 */
export function getMotionVariants(
  tier: PlacementTier,
  renderOrder: number,
  transitionSpeed: string, // e.g. "0.3s"
): Variants {
  // Parse numeric duration from string (e.g. "0.3s" -> 0.3)
  const duration = parseFloat(transitionSpeed) || 0.3;
  
  // Base stagger delay derived from renderOrder (1-indexed)
  const staggerDelay = (renderOrder - 1) * 0.05;

  switch (tier) {
    case 'hero':
      return {
        hidden: { opacity: 0, y: 30, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: duration * 1.5,
            delay: staggerDelay,
            ease: [0.16, 1, 0.3, 1], // Custom spring-like easing
          },
        },
      };

    case 'primary':
      return {
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: duration * 1.2,
            delay: staggerDelay + 0.1, // slightly after hero starts
            ease: 'easeOut',
          },
        },
      };

    case 'secondary':
      return {
        hidden: { opacity: 0, y: 10 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: duration,
            delay: staggerDelay + 0.15,
            ease: 'easeOut',
          },
        },
      };

    case 'supporting':
      return {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            duration: duration * 0.8,
            delay: staggerDelay + 0.2,
            ease: 'linear',
          },
        },
      };
  }
}

import { themeTokens } from '../tokens/themeTokens';

const durationVal = parseFloat(themeTokens.transitions.duration.normal) / 1000;
const transitionConfig = {
  duration: durationVal,
  ease: [0.16, 1, 0.3, 1] as const,
};

export const reflowSpring = {
  type: 'spring' as const,
  stiffness: 220,
  damping: 28,
  mass: 1,
};

export const fadeReveal = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
  transition: transitionConfig,
};

export const hoverLift = {
  whileHover: {
    y: -6,
    transition: {
      duration: 0.3,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export const staggerReveal = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

export const dashboardReflow = {
  layout: true,
  transition: reflowSpring,
};

export const glowPulse = {
  animate: {
    opacity: [0.3, 0.6, 0.3],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

export const ambientBreath = {
  animate: {
    scale: [1, 1.06, 0.96, 1],
    rotate: [0, 90, 180, 270, 360],
    opacity: [0.18, 0.28, 0.18],
    transition: {
      duration: 40,
      repeat: Infinity,
      ease: 'linear' as const,
    },
  },
};

export const sectionEntrance = {
  initial: { opacity: 0, scale: 0.97, y: 24 },
  animate: { opacity: 1, scale: 1, y: 0 },
  transition: {
    duration: 0.5,
    ease: [0.16, 1, 0.3, 1] as const,
  },
};

// Sequenced entry animations for layout tiers
export const heroCardVariants = {
  initial: { opacity: 0, scale: 0.96, y: 32 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 160,
      damping: 22,
      mass: 0.9,
    },
  },
};

export const primaryCardVariants = {
  initial: { opacity: 0, scale: 0.97, y: 24 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 180,
      damping: 24,
    },
  },
};

export const secondaryCardVariants = {
  initial: { opacity: 0, scale: 0.98, y: 16 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 200,
      damping: 26,
    },
  },
};

export const supportingCardVariants = {
  initial: { opacity: 0, scale: 0.98, y: 12 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 220,
      damping: 28,
    },
  },
};

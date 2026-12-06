import type { SpanPreference } from '../../composer/composerTypes';

/**
 * Maps the Composer's preferred span to Tailwind CSS Grid column classes.
 * We use a 12-column grid.
 * 
 * full   -> 12 columns
 * half   -> 6 columns
 * third  -> 4 columns
 * 
 * On smaller screens, we stack them gracefully.
 */
export function getGridSpanClass(span: SpanPreference): string {
  switch (span) {
    case 'full':
      return 'col-span-12';
    case 'half':
      // Stack on mobile, side-by-side on md+
      return 'col-span-12 md:col-span-6';
    case 'third':
      // Stack on mobile, half on tablet, third on desktop
      return 'col-span-12 md:col-span-6 lg:col-span-4';
  }
}

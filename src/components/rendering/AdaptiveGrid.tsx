import React from 'react';
import { useTheme } from '../../theme/ThemeProvider';

interface AdaptiveGridProps {
  children: React.ReactNode;
}

/**
 * A responsive 12-column grid container.
 * It uses the theme's grid gap for spacing.
 * Child items (AdaptiveCardShells) will define their own col-span based on preferredSpan.
 */
export default function AdaptiveGrid({ children }: AdaptiveGridProps) {
  const { theme } = useTheme();

  return (
    <div 
      className="grid grid-cols-1 md:grid-cols-12" 
      style={{ gap: theme.spacing.gridGap }}
    >
      {children}
    </div>
  );
}

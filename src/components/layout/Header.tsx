/**
 * App-level top navigation bar.
 */
import { useTheme } from '../../theme/ThemeProvider';

export default function Header() {
  const { theme } = useTheme();

  return (
    <header
      className="sticky top-0 z-40 backdrop-blur-xl"
      style={{
        backgroundColor: theme.colors.surface,
        borderBottom: `${theme.cardStyle.borderWidth} solid ${theme.colors.border}`,
      }}
    >
      <div
        className="mx-auto flex max-w-screen-2xl items-center justify-between"
        style={{ padding: `1rem ${theme.spacing.pagePadding}` }}
      >
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 items-center justify-center"
            style={{
              borderRadius: `calc(${theme.cardStyle.borderRadius} / 2)`,
              background: `linear-gradient(135deg, ${theme.colors.accentPrimary} 0%, ${theme.colors.accentSecondary} 100%)`,
            }}
          >
            <span
              className="text-sm font-black leading-none"
              style={{ color: theme.colors.background }}
            >
              A
            </span>
          </div>
          <div>
            <h1
              className="text-sm leading-none"
              style={{
                fontFamily: theme.typography.headingFont,
                fontWeight: theme.typography.fontWeightHeading,
                color: theme.colors.textPrimary,
              }}
            >
              Adaptive Dashboard
            </h1>
            <p
              className="mt-0.5 font-medium uppercase"
              style={{
                color: theme.colors.textMuted,
                fontSize: '10px',
                letterSpacing: '0.15em',
                fontFamily: theme.typography.bodyFont,
              }}
            >
              Phase 1 · Rule-Based Engine
            </p>
          </div>
        </div>

        {/* Right meta */}
        <div
          className="flex items-center gap-4 text-xs"
          style={{ color: theme.colors.textMuted, fontFamily: theme.typography.bodyFont }}
        >
          <span className="hidden sm:block">
            Recharts · React · TypeScript · Tailwind
          </span>
          <span
            className="rounded-full px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase"
            style={{
              border: `${theme.cardStyle.borderWidth} solid ${theme.colors.accentPrimary}33`,
              backgroundColor: `${theme.colors.accentPrimary}0D`,
              color: theme.colors.accentPrimary,
            }}
          >
            v1.0
          </span>
        </div>
      </div>
    </header>
  );
}

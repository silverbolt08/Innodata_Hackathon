import { Navigate, useNavigate } from 'react-router-dom';
import AdaptiveDashboardRenderer from '../components/rendering/AdaptiveDashboardRenderer';
import { useOrchestration } from '../state/OrchestrationContext';
import { useTheme } from '../theme/ThemeProvider';
import { AmbientSurface } from '../design-system/surfaces/Surfaces';
import { getTextStyle } from '../design-system/typography/typeScale';
import { themeTokens } from '../design-system/tokens/themeTokens';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { plan, charts, intent, themePrompt } = useOrchestration();

  if (!plan || !charts || charts.length === 0) {
    return <Navigate to="/" replace />;
  }

  const titleStyle = getTextStyle('subheading');
  const metaStyle = getTextStyle('micro');

  return (
    <AmbientSurface>
      {/* Premium Translucent Navigation Header */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md"
        style={{
          backgroundColor: theme.meta.appearance === 'dark' 
            ? 'rgba(15, 23, 42, 0.45)' 
            : 'rgba(255, 255, 255, 0.45)',
          borderBottom: `1px solid ${theme.colors.border}`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 px-[clamp(2rem,5vw,6rem)] py-5">
          <div className="flex items-center gap-3">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg shadow-sm"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.accentPrimary}, ${theme.colors.accentSecondary})`,
                color: theme.colors.background,
                fontFamily: themeTokens.typography.fonts.display,
                fontWeight: 700,
              }}
            >
              P
            </div>
            <div>
              <p
                style={{
                  ...metaStyle,
                  color: theme.colors.textMuted,
                  letterSpacing: themeTokens.typography.tracking.widest,
                }}
              >
                Picasso
              </p>
              <p
                className="mt-0.5"
                style={{
                  ...titleStyle,
                  color: theme.colors.textPrimary,
                  fontWeight: 600,
                }}
              >
                Adaptive Dashboard
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className="rounded-full px-3 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: `${theme.colors.accentPrimary}12`,
                color: theme.colors.accentPrimary,
                fontFamily: themeTokens.typography.fonts.body,
              }}
            >
              Intent: {intent || 'General Focus'}
            </span>
            <span
              className="rounded-full px-3 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: `${theme.colors.accentSecondary}12`,
                color: theme.colors.accentSecondary,
                fontFamily: themeTokens.typography.fonts.body,
              }}
            >
              Aesthetic: {themePrompt || 'Default'}
            </span>
            <button
              onClick={() => navigate('/')}
              className="rounded-full px-4 py-1.5 text-[11px] font-semibold transition-all hover:opacity-85"
              style={{
                backgroundColor: theme.colors.surface,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.textSecondary,
                fontFamily: themeTokens.typography.fonts.body,
                cursor: 'pointer',
              }}
            >
              New Orchestration
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="px-[clamp(2rem,5vw,6rem)] py-12">
        <AdaptiveDashboardRenderer plan={plan} charts={charts} />
      </main>
    </AmbientSurface>
  );
}

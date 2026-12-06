import React, { type ReactNode, useState } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { useTheme } from '../../theme/ThemeProvider';
import { themeTokens } from '../tokens/themeTokens';
import { ambientBreath } from '../motion/presets';

interface SurfaceProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  isHoverable?: boolean;
}

export const HeroSurface = React.forwardRef<HTMLDivElement, SurfaceProps>(
  ({ children, className = '', glowColor, isHoverable = true, style, ...props }, ref) => {
    const { theme } = useTheme();
    const accent = glowColor || theme.colors.accentPrimary;
    const isLight = theme.meta.appearance === 'light';

    // Interactive 3D Perspective Tilt & Spotlight States
    const [coords, setCoords] = useState({ x: 0, y: 0 });
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setCoords({ x, y });

      // Constraint-based 3D tilt (max 1.8 degrees for subtle luxury feel, reduced in light mode)
      const maxTilt = isLight ? 0.8 : 1.8;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const tiltX = ((y - centerY) / centerY) * -maxTilt;
      const tiltY = ((x - centerX) / centerX) * maxTilt;
      setTilt({ x: tiltX, y: tiltY });
    };

    const handleMouseLeave = () => {
      setIsHovered(false);
      setTilt({ x: 0, y: 0 });
    };

    // Responsive theme-aware configurations
    const cardBorder = isLight 
      ? `1px solid ${theme.colors.border}` 
      : `${themeTokens.depth.hero.borderWidth} solid ${theme.colors.accentPrimary}`;

    const cardShadow = isLight
      ? (isHovered 
          ? (theme.cardStyle.hoverEffect || '0 4px 16px rgba(15, 23, 42, 0.03), 0 20px 40px -12px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)')
          : (theme.cardStyle.shadow || '0 2px 10px rgba(15, 23, 42, 0.02), 0 12px 30px -10px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.9)'))
      : (isHovered
          ? `0 30px 60px -15px rgba(0, 0, 0, 0.8), 0 0 30px -5px ${accent}25`
          : themeTokens.depth.hero.shadow);

    const transformStyle = isHovered && isHoverable
      ? (isLight 
          ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-3px)`
          : `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-6px)`)
      : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';

    return (
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          backgroundColor: theme.colors.cardBackground || theme.colors.surface,
          borderRadius: theme.cardStyle.borderRadius || themeTokens.radius.card,
          border: cardBorder,
          boxShadow: cardShadow,
          padding: themeTokens.spacing.cardPadding.hero,
          position: 'relative',
          overflow: 'hidden',
          transform: transformStyle,
          transition: 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 300ms cubic-bezier(0.16, 1, 0.3, 1)',
          backdropFilter: `blur(${themeTokens.depth.hero.blur})`,
          ...style,
        }}
        className={`relative ${className}`}
        {...props}
      >
        {/* Glow flare (softened heavily in light mode) */}
        <div
          className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full blur-3xl"
          style={{
            background: `radial-gradient(circle, ${accent} 0%, transparent 70%)`,
            opacity: isLight ? 0.04 : 0.20,
          }}
        />

        {/* Spotlight hover overlay (softened in light mode) */}
        {isHovered && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background: isLight
                ? `radial-gradient(400px circle at ${coords.x}px ${coords.y}px, ${accent}06, transparent 80%)`
                : `radial-gradient(400px circle at ${coords.x}px ${coords.y}px, ${accent}15, transparent 80%)`,
            }}
          />
        )}

        {/* Inner glass highlight */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            borderRadius: theme.cardStyle.borderRadius || themeTokens.radius.card,
            boxShadow: isLight
              ? 'inset 0 1px 0px rgba(255, 255, 255, 0.9)'
              : 'inset 0 1px 1px rgba(255, 255, 255, 0.05)',
          }}
        />

        {children}
      </motion.div>
    );
  }
);

HeroSurface.displayName = 'HeroSurface';

export const PrimarySurface = React.forwardRef<HTMLDivElement, SurfaceProps>(
  ({ children, className = '', glowColor, isHoverable = true, style, ...props }, ref) => {
    const { theme } = useTheme();
    const accent = glowColor || theme.colors.accentPrimary;
    const isLight = theme.meta.appearance === 'light';

    const [coords, setCoords] = useState({ x: 0, y: 0 });
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setCoords({ x, y });

      const maxTilt = isLight ? 0.6 : 1.5;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const tiltX = ((y - centerY) / centerY) * -maxTilt;
      const tiltY = ((x - centerX) / centerX) * maxTilt;
      setTilt({ x: tiltX, y: tiltY });
    };

    const handleMouseLeave = () => {
      setIsHovered(false);
      setTilt({ x: 0, y: 0 });
    };

    const cardShadow = isLight
      ? (isHovered
          ? (theme.cardStyle.hoverEffect || '0 4px 12px -2px rgba(15, 23, 42, 0.03), 0 10px 24px -4px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)')
          : (theme.cardStyle.shadow || '0 1px 6px -1px rgba(15, 23, 42, 0.02), 0 4px 16px -2px rgba(15, 23, 42, 0.03), inset 0 1px 0 rgba(255, 255, 255, 0.8)'))
      : (isHovered
          ? `0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 20px -5px ${accent}15`
          : themeTokens.depth.primary.shadow);

    const transformStyle = isHovered && isHoverable
      ? (isLight
          ? `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-2px)`
          : `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-4px)`)
      : 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)';

    return (
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          backgroundColor: theme.colors.cardBackground || theme.colors.surface,
          borderRadius: theme.cardStyle.borderRadius || themeTokens.radius.card,
          border: `1px solid ${theme.colors.border}`,
          boxShadow: cardShadow,
          padding: themeTokens.spacing.cardPadding.primary,
          position: 'relative',
          overflow: 'hidden',
          transform: transformStyle,
          transition: 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 300ms cubic-bezier(0.16, 1, 0.3, 1)',
          backdropFilter: `blur(${themeTokens.depth.primary.blur})`,
          ...style,
        }}
        className={`relative ${className}`}
        {...props}
      >
        {/* Spotlight hover overlay */}
        {isHovered && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background: isLight
                ? `radial-gradient(350px circle at ${coords.x}px ${coords.y}px, ${accent}04, transparent 80%)`
                : `radial-gradient(350px circle at ${coords.x}px ${coords.y}px, ${accent}12, transparent 80%)`,
            }}
          />
        )}

        {/* Inner glass highlight */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            borderRadius: theme.cardStyle.borderRadius || themeTokens.radius.card,
            boxShadow: isLight
              ? 'inset 0 1px 0px rgba(255, 255, 255, 0.8)'
              : 'inset 0 1px 1px rgba(255, 255, 255, 0.02)',
          }}
        />

        {children}
      </motion.div>
    );
  }
);

PrimarySurface.displayName = 'PrimarySurface';

export const SecondarySurface = React.forwardRef<HTMLDivElement, SurfaceProps>(
  ({ children, className = '', glowColor, isHoverable = true, style, ...props }, ref) => {
    const { theme } = useTheme();
    const accent = glowColor || theme.colors.accentPrimary;
    const isLight = theme.meta.appearance === 'light';

    const [coords, setCoords] = useState({ x: 0, y: 0 });
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setCoords({ x, y });

      const maxTilt = isLight ? 0.4 : 1.2;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const tiltX = ((y - centerY) / centerY) * -maxTilt;
      const tiltY = ((x - centerX) / centerX) * maxTilt;
      setTilt({ x: tiltX, y: tiltY });
    };

    const handleMouseLeave = () => {
      setIsHovered(false);
      setTilt({ x: 0, y: 0 });
    };

    const cardShadow = isLight
      ? (isHovered
          ? (theme.cardStyle.hoverEffect || '0 2px 8px -1px rgba(15, 23, 42, 0.02), 0 6px 16px -3px rgba(15, 23, 42, 0.04)')
          : (theme.cardStyle.shadow || '0 1px 3px rgba(15, 23, 42, 0.01), 0 2px 8px -2px rgba(15, 23, 42, 0.02)'))
      : (isHovered
          ? `0 20px 40px -10px rgba(0, 0, 0, 0.6), 0 0 15px -5px ${accent}10`
          : themeTokens.depth.secondary.shadow);

    const transformStyle = isHovered && isHoverable
      ? (isLight
          ? `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-1px)`
          : `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-2px)`)
      : 'perspective(600px) rotateX(0deg) rotateY(0deg) translateY(0px)';

    return (
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          backgroundColor: theme.colors.cardBackground || theme.colors.surface,
          borderRadius: theme.cardStyle.borderRadius || themeTokens.radius.card,
          border: `1px solid ${theme.colors.border}`,
          boxShadow: cardShadow,
          padding: themeTokens.spacing.cardPadding.secondary,
          position: 'relative',
          overflow: 'hidden',
          transform: transformStyle,
          transition: 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 300ms cubic-bezier(0.16, 1, 0.3, 1)',
          backdropFilter: `blur(${themeTokens.depth.secondary.blur})`,
          ...style,
        }}
        className={`relative ${className}`}
        {...props}
      >
        {/* Spotlight hover overlay */}
        {isHovered && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background: isLight
                ? `radial-gradient(300px circle at ${coords.x}px ${coords.y}px, ${accent}03, transparent 80%)`
                : `radial-gradient(300px circle at ${coords.x}px ${coords.y}px, ${accent}08, transparent 80%)`,
            }}
          />
        )}

        {children}
      </motion.div>
    );
  }
);

SecondarySurface.displayName = 'SecondarySurface';

export const AmbientSurface = React.forwardRef<HTMLDivElement, SurfaceProps>(
  ({ children, className = '', style, ...props }, ref) => {
    const { theme } = useTheme();
    const isLight = theme.meta.appearance === 'light';

    // Restrained motion for light mode ambient wash
    const sphere1Variants = (isLight ? {
      animate: {
        scale: [1, 1.03, 0.97, 1],
        opacity: [0.04, 0.07, 0.04],
        transition: {
          duration: 35,
          repeat: Infinity,
          ease: 'easeInOut',
        }
      }
    } : ambientBreath) as any;

    const sphere2Variants = (isLight ? {
      animate: {
        scale: [1, 0.98, 1.02, 1],
        opacity: [0.03, 0.05, 0.03],
        transition: {
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
        }
      }
    } : {
      animate: {
        scale: [1, 0.95, 1.05, 1],
        opacity: [0.05, 0.1, 0.05],
        transition: {
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }
      }
    }) as any;

    return (
      <motion.div
        ref={ref}
        style={{
          backgroundColor: theme.colors.background,
          position: 'relative',
          width: '100%',
          minHeight: '100vh',
          overflow: 'hidden',
          ...style,
        }}
        className={`relative ${className}`}
        {...props}
      >
        {/* Living gradient spheres */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* Morphing ambient glow */}
          <motion.div
            variants={sphere1Variants}
            animate="animate"
            className="absolute -top-40 left-1/4 h-[600px] w-[800px] rounded-full blur-[120px]"
            style={{
              background: isLight 
                ? `radial-gradient(circle, ${theme.colors.accentPrimary}06 0%, ${theme.colors.accentSecondary}03 60%, transparent 80%)`
                : `radial-gradient(circle, ${theme.colors.accentPrimary}25 0%, ${theme.colors.accentSecondary}10 50%, transparent 70%)`,
              transformOrigin: 'center center',
            }}
          />
          <motion.div
            variants={sphere2Variants}
            animate="animate"
            className="absolute -bottom-60 right-1/4 h-[500px] w-[700px] rounded-full blur-[100px]"
            style={{
              background: isLight
                ? `radial-gradient(circle, ${theme.colors.accentSecondary}05 0%, ${theme.colors.accentPrimary}02 60%, transparent 80%)`
                : `radial-gradient(circle, ${theme.colors.accentSecondary}20 0%, ${theme.colors.accentPrimary}05 50%, transparent 70%)`,
            }}
          />

          {/* Dot Grid Layer (softened in light mode) */}
          <div
            className="absolute inset-0"
            style={{
              opacity: isLight ? 0.015 : 0.03,
              backgroundImage: `radial-gradient(${isLight ? theme.colors.border : theme.colors.textPrimary} 1.5px, transparent 1.5px)`,
              backgroundSize: '24px 24px',
            }}
          />
        </div>
        
        <div className="relative z-10">{children}</div>
      </motion.div>
    );
  }
);

AmbientSurface.displayName = 'AmbientSurface';
export type { SurfaceProps };
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { BRAND } from '../../remotion/src/theme';

/**
 * Subtle studio documentary film grain + optical vignette + editorial colour grade.
 */
export const StudioPolishLayer: React.FC<{ intensity?: 'subtle' | 'dramatic' }> = ({
  intensity = 'subtle',
}) => {
  const frame = useCurrentFrame();
  // Lightweight deterministic grain jitter using CSS background-position
  const gx = (frame * 37) % 120;
  const gy = (frame * 53) % 120;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Editorial Navy/Slate Shadow Grade */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            intensity === 'dramatic'
              ? 'linear-gradient(180deg, rgba(10,18,32,0.52) 0%, rgba(16,27,45,0.22) 45%, rgba(9,15,26,0.78) 100%)'
              : 'linear-gradient(180deg, rgba(16,27,45,0.38) 0%, rgba(16,27,45,0.14) 50%, rgba(10,17,30,0.68) 100%)',
        }}
      />

      {/* Optical Lens Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 48%, transparent 46%, rgba(6, 11, 20, 0.72) 100%)',
        }}
      />

      {/* Subtle Paper/Film Micro-Texture */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.045,
          backgroundImage:
            'radial-gradient(rgba(244,240,231,0.9) 1px, transparent 0), radial-gradient(rgba(84,184,197,0.7) 1px, transparent 0)',
          backgroundSize: '24px 24px',
          backgroundPosition: `${gx}px ${gy}px, ${gx + 12}px ${gy + 12}px`,
        }}
      />

      {/* Subtle Editorial Frame Hairline */}
      <div
        style={{
          position: 'absolute',
          inset: 22,
          border: '1px solid rgba(244, 240, 231, 0.08)',
          borderRadius: 2,
        }}
      />
    </AbsoluteFill>
  );
};

export const StudioWatermarkAndTimecode: React.FC<{
  exhibitCode?: string;
  chapterTitle?: string;
}> = ({ exhibitCode = 'NORJAK-1971', chapterTitle }) => (
  <>
    <div
      style={{
        position: 'absolute',
        top: 38,
        left: 54,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        zIndex: 20,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(16, 27, 45, 0.86)',
          border: `1px solid ${BRAND.colors.border}`,
          borderRadius: 4,
          padding: '6px 12px',
          fontFamily: BRAND.fonts.mono,
          fontSize: 13,
          fontWeight: 600,
          letterSpacing: '0.12em',
          color: BRAND.colors.orange,
        }}
      >
        {chapterTitle ?? exhibitCode}
      </div>
    </div>

    <div
      style={{
        position: 'absolute',
        top: 38,
        right: 54,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        zIndex: 20,
      }}
    >
      <div
        style={{
          width: 9,
          height: 9,
          borderRadius: '50%',
          backgroundColor: BRAND.colors.orange,
        }}
      />
      <span
        style={{
          fontFamily: BRAND.fonts.mono,
          fontSize: 14,
          letterSpacing: '0.14em',
          color: BRAND.colors.cream,
          opacity: 0.85,
        }}
      >
        THE WORLD DECODED
      </span>
    </div>
  </>
);

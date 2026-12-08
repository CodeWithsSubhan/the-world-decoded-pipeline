import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BRAND } from '../../remotion/src/theme';

export type CinemaThumbnailProps = {
  backgroundPublicPath: string; // e.g. "thumbnails/ep001_bg_1.png"
  topWord: string;              // e.g. "HE"
  bottomWord: string;           // e.g. "VANISHED"
  accentSlash?: boolean;
  scrimStrength?: number;       // 0.2..0.85
};

/**
 * Studio Cinema Thumbnail Compositor (1280x720):
 * Combines an AI-generated text-free cinematic key-art background with
 * razor-sharp, mobile-readable stacked display typography in Paper Cream (#F4F0E7)
 * and Signal Orange (#F26B38) plus a tapered brush-slash underline.
 */
export const CinemaThumbnail: React.FC<CinemaThumbnailProps> = ({
  backgroundPublicPath,
  topWord,
  bottomWord,
  accentSlash = true,
  scrimStrength = 0.52,
}) => {
  const bottomFontSize =
    bottomWord.length <= 7 ? 156 : bottomWord.length <= 9 ? 136 : 114;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#070E1A',
        overflow: 'hidden',
        fontFamily: BRAND.fonts.display,
      }}
    >
      {/* Full-bleed AI-Generated Cinematic Key Art */}
      <Img
        src={staticFile(backgroundPublicPath)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'contrast(1.08) saturate(1.06)',
        }}
      />

      {/* Smooth Left-Side Contrast Gradient for Instant Mobile Text Pop */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(92deg, rgba(7,14,26,${scrimStrength}) 0%, rgba(7,14,26,${(
            scrimStrength * 0.65
          ).toFixed(2)}) 38%, rgba(7,14,26,0) 68%)`,
        }}
      />

      {/* Subtle Cinema Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 60% 48%, transparent 45%, rgba(4, 9, 18, 0.55) 100%)',
        }}
      />

      {/* Massive Stacked Editorial Documentary Title (Zero Clutter) */}
      <div
        style={{
          position: 'absolute',
          left: 58,
          top: '50%',
          transform: 'translateY(-48%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          zIndex: 10,
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.display,
            fontWeight: 800,
            fontSize: 138,
            lineHeight: 0.88,
            letterSpacing: '-0.03em',
            color: BRAND.colors.cream,
            textTransform: 'uppercase',
            marginLeft: 8,
            textShadow: '0 8px 28px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.9)',
          }}
        >
          {topWord}
        </div>

        <div
          style={{
            fontFamily: BRAND.fonts.display,
            fontWeight: 800,
            fontSize: bottomFontSize,
            lineHeight: 0.9,
            letterSpacing: '-0.035em',
            color: BRAND.colors.orange,
            textTransform: 'uppercase',
            textShadow: '0 10px 32px rgba(0,0,0,0.9), 0 3px 8px rgba(0,0,0,0.95)',
          }}
        >
          {bottomWord}
        </div>

        {/* Tapered Painted Signal Orange Brush Slash Underline */}
        {accentSlash && (
          <svg
            viewBox="0 0 640 24"
            style={{
              width: Math.min(620, Math.max(360, bottomWord.length * 74)),
              height: 22,
              marginTop: 10,
              filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.85))',
            }}
          >
            <path
              d="M 8 16 Q 210 6, 460 9 Q 575 11, 632 14 Q 480 18, 220 18 Q 85 19, 8 16 Z"
              fill={BRAND.colors.orange}
            />
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
};

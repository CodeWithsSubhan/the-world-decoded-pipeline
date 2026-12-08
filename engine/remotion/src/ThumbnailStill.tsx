import React from 'react';
import { AbsoluteFill, Img } from 'remotion';
import { BRAND } from './theme';
import type { ThumbnailProps } from './types';

export const ThumbnailStill: React.FC<ThumbnailProps> = ({
  headline,
  kicker = 'THE WORLD DECODED',
  accentLabel,
  visualMotif,
  backgroundImageSrc,
  statCallout,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND.colors.navy,
        color: BRAND.colors.cream,
        fontFamily: BRAND.fonts.display,
        overflow: 'hidden',
      }}
    >
      {/* Subtle Cartographic Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(84,184,197,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(84,184,197,0.1) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Optional Background Illustration on Right Half */}
      {backgroundImageSrc && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '56%',
            height: '100%',
            opacity: 0.45,
          }}
        >
          <Img
            src={backgroundImageSrc}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      )}

      {/* Editorial Vector Motif */}
      <svg
        viewBox="0 0 1280 720"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        {visualMotif === 'map_focus' && (
          <g transform="translate(730, 80)">
            <circle cx={240} cy={280} r={220} fill="none" stroke={BRAND.colors.teal} strokeWidth={3} strokeDasharray="10 10" opacity={0.5} />
            <circle cx={240} cy={280} r={130} fill="none" stroke={BRAND.colors.orange} strokeWidth={4} opacity={0.9} />
            <line x1={20} y1={280} x2={460} y2={280} stroke={BRAND.colors.teal} strokeWidth={2} opacity={0.45} />
            <line x1={240} y1={60} x2={240} y2={500} stroke={BRAND.colors.teal} strokeWidth={2} opacity={0.45} />
            <circle cx={240} cy={280} r={16} fill={BRAND.colors.orange} stroke={BRAND.colors.cream} strokeWidth={4} />
          </g>
        )}

        {visualMotif === 'data_spike' && (
          <g transform="translate(680, 140)">
            <rect x={40} y={290} width={72} height={150} rx={6} fill={BRAND.colors.slate} stroke={BRAND.colors.teal} strokeWidth={2} />
            <rect x={140} y={240} width={72} height={200} rx={6} fill={BRAND.colors.slate} stroke={BRAND.colors.teal} strokeWidth={2} />
            <rect x={240} y={180} width={72} height={260} rx={6} fill={BRAND.colors.teal} />
            <rect x={340} y={40} width={72} height={400} rx={6} fill={BRAND.colors.orange} />
          </g>
        )}

        {visualMotif === 'dossier_split' && (
          <g transform="translate(740, 90)">
            <rect x={20} y={20} width={440} height={540} rx={12} fill={BRAND.colors.cream} />
            <rect x={54} y={64} width={220} height={22} rx={4} fill={BRAND.colors.navy} />
            <rect x={54} y={110} width={360} height={14} rx={4} fill={BRAND.colors.slate} opacity={0.4} />
            <rect x={54} y={142} width={320} height={14} rx={4} fill={BRAND.colors.slate} opacity={0.4} />
            <rect x={54} y={200} width={372} height={220} rx={8} fill={BRAND.colors.navy} />
            <circle cx={240} cy={310} r={62} fill="none" stroke={BRAND.colors.orange} strokeWidth={6} />
          </g>
        )}
      </svg>

      {/* Left-Side High-Contrast Readability Gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(95deg, rgba(16,27,45,0.98) 0%, rgba(16,27,45,0.92) 52%, rgba(16,27,45,0.25) 100%)',
        }}
      />

      {/* Foreground Copy */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          width: '62%',
          padding: '64px 72px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              backgroundColor: BRAND.colors.orange,
            }}
          />
          <span
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: '0.14em',
              color: BRAND.colors.teal,
              textTransform: 'uppercase',
            }}
          >
            {kicker}
          </span>
        </div>

        <div
          style={{
            fontFamily: BRAND.fonts.display,
            fontWeight: 800,
            fontSize: 92,
            lineHeight: 1.0,
            letterSpacing: '-0.025em',
            color: BRAND.colors.cream,
            textTransform: 'uppercase',
          }}
        >
          {headline}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {accentLabel && (
            <div
              style={{
                backgroundColor: BRAND.colors.orange,
                color: BRAND.colors.navy,
                fontFamily: BRAND.fonts.mono,
                fontWeight: 700,
                fontSize: 22,
                padding: '10px 20px',
                borderRadius: 6,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              {accentLabel}
            </div>
          )}
          {statCallout && (
            <div
              style={{
                fontFamily: BRAND.fonts.mono,
                fontSize: 26,
                fontWeight: 600,
                color: BRAND.colors.cream,
              }}
            >
              {statCallout}
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

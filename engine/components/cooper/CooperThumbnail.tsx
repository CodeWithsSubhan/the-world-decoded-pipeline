import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BRAND } from '../../remotion/src/theme';

export type CooperThumbnailProps = {
  variant: 'concept_1' | 'concept_2' | 'concept_3';
  headline: string;
  sublabel?: string;
};

/**
 * Studio Hybrid Thumbnail:
 * Combines real archival atmosphere photography (Boeing 727 / Columbia River dark clouds)
 * with high-contrast editorial 2D vector storytelling (rear ventral airstair, suited silhouette,
 * small descending parachute, and bold mobile-readable "HE VANISHED" typography).
 */
export const CooperThumbnail: React.FC<CooperThumbnailProps> = ({
  variant,
  headline,
  sublabel = '1971 // BOEING 727',
}) => {
  const isSplit = variant === 'concept_2';
  const isDramatic = variant === 'concept_3';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#09111E',
        overflow: 'hidden',
        fontFamily: BRAND.fonts.display,
      }}
    >
      {/* Real Atmospheric Photography Layer (graded into Midnight Navy storm) */}
      <Img
        src={staticFile(isSplit ? 'archival/columbia_river.jpg' : 'archival/airport_tarmac_night.jpg')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.32,
          filter: 'contrast(1.25) saturate(0.45) brightness(0.65)',
          transform: 'scale(1.06)',
        }}
      />

      <svg viewBox="0 0 1280 720" style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="thumbGlow" cx="76%" cy="38%" r="55%">
            <stop offset="0%" stopColor={isDramatic ? '#F26B38' : '#54B8C5'} stopOpacity={isDramatic ? '0.38' : '0.3'} />
            <stop offset="100%" stopColor="#09111E" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="leftScrim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#08101C" stopOpacity="0.96" />
            <stop offset="50%" stopColor="#08101C" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#08101C" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        <rect width={1280} height={720} fill="url(#thumbGlow)" />
        <rect width={1280} height={720} fill="url(#leftScrim)" />

        {/* Distant Forest Ridge */}
        <path
          d="M 0 720 L 0 618 L 180 578 L 390 620 L 620 558 L 870 608 L 1090 548 L 1280 588 L 1280 720 Z"
          fill="#060B14"
        />

        {/* 1970s Boeing 727 Rear Fuselage & Lowered Ventral Airstair */}
        <g transform={isSplit ? 'translate(595, 92) scale(0.98)' : 'translate(575, 78) scale(1.02)'}>
          <path d="M 165 110 L 95 -20 L 175 -20 L 280 110 Z" fill="#1C2D47" stroke="#F4F0E7" strokeWidth={2.5} />
          <rect x={75} y={-26} width={135} height={16} rx={5} fill="#F4F0E7" />
          <path d="M 150 110 L 760 110 L 760 218 L 285 218 L 150 165 Z" fill="#24344D" stroke="#F4F0E7" strokeWidth={2.5} />
          <line x1={180} y1={164} x2={760} y2={164} stroke="#F26B38" strokeWidth={8} />
          <rect x={230} y={142} width={130} height={38} rx={16} fill="#101B2D" stroke="#54B8C5" strokeWidth={2.5} />
          <polygon points="285,216 115,355 245,390 345,216" fill="#F26B38" opacity={0.22} />

          {/* Downward Rear Ventral Airstair */}
          <g transform="translate(290, 214) rotate(-32)">
            <rect x={-185} y={0} width={185} height={16} rx={3} fill="#F26B38" />
            {[25, 55, 85, 115, 145, 170].map((sx) => (
              <line key={sx} x1={-sx} y1={0} x2={-sx} y2={16} stroke="#101B2D" strokeWidth={3} />
            ))}
          </g>

          {/* Suited Man Silhouette at Rear Stairs */}
          <g transform="translate(178, 305)">
            <path d="M -20 0 C -20 -22, 20 -22, 20 0 L 26 92 L -26 92 Z" fill="#060B14" stroke="#F4F0E7" strokeWidth={2.5} />
            <rect x={20} y={48} width={32} height={22} rx={3} fill="#060B14" stroke="#F26B38" strokeWidth={2.5} />
            <circle cx={0} cy={-32} r={17} fill="#060B14" stroke="#F4F0E7" strokeWidth={2.5} />
          </g>
        </g>

        {/* Small Parachute Disappearing into the Dark Night */}
        <g transform={isDramatic ? 'translate(1085, 442) scale(0.96)' : 'translate(1095, 465) scale(0.84)'}>
          <path d="M -52 0 Q 0 -64 52 0 Z" fill="#F4F0E7" stroke="#F26B38" strokeWidth={3} />
          <line x1={-46} y1={0} x2={-5} y2={68} stroke="#9FB0C7" strokeWidth={2} />
          <line x1={0} y1={-4} x2={0} y2={68} stroke="#9FB0C7" strokeWidth={2} />
          <line x1={46} y1={0} x2={5} y2={68} stroke="#9FB0C7" strokeWidth={2} />
          <circle cx={0} cy={74} r={6} fill="#060B14" stroke="#F4F0E7" strokeWidth={2} />
          <rect x={-6} y={80} width={12} height={22} rx={2} fill="#060B14" stroke="#F26B38" strokeWidth={1.5} />
        </g>
      </svg>

      {/* Bold Mobile-Readable Typography */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '52%',
          height: '100%',
          padding: '60px 68px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: BRAND.colors.orange }} />
          <span
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: '0.14em',
              color: BRAND.colors.teal,
            }}
          >
            THE WORLD DECODED
          </span>
        </div>

        <div
          style={{
            fontFamily: BRAND.fonts.display,
            fontWeight: 800,
            fontSize: 112,
            lineHeight: 0.94,
            letterSpacing: '-0.03em',
            textTransform: 'uppercase',
            textShadow: '0 6px 28px rgba(0,0,0,0.75)',
          }}
        >
          {headline.split(' ').map((word, idx) => (
            <div key={idx} style={{ color: idx === 1 ? BRAND.colors.orange : BRAND.colors.cream }}>
              {word}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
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
            }}
          >
            {sublabel}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

import React from 'react';
import { Img, interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../remotion/src/theme';
import { useEditorialSpring } from '../animations';
import type { ParallaxPayload } from '../remotion/src/types';

interface ParallaxSceneProps {
  data: ParallaxPayload;
}

export const ParallaxScene: React.FC<ParallaxSceneProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const cardSpring = useEditorialSpring(4, 18, 100);
  const bgParallax = interpolate(frame, [0, 180], [0, -24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'extend',
  });
  const fgParallax = interpolate(frame, [0, 180], [0, 12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'extend',
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '84px 104px 116px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 56,
        boxSizing: 'border-box',
      }}
    >
      {/* Archival Dossier Frame */}
      <div
        style={{
          flex: 1.25,
          height: '100%',
          opacity: cardSpring,
          transform: `translate3d(${bgParallax.toFixed(1)}px, 0, 0)`,
          backgroundColor: BRAND.colors.cream,
          borderRadius: 10,
          padding: 20,
          border: `1px solid ${BRAND.colors.border}`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            flex: 1,
            backgroundColor: BRAND.colors.navy,
            borderRadius: 6,
            overflow: 'hidden',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {data.imageSrc ? (
            <Img
              src={data.imageSrc}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <svg viewBox="0 0 800 500" style={{ width: '100%', height: '100%' }}>
              <rect width={800} height={500} fill={BRAND.colors.navy} />
              <circle cx={400} cy={250} r={160} fill="none" stroke={BRAND.colors.teal} strokeWidth={2} strokeDasharray="8 8" opacity={0.6} />
              <circle cx={400} cy={250} r={96} fill="none" stroke={BRAND.colors.orange} strokeWidth={2} opacity={0.85} />
              <line x1={120} y1={250} x2={680} y2={250} stroke={BRAND.colors.border} strokeWidth={1.5} />
              <line x1={400} y1={60} x2={400} y2={440} stroke={BRAND.colors.border} strokeWidth={1.5} />
              <text
                x={400}
                y={258}
                textAnchor="middle"
                fill={BRAND.colors.cream}
                fontFamily={BRAND.fonts.mono}
                fontSize={18}
              >
                ARCHIVAL EXHIBIT
              </text>
            </svg>
          )}

          {data.archivalStamp && (
            <div
              style={{
                position: 'absolute',
                top: 20,
                right: 20,
                padding: '6px 14px',
                border: `2px solid ${BRAND.colors.orange}`,
                borderRadius: 4,
                backgroundColor: 'rgba(16, 27, 45, 0.86)',
                fontFamily: BRAND.fonts.mono,
                fontSize: 15,
                fontWeight: 600,
                color: BRAND.colors.orange,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}
            >
              {data.archivalStamp}
            </div>
          )}
        </div>

        <div
          style={{
            marginTop: 14,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: BRAND.fonts.mono,
            fontSize: 15,
            color: BRAND.colors.ink,
          }}
        >
          <span>FILE REF // {data.title.toUpperCase()}</span>
          <span>{data.source ?? 'ARCHIVAL RECORD'}</span>
        </div>
      </div>

      {/* Editorial Context Column */}
      <div
        style={{
          flex: 0.85,
          transform: `translate3d(${fgParallax.toFixed(1)}px, 0, 0)`,
          opacity: cardSpring,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 17,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: BRAND.colors.orange,
          }}
        >
          DOCUMENTARY EVIDENCE
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.display,
            fontWeight: 800,
            fontSize: 48,
            lineHeight: 1.12,
            color: BRAND.colors.cream,
          }}
        >
          {data.title}
        </div>
        {data.caption && (
          <div
            style={{
              fontFamily: BRAND.fonts.body,
              fontSize: 24,
              lineHeight: 1.5,
              color: BRAND.colors.muted,
            }}
          >
            {data.caption}
          </div>
        )}
      </div>
    </div>
  );
};

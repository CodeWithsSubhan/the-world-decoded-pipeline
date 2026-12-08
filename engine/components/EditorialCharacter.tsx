import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../remotion/src/theme';
import { useEditorialSpring } from '../animations';
import type { CharacterScenePayload } from '../remotion/src/types';

interface EditorialCharacterProps {
  data: CharacterScenePayload;
}

function getAccentColor(accent?: 'signal' | 'teal' | 'cream'): string {
  if (accent === 'signal') return BRAND.colors.orange;
  if (accent === 'teal') return BRAND.colors.teal;
  return BRAND.colors.cream;
}

export const EditorialCharacter: React.FC<EditorialCharacterProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const headerSpring = useEditorialSpring(0);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '80px 96px 116px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ opacity: headerSpring }}>
        {data.locationTag && (
          <div
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 18,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: BRAND.colors.teal,
              marginBottom: 8,
            }}
          >
            {data.locationTag}
          </div>
        )}
        <div
          style={{
            fontFamily: BRAND.fonts.display,
            fontWeight: 800,
            fontSize: 50,
            color: BRAND.colors.cream,
          }}
        >
          {data.heading}
        </div>
      </div>

      <div
        style={{
          flex: 1,
          marginTop: 28,
          border: `1px solid ${BRAND.colors.border}`,
          borderRadius: 12,
          backgroundColor: 'rgba(16, 27, 45, 0.72)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <svg viewBox="0 0 1200 460" style={{ width: '100%', height: '100%' }}>
          {/* Ground plane */}
          <line x1={60} y1={390} x2={1140} y2={390} stroke={BRAND.colors.border} strokeWidth={2} />

          {data.actors.map((actor, idx) => {
            const enter = useEditorialSpring(8 + idx * 10, 16, 110);
            const breathe = Math.sin((frame + idx * 20) * 0.08) * 3;
            const cx = (actor.xPercent / 100) * 1200;
            const fill = getAccentColor(actor.accent);
            return (
              <g
                key={actor.id}
                transform={`translate(${cx}, ${390 + interpolate(enter, [0, 1], [40, 0])})`}
                opacity={enter}
              >
                {/* Minimalist Geometric Vector Figure */}
                <g transform={`translate(0, ${breathe.toFixed(2)})`}>
                  {/* Shoulders & Torso */}
                  <path
                    d="M -46 -130 C -46 -170, 46 -170, 46 -130 L 38 0 L -38 0 Z"
                    fill={BRAND.colors.slate}
                    stroke={fill}
                    strokeWidth={3}
                  />
                  {/* Collar / Tie Accent */}
                  <path d="M -12 -156 L 0 -122 L 12 -156" fill="none" stroke={fill} strokeWidth={3} />
                  {/* Head */}
                  <circle
                    cx={0}
                    cy={-204}
                    r={34}
                    fill={BRAND.colors.navy}
                    stroke={fill}
                    strokeWidth={3.5}
                  />
                </g>

                {/* Role Badge */}
                <rect
                  x={-96}
                  y={14}
                  width={192}
                  height={34}
                  rx={4}
                  fill={BRAND.colors.navy}
                  stroke={BRAND.colors.border}
                  strokeWidth={1}
                />
                <text
                  x={0}
                  y={36}
                  textAnchor="middle"
                  fill={BRAND.colors.cream}
                  fontFamily={BRAND.fonts.mono}
                  fontSize={14}
                >
                  {actor.label}
                </text>
              </g>
            );
          })}
        </svg>

        {data.dialogueCallout && (
          <div
            style={{
              position: 'absolute',
              top: 28,
              right: 28,
              maxWidth: 460,
              backgroundColor: BRAND.colors.cream,
              color: BRAND.colors.ink,
              borderRadius: 8,
              padding: '18px 22px',
              fontFamily: BRAND.fonts.body,
              fontSize: 20,
              fontWeight: 600,
              lineHeight: 1.38,
            }}
          >
            &ldquo;{data.dialogueCallout}&rdquo;
          </div>
        )}
      </div>
    </div>
  );
};

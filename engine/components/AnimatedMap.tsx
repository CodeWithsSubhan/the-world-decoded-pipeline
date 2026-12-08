import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../remotion/src/theme';
import { useEditorialSpring } from '../animations';
import type { MapPayload } from '../remotion/src/types';

interface AnimatedMapProps {
  data: MapPayload;
}

// Simplified stylized editorial continent silhouettes in 1000x500 coordinate space
const CONTINENT_PATHS = [
  // North America
  'M 90 120 L 210 90 L 285 115 L 305 185 L 250 245 L 210 265 L 180 230 L 130 205 Z',
  // South America
  'M 245 280 L 315 290 L 345 355 L 305 445 L 265 440 L 245 355 Z',
  // Europe
  'M 455 115 L 545 100 L 580 140 L 555 185 L 485 190 L 450 155 Z',
  // Africa
  'M 460 205 L 555 200 L 600 260 L 565 390 L 505 405 L 470 315 L 445 255 Z',
  // Asia
  'M 580 105 L 785 100 L 855 170 L 820 250 L 735 280 L 650 260 L 595 205 Z',
  // Oceania
  'M 770 325 L 875 320 L 895 390 L 815 415 L 760 375 Z',
];

export const AnimatedMap: React.FC<AnimatedMapProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const headerSpring = useEditorialSpring(0);
  const pinMap = new Map(data.pins.map((p) => [p.id, p]));

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '72px 88px 110px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          opacity: headerSpring,
          transform: `translateY(${interpolate(headerSpring, [0, 1], [18, 0]).toFixed(1)}px)`,
        }}
      >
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
          GEOGRAPHIC BRIEFING
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.display,
            fontWeight: 800,
            fontSize: 52,
            lineHeight: 1.08,
            color: BRAND.colors.cream,
          }}
        >
          {data.regionTitle}
        </div>
        {data.subtitle && (
          <div
            style={{
              fontFamily: BRAND.fonts.body,
              fontSize: 22,
              color: BRAND.colors.muted,
              marginTop: 8,
            }}
          >
            {data.subtitle}
          </div>
        )}
      </div>

      <div
        style={{
          flex: 1,
          marginTop: 28,
          border: `1px solid ${BRAND.colors.border}`,
          backgroundColor: 'rgba(16, 27, 45, 0.72)',
          borderRadius: 12,
          padding: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg viewBox="0 0 1000 500" style={{ width: '100%', height: '100%' }}>
          {/* Latitude & Longitude Graticule */}
          {[100, 200, 300, 400].map((y) => (
            <line
              key={`lat-${y}`}
              x1={0}
              y1={y}
              x2={1000}
              y2={y}
              stroke={BRAND.colors.border}
              strokeWidth={1}
              strokeDasharray="4 6"
              opacity={0.55}
            />
          ))}
          {[200, 400, 600, 800].map((x) => (
            <line
              key={`lon-${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={500}
              stroke={BRAND.colors.border}
              strokeWidth={1}
              strokeDasharray="4 6"
              opacity={0.55}
            />
          ))}

          {/* Landmasses */}
          {CONTINENT_PATHS.map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill={BRAND.colors.slate}
              stroke={BRAND.colors.teal}
              strokeOpacity={0.45}
              strokeWidth={1.5}
            />
          ))}

          {/* Animated Curved Routes */}
          {(data.routes ?? []).map((route, idx) => {
            const from = pinMap.get(route.fromId);
            const to = pinMap.get(route.toId);
            if (!from || !to) return null;
            const midX = (from.x + to.x) / 2;
            const midY = Math.min(from.y, to.y) - 65;
            const pathD = `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
            const drawProgress = interpolate(frame, [18 + idx * 14, 58 + idx * 14], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.out(Easing.cubic),
            });
            const dashLength = 900;
            return (
              <g key={`${route.fromId}-${route.toId}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={BRAND.colors.teal}
                  strokeWidth={3}
                  strokeDasharray={route.dashed ? '8 6' : `${dashLength}`}
                  strokeDashoffset={route.dashed ? 0 : dashLength * (1 - drawProgress)}
                  opacity={route.dashed ? drawProgress : 0.95}
                />
                {route.label && drawProgress > 0.7 && (
                  <text
                    x={midX}
                    y={midY + 22}
                    textAnchor="middle"
                    fill={BRAND.colors.cream}
                    fontFamily={BRAND.fonts.mono}
                    fontSize={14}
                    opacity={interpolate(drawProgress, [0.7, 1], [0, 1])}
                  >
                    {route.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Animated Pins */}
          {data.pins.map((pin, idx) => {
            const s = useEditorialSpring(10 + idx * 10, 16, 120);
            const pulse = 1 + 0.35 * Math.sin((frame + idx * 12) * 0.14);
            const pinColor = pin.highlight ? BRAND.colors.orange : BRAND.colors.teal;
            return (
              <g key={pin.id} transform={`translate(${pin.x}, ${pin.y})`} opacity={s}>
                <circle r={18 * pulse * s} fill={pinColor} opacity={0.22} />
                <circle
                  r={7 * s}
                  fill={pinColor}
                  stroke={BRAND.colors.cream}
                  strokeWidth={2}
                />
                <g transform="translate(14, -12)">
                  <rect
                    x={0}
                    y={-14}
                    width={Math.max(120, pin.label.length * 10 + 24)}
                    height={pin.coordinates ? 42 : 26}
                    rx={4}
                    fill={BRAND.colors.navy}
                    fillOpacity={0.92}
                    stroke={BRAND.colors.border}
                    strokeWidth={1}
                  />
                  <text
                    x={10}
                    y={3}
                    fill={BRAND.colors.cream}
                    fontFamily={BRAND.fonts.body}
                    fontWeight={600}
                    fontSize={14}
                  >
                    {pin.label}
                  </text>
                  {pin.coordinates && (
                    <text
                      x={10}
                      y={21}
                      fill={BRAND.colors.teal}
                      fontFamily={BRAND.fonts.mono}
                      fontSize={11}
                    >
                      {pin.coordinates}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../remotion/src/theme';
import { useEditorialSpring } from '../animations';
import type { ChartPayload } from '../remotion/src/types';

interface DataChartProps {
  data: ChartPayload;
}

export const DataChart: React.FC<DataChartProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const headerSpring = useEditorialSpring(0);
  const maxVal =
    data.maxValue ?? Math.max(1, ...data.data.map((d) => d.value)) * 1.15;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '80px 96px 116px',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          opacity: headerSpring,
          transform: `translateY(${interpolate(headerSpring, [0, 1], [14, 0]).toFixed(1)}px)`,
          marginBottom: 32,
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
          DATA ANALYSIS
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.display,
            fontWeight: 800,
            fontSize: 50,
            lineHeight: 1.1,
            color: BRAND.colors.cream,
          }}
        >
          {data.title}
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
          border: `1px solid ${BRAND.colors.border}`,
          borderRadius: 12,
          backgroundColor: 'rgba(16, 27, 45, 0.78)',
          padding: '44px 56px 36px',
          display: 'flex',
          alignItems: 'flex-end',
          gap: 32,
        }}
      >
        {data.chartType === 'bar' ? (
          data.data.map((item, idx) => {
            const grow = interpolate(frame, [10 + idx * 8, 42 + idx * 8], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.out(Easing.cubic),
            });
            const heightPct = Math.max(2, (item.value / maxVal) * 100 * grow);
            const displayVal = Math.round(item.value * grow);
            return (
              <div
                key={item.label}
                style={{
                  flex: 1,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <div
                  style={{
                    fontFamily: BRAND.fonts.mono,
                    fontSize: 24,
                    fontWeight: 600,
                    color: item.highlight ? BRAND.colors.orange : BRAND.colors.cream,
                  }}
                >
                  {displayVal}
                  {item.unit ?? ''}
                </div>
                <div
                  style={{
                    width: '68%',
                    height: `${heightPct.toFixed(2)}%`,
                    backgroundColor: item.highlight ? BRAND.colors.orange : BRAND.colors.teal,
                    borderRadius: '6px 6px 2px 2px',
                  }}
                />
                <div
                  style={{
                    fontFamily: BRAND.fonts.body,
                    fontSize: 19,
                    fontWeight: 500,
                    color: BRAND.colors.muted,
                    textAlign: 'center',
                  }}
                >
                  {item.label}
                </div>
              </div>
            );
          })
        ) : (
          <svg viewBox="0 0 1000 420" style={{ width: '100%', height: '100%' }}>
            {[80, 180, 280, 360].map((y) => (
              <line
                key={y}
                x1={40}
                y1={y}
                x2={960}
                y2={y}
                stroke={BRAND.colors.border}
                strokeDasharray="4 6"
              />
            ))}
            {(() => {
              const pts = data.data.map((d, idx) => {
                const x =
                  data.data.length === 1
                    ? 500
                    : 80 + (idx / (data.data.length - 1)) * 840;
                const y = 360 - (d.value / maxVal) * 280;
                return { x, y, ...d };
              });
              const poly = pts.map((p) => `${p.x},${p.y}`).join(' ');
              const draw = interpolate(frame, [10, 56], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.out(Easing.cubic),
              });
              return (
                <>
                  <polyline
                    points={poly}
                    fill="none"
                    stroke={BRAND.colors.teal}
                    strokeWidth={4}
                    strokeDasharray={1600}
                    strokeDashoffset={1600 * (1 - draw)}
                  />
                  {pts.map((p, i) => (
                    <g key={p.label} opacity={interpolate(frame, [14 + i * 8, 28 + i * 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={8}
                        fill={p.highlight ? BRAND.colors.orange : BRAND.colors.cream}
                        stroke={BRAND.colors.navy}
                        strokeWidth={3}
                      />
                      <text
                        x={p.x}
                        y={p.y - 18}
                        textAnchor="middle"
                        fill={p.highlight ? BRAND.colors.orange : BRAND.colors.cream}
                        fontFamily={BRAND.fonts.mono}
                        fontSize={18}
                      >
                        {p.value}
                        {p.unit ?? ''}
                      </text>
                      <text
                        x={p.x}
                        y={398}
                        textAnchor="middle"
                        fill={BRAND.colors.muted}
                        fontFamily={BRAND.fonts.body}
                        fontSize={18}
                      >
                        {p.label}
                      </text>
                    </g>
                  ))}
                </>
              );
            })()}
          </svg>
        )}
      </div>
    </div>
  );
};

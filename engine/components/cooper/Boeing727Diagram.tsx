import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../../remotion/src/theme';
import { useEditorialSpring } from '../../animations';

export interface Boeing727Props {
  mode: 'overview' | 'flight_profile' | 'interceptors';
  heading: string;
  subtitle?: string;
  highlightRear?: boolean;
  telemetry?: Array<{ label: string; value: string }>;
}

export const Boeing727Diagram: React.FC<Boeing727Props> = ({
  mode,
  heading,
  subtitle,
  highlightRear = true,
  telemetry = [],
}) => {
  const frame = useCurrentFrame();
  const headerSpring = useEditorialSpring(0);
  const stairDeploy = interpolate(frame, [20, 75], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const stairAngle = mode === 'overview' ? stairDeploy * 28 : 34;
  const jetBob = Math.sin(frame * 0.06) * 4;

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
          transform: `translateY(${interpolate(headerSpring, [0, 1], [14, 0]).toFixed(1)}px)`,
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
          AIRCRAFT SCHEMATIC // BOEING 727-100 (N467US)
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.display,
            fontWeight: 800,
            fontSize: 50,
            lineHeight: 1.08,
            color: BRAND.colors.cream,
          }}
        >
          {heading}
        </div>
        {subtitle && (
          <div
            style={{
              fontFamily: BRAND.fonts.body,
              fontSize: 22,
              color: BRAND.colors.muted,
              marginTop: 8,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      <div
        style={{
          flex: 1,
          marginTop: 24,
          border: `1px solid ${BRAND.colors.border}`,
          borderRadius: 12,
          backgroundColor: 'rgba(16, 27, 45, 0.78)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 28,
        }}
      >
        <svg viewBox="0 0 1200 420" style={{ width: '100%', height: '76%' }}>
          {/* Technical Altitude Grid */}
          {[80, 170, 260, 350].map((y) => (
            <line
              key={y}
              x1={40}
              y1={y}
              x2={1160}
              y2={y}
              stroke={BRAND.colors.border}
              strokeDasharray="4 6"
              opacity={0.45}
            />
          ))}

          {/* Optional Trailing F-106 Interceptors */}
          {mode === 'interceptors' && (
            <g opacity={0.55}>
              <g transform={`translate(${120 + Math.sin(frame * 0.05) * 18}, ${135 + Math.cos(frame * 0.05) * 14})`}>
                <polygon points="0,0 70,12 10,22 22,12" fill={BRAND.colors.teal} />
                <text x={0} y={-10} fill={BRAND.colors.teal} fontFamily={BRAND.fonts.mono} fontSize={13}>
                  F-106 INTERCEPTOR 01
                </text>
              </g>
              <g transform={`translate(${150 + Math.cos(frame * 0.05) * 20}, ${275 + Math.sin(frame * 0.05) * 14})`}>
                <polygon points="0,0 70,12 10,22 22,12" fill={BRAND.colors.teal} />
                <text x={0} y={40} fill={BRAND.colors.teal} fontFamily={BRAND.fonts.mono} fontSize={13}>
                  F-106 INTERCEPTOR 02
                </text>
              </g>
            </g>
          )}

          {/* Boeing 727-100 Vector Profile */}
          <g transform={`translate(${mode === 'interceptors' ? 430 : 220}, ${185 + jetBob})`}>
            {/* T-Tail Vertical Stabilizer */}
            <path
              d="M 45 0 L -20 -110 L 38 -110 L 120 0 Z"
              fill={BRAND.colors.slate}
              stroke={BRAND.colors.cream}
              strokeWidth={2.5}
            />
            {/* Horizontal T-Tailplane */}
            <rect
              x={-36}
              y={-114}
              width={92}
              height={12}
              rx={4}
              fill={BRAND.colors.cream}
            />
            {/* Centre Engine Intake */}
            <rect
              x={48}
              y={-36}
              width={66}
              height={22}
              rx={8}
              fill={BRAND.colors.navy}
              stroke={BRAND.colors.teal}
              strokeWidth={2}
            />
            {/* Fuselage */}
            <path
              d="M 35 0 L 580 0 C 650 0, 695 20, 710 40 C 690 54, 645 60, 580 60 L 125 60 L 35 34 Z"
              fill={BRAND.colors.cream}
              stroke={BRAND.colors.navy}
              strokeWidth={2}
            />
            {/* Brand Cheatline */}
            <line x1={65} y1={32} x2={668} y2={32} stroke={BRAND.colors.orange} strokeWidth={5} />
            {/* Cockpit Windows */}
            <polygon points="622,10 662,18 658,28 620,24" fill={BRAND.colors.navy} />
            {/* Passenger Windows */}
            {Array.from({ length: 18 }).map((_, i) => (
              <rect
                key={i}
                x={165 + i * 24}
                y={16}
                width={10}
                height={11}
                rx={3}
                fill={BRAND.colors.navy}
              />
            ))}
            {/* Swept Main Wing */}
            <polygon
              points="310,44 455,44 375,86 285,86"
              fill={BRAND.colors.slate}
              stroke={BRAND.colors.teal}
              strokeWidth={2}
            />
            {/* Side-Mounted Rear Engine Pod */}
            <rect
              x={95}
              y={24}
              width={86}
              height={24}
              rx={10}
              fill={BRAND.colors.slate}
              stroke={BRAND.colors.teal}
              strokeWidth={2}
            />

            {/* Animated Rear Ventral Airstair (hinges downward below rear belly) */}
            <g transform={`translate(128, 58) rotate(${(-stairAngle).toFixed(1)})`}>
              <rect
                x={-88}
                y={0}
                width={88}
                height={10}
                rx={2}
                fill={BRAND.colors.orange}
              />
              {Array.from({ length: 6 }).map((_, si) => (
                <line
                  key={si}
                  x1={-14 - si * 13}
                  y1={0}
                  x2={-14 - si * 13}
                  y2={10}
                  stroke={BRAND.colors.navy}
                  strokeWidth={2}
                />
              ))}
            </g>

            {/* Rear Airstair Callout */}
            {highlightRear && (
              <g>
                <circle
                  cx={95}
                  cy={68}
                  r={38 + Math.sin(frame * 0.14) * 5}
                  fill="none"
                  stroke={BRAND.colors.orange}
                  strokeWidth={2.5}
                  strokeDasharray="6 6"
                />
                <line x1={95} y1={108} x2={95} y2={155} stroke={BRAND.colors.orange} strokeWidth={2} />
                <rect
                  x={10}
                  y={155}
                  width={235}
                  height={34}
                  rx={4}
                  fill={BRAND.colors.orange}
                />
                <text
                  x={127}
                  y={177}
                  textAnchor="middle"
                  fill={BRAND.colors.navy}
                  fontFamily={BRAND.fonts.mono}
                  fontWeight={700}
                  fontSize={14}
                >
                  AFT VENTRAL AIRSTAIR
                </text>
              </g>
            )}
          </g>
        </svg>

        {/* Telemetry Readout Strip */}
        {telemetry.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${telemetry.length}, minmax(0, 1fr))`,
              gap: 20,
              marginTop: 12,
            }}
          >
            {telemetry.map((t, idx) => {
              const s = useEditorialSpring(10 + idx * 8);
              return (
                <div
                  key={t.label}
                  style={{
                    opacity: s,
                    backgroundColor: 'rgba(36, 52, 77, 0.72)',
                    border: `1px solid ${BRAND.colors.border}`,
                    borderRadius: 8,
                    padding: '14px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <span
                    style={{
                      fontFamily: BRAND.fonts.mono,
                      fontSize: 13,
                      color: BRAND.colors.teal,
                      letterSpacing: '0.1em',
                    }}
                  >
                    {t.label}
                  </span>
                  <span
                    style={{
                      fontFamily: BRAND.fonts.display,
                      fontWeight: 800,
                      fontSize: 26,
                      color: BRAND.colors.cream,
                    }}
                  >
                    {t.value}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

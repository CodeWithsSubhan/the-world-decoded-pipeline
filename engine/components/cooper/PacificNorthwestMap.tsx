import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../../remotion/src/theme';
import { useEditorialSpring } from '../../animations';

export interface PacificNorthwestMapProps {
  mode: 'portland_to_seattle' | 'seattle_holding' | 'southbound_corridor' | 'search_corridor' | 'tena_bar';
  heading: string;
  subtitle?: string;
  showSearchZone?: boolean;
}

export const PacificNorthwestMap: React.FC<PacificNorthwestMapProps> = ({
  mode,
  heading,
  subtitle,
  showSearchZone = false,
}) => {
  const frame = useCurrentFrame();
  const headerSpring = useEditorialSpring(0);
  const routeDraw = interpolate(frame, [12, 72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const orbitAngle = (frame * 4.5) % 360;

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
          FLIGHT CORRIDOR // PACIFIC NORTHWEST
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
          backgroundColor: 'rgba(16, 27, 45, 0.82)',
          padding: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg viewBox="0 0 1100 520" style={{ width: '100%', height: '100%' }}>
          {/* Ocean & Coastline Backdrop */}
          <rect width={1100} height={520} fill={BRAND.colors.navy} />
          {/* Pacific Northwest Landmass (WA + OR + Northern NV/CA) */}
          <path
            d="M 320 0 L 1100 0 L 1100 520 L 290 520 L 265 415 L 285 335 L 275 265 L 295 215 L 325 180 L 305 110 L 345 75 L 330 25 Z"
            fill={BRAND.colors.slate}
            stroke={BRAND.colors.teal}
            strokeWidth={2}
            strokeOpacity={0.55}
          />
          {/* State Border: WA / OR (Columbia River Line) */}
          <path
            d="M 278 262 Q 395 268 485 256 T 730 245 L 1100 245"
            fill="none"
            stroke={BRAND.colors.teal}
            strokeWidth={3}
            opacity={0.7}
          />
          <text x={820} y={140} fill={BRAND.colors.muted} opacity={0.45} fontFamily={BRAND.fonts.mono} fontSize={22} letterSpacing={6}>
            WASHINGTON
          </text>
          <text x={820} y={370} fill={BRAND.colors.muted} opacity={0.45} fontFamily={BRAND.fonts.mono} fontSize={22} letterSpacing={6}>
            OREGON
          </text>
          <text x={80} y={295} fill={BRAND.colors.teal} opacity={0.4} fontFamily={BRAND.fonts.mono} fontSize={16} letterSpacing={4}>
            PACIFIC OCEAN
          </text>
          <text x={555} y={236} fill={BRAND.colors.teal} fontFamily={BRAND.fonts.mono} fontSize={14}>
            COLUMBIA RIVER
          </text>

          {/* Broad Uncertain Search Corridor (never a pinpointed fake jump coordinate) */}
          {showSearchZone && (
            <g opacity={interpolate(frame, [10, 40], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
              <ellipse
                cx={455}
                cy={215}
                rx={110}
                ry={68}
                fill={BRAND.colors.orange}
                fillOpacity={0.18}
                stroke={BRAND.colors.orange}
                strokeWidth={2.5}
                strokeDasharray="8 6"
              />
              <rect
                x={582}
                y={166}
                width={350}
                height={56}
                rx={6}
                fill={BRAND.colors.navy}
                stroke={BRAND.colors.orange}
                strokeWidth={1.5}
              />
              <text x={598} y={190} fill={BRAND.colors.orange} fontFamily={BRAND.fonts.mono} fontWeight={700} fontSize={14}>
                BROAD SEARCH CORRIDOR (SW WA)
              </text>
              <text x={598} y={210} fill={BRAND.colors.cream} fontFamily={BRAND.fonts.mono} fontSize={12}>
                EXACT JUMP COORDINATES UNKNOWN
              </text>
            </g>
          )}

          {/* Leg 1: Portland to Seattle */}
          {mode === 'portland_to_seattle' && (
            <path
              d="M 415 272 L 425 112"
              fill="none"
              stroke={BRAND.colors.orange}
              strokeWidth={4}
              strokeDasharray={260}
              strokeDashoffset={260 * (1 - routeDraw)}
            />
          )}

          {/* Puget Sound Holding Orbit */}
          {mode === 'seattle_holding' && (
            <g transform="translate(382, 112)">
              <ellipse cx={0} cy={0} rx={52} ry={28} fill="none" stroke={BRAND.colors.orange} strokeWidth={3} strokeDasharray="6 6" />
              <circle
                cx={Math.cos((orbitAngle * Math.PI) / 180) * 52}
                cy={Math.sin((orbitAngle * Math.PI) / 180) * 28}
                r={8}
                fill={BRAND.colors.cream}
                stroke={BRAND.colors.orange}
                strokeWidth={3}
              />
            </g>
          )}

          {/* Leg 2: Southbound Victor 23 Corridor toward Reno */}
          {(mode === 'southbound_corridor' || mode === 'search_corridor' || mode === 'tena_bar') && (
            <path
              d="M 425 112 L 442 260 L 478 498"
              fill="none"
              stroke={BRAND.colors.orange}
              strokeWidth={4}
              strokeDasharray={520}
              strokeDashoffset={mode === 'southbound_corridor' ? 520 * (1 - routeDraw) : 0}
            />
          )}

          {/* Seattle Pin */}
          <g transform="translate(425, 112)">
            <circle r={8} fill={BRAND.colors.teal} stroke={BRAND.colors.cream} strokeWidth={2.5} />
            <text x={18} y={6} fill={BRAND.colors.cream} fontFamily={BRAND.fonts.body} fontWeight={700} fontSize={18}>
              Seattle-Tacoma (SEA)
            </text>
          </g>

          {/* Portland Pin */}
          <g transform="translate(415, 272)">
            <circle r={8} fill={BRAND.colors.orange} stroke={BRAND.colors.cream} strokeWidth={2.5} />
            <text x={18} y={24} fill={BRAND.colors.cream} fontFamily={BRAND.fonts.body} fontWeight={700} fontSize={18}>
              Portland (PDX)
            </text>
          </g>

          {/* Tena Bar 1980 Discovery Marker */}
          {mode === 'tena_bar' && (
            <g transform="translate(392, 258)">
              <circle r={18 + Math.sin(frame * 0.14) * 5} fill={BRAND.colors.orange} opacity={0.28} />
              <circle r={9} fill={BRAND.colors.orange} stroke={BRAND.colors.cream} strokeWidth={3} />
              <rect x={-290} y={-36} width={268} height={60} rx={6} fill={BRAND.colors.cream} />
              <text x={-274} y={-12} fill={BRAND.colors.navy} fontFamily={BRAND.fonts.mono} fontWeight={700} fontSize={15}>
                TENA BAR (10 FEB 1980)
              </text>
              <text x={-274} y={12} fill={BRAND.colors.orange} fontFamily={BRAND.fonts.mono} fontWeight={700} fontSize={14}>
                $5,800 RANSOM FOUND
              </text>
            </g>
          )}

          {/* Reno Direction Label */}
          {(mode === 'southbound_corridor' || mode === 'search_corridor') && (
            <text x={494} y={495} fill={BRAND.colors.orange} fontFamily={BRAND.fonts.mono} fontWeight={600} fontSize={15}>
              SOUTHBOUND VICTOR 23 -&gt; RENO, NV
            </text>
          )}
        </svg>
      </div>
    </div>
  );
};

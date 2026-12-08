import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../../remotion/src/theme';

export interface NightJumpProps {
  mode: 'stair_deploy' | 'parachute_exit' | 'epilogue_sky';
  altitude: string;
  airspeed: string;
  headline: string;
  sublabel: string;
}

export const NightJumpSequence: React.FC<NightJumpProps> = ({
  mode,
  altitude,
  airspeed,
  headline,
  sublabel,
}) => {
  const frame = useCurrentFrame();
  const cloudShift = (frame * 3.5) % 1920;
  const rainShift = (frame * 24) % 900;
  const stairDrop = interpolate(frame, [0, 75], [8, 36], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const chuteProgress = interpolate(frame, [24, 180], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const warningBlink = Math.sin(frame * 0.28) > 0 ? 1 : 0.35;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%' }}>
        <defs>
          <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#09111E" />
            <stop offset="65%" stopColor="#101B2D" />
            <stop offset="100%" stopColor="#1B2A42" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#nightSky)" />

        {/* Parallax Storm Cloud Bands */}
        <g opacity={0.28} transform={`translate(${-cloudShift}, 0)`}>
          <ellipse cx={360} cy={220} rx={420} ry={75} fill="#24344D" />
          <ellipse cx={1280} cy={310} rx={520} ry={90} fill="#24344D" />
          <ellipse cx={2280} cy={220} rx={420} ry={75} fill="#24344D" />
          <ellipse cx={3200} cy={310} rx={520} ry={90} fill="#24344D" />
        </g>

        {/* Evergreen Mountain Ridge Silhouette */}
        <path
          d="M 0 1080 L 0 885 L 180 820 L 340 875 L 540 795 L 760 865 L 980 780 L 1220 860 L 1460 790 L 1700 845 L 1920 790 L 1920 1080 Z"
          fill="#0B1320"
        />

        {/* Driving Rain Streaks */}
        {mode !== 'epilogue_sky' && (
          <g stroke={BRAND.colors.teal} strokeOpacity={0.22} strokeWidth={2}>
            {Array.from({ length: 24 }).map((_, i) => {
              const rx = ((i * 97 - rainShift * 1.4) % 2100 + 2100) % 2100 - 100;
              const ry = ((i * 63 + rainShift) % 1080);
              return <line key={i} x1={rx} y1={ry} x2={rx - 38} y2={ry + 44} />;
            })}
          </g>
        )}

        {/* Boeing 727 Rear Fuselage & Ventral Airstair */}
        <g transform={`translate(${mode === 'epilogue_sky' ? 980 + frame * 1.4 : 460}, ${mode === 'epilogue_sky' ? 280 : 250}) scale(${mode === 'epilogue_sky' ? 0.55 : 1.05})`}>
          {/* T-Tail */}
          <path d="M 85 40 L -15 -120 L 65 -120 L 185 40 Z" fill="#1C2C45" stroke={BRAND.colors.teal} strokeWidth={2.5} />
          <rect x={-35} y={-126} width={135} height={16} rx={5} fill={BRAND.colors.cream} />
          {/* Rear Fuselage */}
          <path d="M 70 40 L 820 40 L 820 128 L 210 128 L 70 84 Z" fill="#24344D" stroke={BRAND.colors.cream} strokeWidth={2} />
          <line x1={105} y1={84} x2={820} y2={84} stroke={BRAND.colors.orange} strokeWidth={6} />
          {/* Rear Engine */}
          <rect x={150} y={66} width={125} height={36} rx={14} fill="#101B2D" stroke={BRAND.colors.teal} strokeWidth={2.5} />
          {/* Blinking Navigation Strobe */}
          <circle cx={85} cy={-118} r={7} fill={BRAND.colors.orange} opacity={warningBlink} />

          {/* Lowered Rear Ventral Airstair (hinges downward below rear belly) */}
          {mode !== 'epilogue_sky' && (
            <g transform={`translate(210, 126) rotate(${(-stairDrop).toFixed(1)})`}>
              <rect x={-155} y={0} width={155} height={15} rx={3} fill={BRAND.colors.orange} />
              {/* Suited Silhouette on Rear Stairs */}
              {mode === 'stair_deploy' && (
                <g transform="translate(-105, -62)">
                  <circle cx={0} cy={-16} r={12} fill="#09111E" stroke={BRAND.colors.cream} strokeWidth={2} />
                  <path d="M -14 0 L 14 0 L 18 58 L -18 58 Z" fill="#09111E" stroke={BRAND.colors.cream} strokeWidth={2} />
                </g>
              )}
            </g>
          )}
        </g>

        {/* Small Parachute Disappearing into the Night */}
        {mode === 'parachute_exit' && (
          <g
            transform={`translate(${530 - chuteProgress * 210}, ${420 + chuteProgress * 280}) scale(${1 - chuteProgress * 0.35})`}
            opacity={1 - chuteProgress * 0.55}
          >
            <path d="M -52 0 Q 0 -64 52 0 Z" fill={BRAND.colors.cream} stroke={BRAND.colors.orange} strokeWidth={3} />
            <line x1={-46} y1={0} x2={-6} y2={70} stroke={BRAND.colors.muted} strokeWidth={1.5} />
            <line x1={0} y1={-4} x2={0} y2={70} stroke={BRAND.colors.muted} strokeWidth={1.5} />
            <line x1={46} y1={0} x2={6} y2={70} stroke={BRAND.colors.muted} strokeWidth={1.5} />
            <circle cx={0} cy={76} r={7} fill="#09111E" stroke={BRAND.colors.orange} strokeWidth={2} />
            <rect x={-7} y={84} width={14} height={28} rx={3} fill="#09111E" stroke={BRAND.colors.cream} strokeWidth={1.5} />
          </g>
        )}
      </svg>

      {/* Editorial Telemetry HUD Overlay */}
      <div
        style={{
          position: 'absolute',
          top: 68,
          left: 84,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: BRAND.colors.orange,
              opacity: warningBlink,
            }}
          />
          <span
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 18,
              fontWeight: 600,
              color: BRAND.colors.orange,
              letterSpacing: '0.14em',
            }}
          >
            {headline}
          </span>
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 15,
            color: BRAND.colors.teal,
            letterSpacing: '0.08em',
          }}
        >
          {sublabel}
        </div>
      </div>

      {/* Bottom Right Flight Readout */}
      <div
        style={{
          position: 'absolute',
          right: 84,
          top: 68,
          display: 'flex',
          gap: 16,
        }}
      >
        {[
          { k: 'ALTITUDE', v: altitude },
          { k: 'AIRSPEED', v: airspeed },
        ].map((item) => (
          <div
            key={item.k}
            style={{
              backgroundColor: 'rgba(16, 27, 45, 0.85)',
              border: `1px solid ${BRAND.colors.border}`,
              borderRadius: 6,
              padding: '10px 18px',
            }}
          >
            <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 12, color: BRAND.colors.muted }}>{item.k}</div>
            <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 20, fontWeight: 600, color: BRAND.colors.cream }}>
              {item.v}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

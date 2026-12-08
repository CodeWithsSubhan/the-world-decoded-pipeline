import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../../remotion/src/theme';
import { useEditorialSpring } from '../../animations';

export interface RansomMoneyProps {
  mode: 'demand' | 'recovery';
  heading: string;
  amount: number;
  notesCount: string;
  weight: string;
  parachutes: number;
  caption?: string;
}

export const RansomMoneyVisual: React.FC<RansomMoneyProps> = ({
  mode,
  heading,
  amount,
  notesCount,
  weight,
  parachutes,
  caption,
}) => {
  const frame = useCurrentFrame();
  const headerSpring = useEditorialSpring(0);
  const countProgress = interpolate(frame, [8, 52], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const displayAmount = Math.round(amount * countProgress).toLocaleString('en-US');

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '76px 96px 112px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ opacity: headerSpring }}>
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 18,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: BRAND.colors.orange,
            marginBottom: 8,
          }}
        >
          {mode === 'demand' ? 'RANSOM SPECIFICATION // 1971' : 'FORENSIC RECOVERY // TENA BAR 1980'}
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.display,
            fontWeight: 800,
            fontSize: 52,
            color: BRAND.colors.cream,
          }}
        >
          {heading}
        </div>
      </div>

      <div
        style={{
          flex: 1,
          marginTop: 28,
          display: 'grid',
          gridTemplateColumns: '1.15fr 0.85fr',
          gap: 36,
          alignItems: 'stretch',
        }}
      >
        {/* Left: Monetary Counter & Breakdown */}
        <div
          style={{
            backgroundColor: 'rgba(16, 27, 45, 0.82)',
            border: `1px solid ${BRAND.colors.border}`,
            borderRadius: 12,
            padding: '40px 44px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 16, color: BRAND.colors.teal, marginBottom: 12 }}>
              {mode === 'demand' ? 'TOTAL RANSOM DEMANDED' : 'CONFIRMED SERIAL MATCH'}
            </div>
            <div
              style={{
                fontFamily: BRAND.fonts.display,
                fontWeight: 800,
                fontSize: 96,
                lineHeight: 1.0,
                color: BRAND.colors.orange,
              }}
            >
              ${displayAmount}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 20, marginTop: 24 }}>
            <div
              style={{
                flex: 1,
                backgroundColor: BRAND.colors.slate,
                borderRadius: 8,
                padding: '16px 20px',
                border: `1px solid ${BRAND.colors.border}`,
              }}
            >
              <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 13, color: BRAND.colors.muted }}>DENOMINATION</div>
              <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 22, fontWeight: 600, color: BRAND.colors.cream, marginTop: 6 }}>
                {notesCount}
              </div>
            </div>
            <div
              style={{
                flex: 1,
                backgroundColor: BRAND.colors.slate,
                borderRadius: 8,
                padding: '16px 20px',
                border: `1px solid ${BRAND.colors.border}`,
              }}
            >
              <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 13, color: BRAND.colors.muted }}>PHYSICAL FORM</div>
              <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 22, fontWeight: 600, color: BRAND.colors.cream, marginTop: 6 }}>
                {weight}
              </div>
            </div>
          </div>

          {caption && (
            <div style={{ fontFamily: BRAND.fonts.body, fontSize: 21, lineHeight: 1.45, color: BRAND.colors.muted, marginTop: 24 }}>
              {caption}
            </div>
          )}
        </div>

        {/* Right: 4 Parachutes OR Recovery Ratio Bar */}
        <div
          style={{
            backgroundColor: BRAND.colors.cream,
            color: BRAND.colors.ink,
            borderRadius: 12,
            padding: '36px 40px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {mode === 'demand' ? (
            <>
              <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 16, fontWeight: 700, color: BRAND.colors.navy, letterSpacing: '0.1em' }}>
                PARACHUTES REQUESTED ({parachutes})
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, margin: '24px 0' }}>
                {['MAIN CHUTE 01', 'MAIN CHUTE 02', 'RESERVE 01', 'RESERVE 02'].map((label, idx) => {
                  const s = useEditorialSpring(14 + idx * 10);
                  return (
                    <div
                      key={label}
                      style={{
                        opacity: s,
                        backgroundColor: BRAND.colors.navy,
                        color: BRAND.colors.cream,
                        borderRadius: 8,
                        padding: 18,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <svg viewBox="0 0 120 90" style={{ width: 96, height: 72 }}>
                        <path
                          d="M 14 48 Q 60 -4 106 48 Z"
                          fill={idx < 2 ? BRAND.colors.orange : BRAND.colors.teal}
                        />
                        <line x1={20} y1={48} x2={60} y2={82} stroke={BRAND.colors.cream} strokeWidth={2} />
                        <line x1={60} y1={48} x2={60} y2={82} stroke={BRAND.colors.cream} strokeWidth={2} />
                        <line x1={100} y1={48} x2={60} y2={82} stroke={BRAND.colors.cream} strokeWidth={2} />
                      </svg>
                      <span style={{ fontFamily: BRAND.fonts.mono, fontSize: 13 }}>{label}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{ fontFamily: BRAND.fonts.body, fontSize: 17, color: '#2B3A4E' }}>
                2 main back parachutes + 2 front reserve chutes delivered at Seattle-Tacoma.
              </div>
            </>
          ) : (
            <>
              <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 16, fontWeight: 700, color: BRAND.colors.navy, letterSpacing: '0.1em' }}>
                RECOVERED VS. MISSING RANSOM
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 28, margin: '28px 0' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: BRAND.fonts.mono, fontSize: 17, marginBottom: 8 }}>
                    <span>FOUND (TENA BAR, 1980)</span>
                    <span style={{ color: BRAND.colors.orange, fontWeight: 700 }}>$5,800 (2.9%)</span>
                  </div>
                  <div style={{ height: 24, backgroundColor: 'rgba(16,27,45,0.12)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${(5 * countProgress).toFixed(1)}%`, height: '100%', backgroundColor: BRAND.colors.orange }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: BRAND.fonts.mono, fontSize: 17, marginBottom: 8 }}>
                    <span>UNACCOUNTED FOR</span>
                    <span style={{ color: BRAND.colors.navy, fontWeight: 700 }}>$194,200 (97.1%)</span>
                  </div>
                  <div style={{ height: 24, backgroundColor: 'rgba(16,27,45,0.12)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${(97.1 * countProgress).toFixed(1)}%`, height: '100%', backgroundColor: BRAND.colors.navy }} />
                  </div>
                </div>
              </div>
              <div style={{ fontFamily: BRAND.fonts.body, fontSize: 18, color: '#2B3A4E', lineHeight: 1.45 }}>
                Serial numbers verified against FBI 1971 microfilm records. Zero other notes ever entered circulation.
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { interpolate } from 'remotion';
import { BRAND } from '../../remotion/src/theme';
import { useEditorialSpring } from '../../animations';

export interface EvidenceDossierProps {
  fileCode: string;
  title: string;
  stamp?: string;
  items: Array<{ label: string; value: string }>;
}

export const EvidenceDossier: React.FC<EvidenceDossierProps> = ({
  fileCode,
  title,
  stamp,
  items,
}) => {
  const cardSpring = useEditorialSpring(0, 18, 100);
  const stampSpring = useEditorialSpring(16, 12, 160);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '76px 116px 112px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 1440,
          opacity: cardSpring,
          transform: `translateY(${interpolate(cardSpring, [0, 1], [24, 0]).toFixed(1)}px)`,
          backgroundColor: BRAND.colors.cream,
          color: BRAND.colors.ink,
          borderRadius: 12,
          border: `2px solid ${BRAND.colors.border}`,
          padding: '44px 56px',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: `2px solid rgba(16, 27, 45, 0.16)`,
            paddingBottom: 24,
            marginBottom: 28,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: BRAND.fonts.mono,
                fontSize: 17,
                fontWeight: 600,
                letterSpacing: '0.14em',
                color: BRAND.colors.orange,
                marginBottom: 8,
              }}
            >
              {fileCode}
            </div>
            <div
              style={{
                fontFamily: BRAND.fonts.display,
                fontWeight: 800,
                fontSize: 48,
                lineHeight: 1.08,
                color: BRAND.colors.navy,
              }}
            >
              {title}
            </div>
          </div>

          {stamp && (
            <div
              style={{
                opacity: stampSpring,
                transform: `scale(${interpolate(stampSpring, [0, 1], [1.35, 1]).toFixed(3)}) rotate(-4deg)`,
                border: `3px solid ${BRAND.colors.orange}`,
                borderRadius: 6,
                padding: '10px 20px',
                fontFamily: BRAND.fonts.mono,
                fontWeight: 700,
                fontSize: 20,
                letterSpacing: '0.12em',
                color: BRAND.colors.orange,
                textTransform: 'uppercase',
              }}
            >
              {stamp}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {items.map((item, idx) => {
            const rowSpring = useEditorialSpring(10 + idx * 9, 18, 110);
            return (
              <div
                key={item.label}
                style={{
                  opacity: rowSpring,
                  transform: `translateX(${interpolate(rowSpring, [0, 1], [18, 0]).toFixed(1)}px)`,
                  display: 'grid',
                  gridTemplateColumns: '240px 1fr',
                  gap: 24,
                  alignItems: 'baseline',
                  padding: '16px 20px',
                  backgroundColor: 'rgba(16, 27, 45, 0.05)',
                  border: '1px solid rgba(16, 27, 45, 0.12)',
                  borderRadius: 8,
                }}
              >
                <span
                  style={{
                    fontFamily: BRAND.fonts.mono,
                    fontWeight: 700,
                    fontSize: 17,
                    color: BRAND.colors.navy,
                    letterSpacing: '0.08em',
                  }}
                >
                  {item.label}
                </span>
                <span
                  style={{
                    fontFamily: BRAND.fonts.body,
                    fontSize: 24,
                    fontWeight: 500,
                    lineHeight: 1.35,
                    color: '#1E2A3A',
                  }}
                >
                  {item.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

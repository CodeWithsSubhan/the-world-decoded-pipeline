import React from 'react';
import { interpolate } from 'remotion';
import { BRAND } from '../remotion/src/theme';
import { useEditorialSpring } from '../animations';
import type { KineticPayload } from '../remotion/src/types';

interface KineticTypographyProps {
  data: KineticPayload;
}

export const KineticTypography: React.FC<KineticTypographyProps> = ({ data }) => {
  const kickerSpring = useEditorialSpring(0);
  const headlineSpring = useEditorialSpring(8, 16, 100);
  const subSpring = useEditorialSpring(18);
  const align = data.align ?? 'left';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '110px 128px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        textAlign: align,
        boxSizing: 'border-box',
      }}
    >
      {data.kicker && (
        <div
          style={{
            opacity: kickerSpring,
            transform: `translateY(${interpolate(kickerSpring, [0, 1], [12, 0]).toFixed(1)}px)`,
            fontFamily: BRAND.fonts.mono,
            fontSize: 20,
            fontWeight: 500,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: BRAND.colors.orange,
            marginBottom: 20,
          }}
        >
          {data.kicker}
        </div>
      )}

      <div
        style={{
          opacity: headlineSpring,
          transform: `translateY(${interpolate(headlineSpring, [0, 1], [28, 0]).toFixed(1)}px)`,
          fontFamily: BRAND.fonts.display,
          fontWeight: 800,
          fontSize: 82,
          lineHeight: 1.06,
          letterSpacing: '-0.02em',
          color: BRAND.colors.cream,
          maxWidth: '22ch',
        }}
      >
        {data.headline}
      </div>

      <div
        style={{
          width: `${interpolate(headlineSpring, [0, 1], [0, 140]).toFixed(1)}px`,
          height: 4,
          backgroundColor: BRAND.colors.teal,
          marginTop: 28,
          marginBottom: 28,
        }}
      />

      {data.subheadline && (
        <div
          style={{
            opacity: subSpring,
            transform: `translateY(${interpolate(subSpring, [0, 1], [16, 0]).toFixed(1)}px)`,
            fontFamily: BRAND.fonts.body,
            fontSize: 30,
            lineHeight: 1.4,
            color: BRAND.colors.muted,
            maxWidth: '46ch',
          }}
        >
          {data.subheadline}
        </div>
      )}

      {data.quoteAttribution && (
        <div
          style={{
            opacity: subSpring,
            marginTop: 24,
            fontFamily: BRAND.fonts.mono,
            fontSize: 18,
            color: BRAND.colors.teal,
          }}
        >
          — {data.quoteAttribution}
        </div>
      )}
    </div>
  );
};

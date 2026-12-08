import React from 'react';
import { interpolate } from 'remotion';
import { BRAND } from '../remotion/src/theme';
import { useEditorialSpring } from '../animations';

export const ChannelWatermark: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      top: 32,
      right: 48,
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      opacity: 0.78,
      pointerEvents: 'none',
    }}
  >
    <div
      style={{
        width: 10,
        height: 10,
        borderRadius: '50%',
        backgroundColor: BRAND.colors.orange,
      }}
    />
    <span
      style={{
        fontFamily: BRAND.fonts.mono,
        fontSize: 15,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: BRAND.colors.cream,
      }}
    >
      {BRAND.channelName}
    </span>
  </div>
);

interface LowerThirdProps {
  label: string;
  chapter?: string;
}

export const LowerThird: React.FC<LowerThirdProps> = ({ label, chapter }) => {
  const s = useEditorialSpring(6);
  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        bottom: 42,
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [16, 0]).toFixed(1)}px)`,
        backgroundColor: 'rgba(16, 27, 45, 0.92)',
        border: `1px solid ${BRAND.colors.border}`,
        borderRadius: 6,
        padding: '10px 18px',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
      }}
    >
      {chapter && (
        <span
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 14,
            fontWeight: 600,
            color: BRAND.colors.orange,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          {chapter}
        </span>
      )}
      <span
        style={{
          fontFamily: BRAND.fonts.body,
          fontSize: 18,
          fontWeight: 600,
          color: BRAND.colors.cream,
        }}
      >
        {label}
      </span>
    </div>
  );
};

interface SourceCitationBadgeProps {
  source: string;
}

export const SourceCitationBadge: React.FC<SourceCitationBadgeProps> = ({ source }) => (
  <div
    style={{
      position: 'absolute',
      right: 48,
      bottom: 42,
      backgroundColor: 'rgba(16, 27, 45, 0.88)',
      border: `1px solid ${BRAND.colors.border}`,
      borderRadius: 6,
      padding: '8px 14px',
      fontFamily: BRAND.fonts.mono,
      fontSize: 13,
      color: BRAND.colors.muted,
    }}
  >
    SOURCE: {source}
  </div>
);

interface SubtitleBarProps {
  text: string;
}

export const SubtitleBar: React.FC<SubtitleBarProps> = ({ text }) => (
  <div
    style={{
      position: 'absolute',
      left: '50%',
      bottom: 100,
      transform: 'translateX(-50%)',
      maxWidth: '72%',
      backgroundColor: 'rgba(16, 27, 45, 0.9)',
      border: `1px solid ${BRAND.colors.border}`,
      borderRadius: 6,
      padding: '10px 22px',
      textAlign: 'center',
      fontFamily: BRAND.fonts.body,
      fontSize: 24,
      fontWeight: 500,
      lineHeight: 1.35,
      color: BRAND.colors.cream,
    }}
  >
    {text}
  </div>
);

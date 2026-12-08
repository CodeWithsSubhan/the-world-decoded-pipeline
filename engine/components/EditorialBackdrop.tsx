import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../remotion/src/theme';

interface EditorialBackdropProps {
  variant?: 'navy' | 'paper';
  showGrid?: boolean;
  children: React.ReactNode;
}

export const EditorialBackdrop: React.FC<EditorialBackdropProps> = ({
  variant = 'navy',
  showGrid = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const driftX = interpolate(frame, [0, 300], [0, -18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'extend',
  });

  const isNavy = variant === 'navy';
  const bgColor = isNavy ? BRAND.colors.navy : BRAND.colors.cream;
  const gridColor = isNavy ? 'rgba(84, 184, 197, 0.08)' : 'rgba(16, 27, 45, 0.07)';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        overflow: 'hidden',
        fontFamily: BRAND.fonts.body,
        color: isNavy ? BRAND.colors.cream : BRAND.colors.ink,
      }}
    >
      {showGrid && (
        <div
          style={{
            position: 'absolute',
            inset: -60,
            backgroundImage: `linear-gradient(to right, ${gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${gridColor} 1px, transparent 1px)`,
            backgroundSize: '64px 64px',
            transform: `translate3d(${driftX.toFixed(1)}px, 0, 0)`,
          }}
        />
      )}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isNavy
            ? 'radial-gradient(circle at 50% 45%, transparent 35%, rgba(6, 11, 20, 0.58) 100%)'
            : 'radial-gradient(circle at 50% 45%, transparent 45%, rgba(16, 27, 45, 0.1) 100%)',
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

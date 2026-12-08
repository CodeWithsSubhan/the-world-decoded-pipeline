import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../remotion/src/theme';
import { useEditorialSpring } from '../animations';
import type { TimelinePayload } from '../remotion/src/types';

interface AnimatedTimelineProps {
  data: TimelinePayload;
}

export const AnimatedTimeline: React.FC<AnimatedTimelineProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const titleSpring = useEditorialSpring(0);
  const trackProgress = interpolate(frame, [8, 52], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const count = Math.max(1, data.milestones.length);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '84px 96px 120px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          opacity: titleSpring,
          transform: `translateY(${interpolate(titleSpring, [0, 1], [16, 0]).toFixed(1)}px)`,
        }}
      >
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
          CHRONOLOGY
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.display,
            fontWeight: 800,
            fontSize: 54,
            lineHeight: 1.08,
            color: BRAND.colors.cream,
          }}
        >
          {data.heading}
        </div>
      </div>

      <div style={{ position: 'relative', marginTop: 48, flex: 1, display: 'flex', alignItems: 'center' }}>
        {/* Base Rail */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '36%',
            height: 3,
            backgroundColor: BRAND.colors.border,
          }}
        />
        {/* Active Signal Fill */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: `${(trackProgress * 100).toFixed(2)}%`,
            top: '36%',
            height: 3,
            backgroundColor: BRAND.colors.orange,
          }}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
            gap: 28,
            width: '100%',
            alignItems: 'start',
          }}
        >
          {data.milestones.map((item, idx) => {
            const cardSpring = useEditorialSpring(14 + idx * 12, 18, 110);
            const isHighlighted = item.highlight || data.activeIndex === idx;
            return (
              <div
                key={`${item.year}-${idx}`}
                style={{
                  opacity: cardSpring,
                  transform: `translateY(${interpolate(cardSpring, [0, 1], [24, 0]).toFixed(1)}px)`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}
              >
                <div
                  style={{
                    fontFamily: BRAND.fonts.mono,
                    fontWeight: 600,
                    fontSize: 32,
                    color: isHighlighted ? BRAND.colors.orange : BRAND.colors.teal,
                  }}
                >
                  {item.year}
                </div>

                <div
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    backgroundColor: isHighlighted ? BRAND.colors.orange : BRAND.colors.navy,
                    border: `3px solid ${isHighlighted ? BRAND.colors.cream : BRAND.colors.teal}`,
                  }}
                />

                <div
                  style={{
                    backgroundColor: isHighlighted ? BRAND.colors.cream : 'rgba(36, 52, 77, 0.85)',
                    color: isHighlighted ? BRAND.colors.ink : BRAND.colors.cream,
                    border: `1px solid ${isHighlighted ? BRAND.colors.cream : BRAND.colors.border}`,
                    borderRadius: 10,
                    padding: '22px 24px',
                    minHeight: 170,
                  }}
                >
                  <div
                    style={{
                      fontFamily: BRAND.fonts.display,
                      fontWeight: 800,
                      fontSize: 22,
                      lineHeight: 1.25,
                      marginBottom: 10,
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      fontFamily: BRAND.fonts.body,
                      fontSize: 17,
                      lineHeight: 1.45,
                      color: isHighlighted ? '#2B3A4E' : BRAND.colors.muted,
                    }}
                  >
                    {item.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../remotion/src/theme';
import { useEditorialSpring } from '../../animations';
import { StudioPolishLayer } from './StudioOverlays';

export type StudioEditStyle =
  | 'wide_to_closeup_cut'
  | 'closeup_zoom_out_reveal'
  | 'split_photo_and_dossier'
  | 'archival_ken_burns';

export interface DocumentaryEditSceneProps {
  photoPublicPath: string; // e.g. "archival/boeing_727_jet.jpg"
  editStyle: StudioEditStyle;
  focalX?: number; // 0..100 percentage for close-up anchor
  focalY?: number; // 0..100 percentage for close-up anchor
  kicker: string;
  headline: string;
  bodyCallout?: string;
  evidenceTags?: Array<{ label: string; value: string }>;
  photoCredit?: string;
  stamp?: string;
}

/**
 * Professional Studio Documentary Edit Component:
 * Combines real archival internet photography with multi-beat editor camera cuts
 * (wide establishing -> tight macro close-up -> zoom-out reveal) and floating
 * paper-cream / midnight-navy editorial callouts.
 */
export const DocumentaryEditScene: React.FC<DocumentaryEditSceneProps> = ({
  photoPublicPath,
  editStyle,
  focalX = 50,
  focalY = 45,
  kicker,
  headline,
  bodyCallout,
  evidenceTags = [],
  photoCredit,
  stamp,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const safeDur = Math.max(60, durationInFrames);

  const cardSpring = useEditorialSpring(8, 18, 105);
  const stampSpring = useEditorialSpring(22, 13, 150);

  // Multi-beat editor camera choreography
  let scale = 1.05;
  let tx = 0;
  let ty = 0;
  let showInspectionReticle = false;

  if (editStyle === 'wide_to_closeup_cut') {
    // Beat 1 (0..42%): Wide establishing push-in
    // Beat 2 (42%..78%): Hard studio cut to tight 1.38x close-up on focal point + reticle
    // Beat 3 (78%..100%): Smooth zoom-out release
    const cut1 = Math.floor(safeDur * 0.42);
    const cut2 = Math.floor(safeDur * 0.78);
    if (frame < cut1) {
      scale = interpolate(frame, [0, cut1], [1.02, 1.12], { easing: Easing.out(Easing.quad) });
    } else if (frame < cut2) {
      scale = interpolate(frame, [cut1, cut2], [1.34, 1.44], { easing: Easing.out(Easing.cubic) });
      tx = (50 - focalX) * 6;
      ty = (50 - focalY) * 4;
      showInspectionReticle = true;
    } else {
      scale = interpolate(frame, [cut2, safeDur], [1.24, 1.08], { easing: Easing.inOut(Easing.cubic) });
      tx = interpolate(frame, [cut2, safeDur], [(50 - focalX) * 3, 0]);
      ty = interpolate(frame, [cut2, safeDur], [(50 - focalY) * 2, 0]);
    }
  } else if (editStyle === 'closeup_zoom_out_reveal') {
    // Starts tight macro close-up (1.42x) and smoothly pulls back to 1.04x wide frame
    scale = interpolate(frame, [0, safeDur], [1.42, 1.04], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    tx = interpolate(frame, [0, safeDur], [(50 - focalX) * 4.5, 0]);
    ty = interpolate(frame, [0, safeDur], [(50 - focalY) * 3, 0]);
    showInspectionReticle = frame < safeDur * 0.45;
  } else {
    // Smooth editorial Ken Burns push-in + subtle horizontal pan
    scale = interpolate(frame, [0, safeDur], [1.04, 1.16], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    tx = interpolate(frame, [0, safeDur], [-18, 18]);
  }

  const isSplit = editStyle === 'split_photo_and_dossier';

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.navy, overflow: 'hidden' }}>
      {/* Real Archival Photography Layer */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: isSplit ? '58%' : '100%',
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile(photoPublicPath)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transformOrigin: `${focalX}% ${focalY}%`,
            transform: `scale(${scale.toFixed(4)}) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`,
            filter: 'contrast(1.12) saturate(0.76) brightness(0.76)',
          }}
        />
        <StudioPolishLayer intensity="dramatic" />

        {/* Studio Close-Up Target Reticle during macro cut */}
        {showInspectionReticle && (
          <svg
            viewBox="0 0 1920 1080"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
          >
            <g
              transform={`translate(${(focalX / 100) * 1920}, ${(focalY / 100) * 1080})`}
              opacity={0.85}
            >
              <circle r={92} fill="none" stroke={BRAND.colors.orange} strokeWidth={2.5} strokeDasharray="10 8" />
              <line x1={-120} y1={0} x2={-75} y2={0} stroke={BRAND.colors.cream} strokeWidth={2} />
              <line x1={75} y1={0} x2={120} y2={0} stroke={BRAND.colors.cream} strokeWidth={2} />
              <line x1={0} y1={-120} x2={0} y2={-75} stroke={BRAND.colors.cream} strokeWidth={2} />
              <line x1={0} y1={75} x2={0} y2={120} stroke={BRAND.colors.cream} strokeWidth={2} />
            </g>
          </svg>
        )}
      </div>

      {/* Editorial Panel / Floating Archival Overlay */}
      {isSplit ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            width: '44%',
            backgroundColor: BRAND.colors.navy,
            borderLeft: `2px solid ${BRAND.colors.border}`,
            padding: '106px 64px 116px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              opacity: cardSpring,
              transform: `translateY(${interpolate(cardSpring, [0, 1], [18, 0]).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: BRAND.fonts.mono,
                fontSize: 16,
                fontWeight: 600,
                letterSpacing: '0.14em',
                color: BRAND.colors.orange,
                marginBottom: 12,
              }}
            >
              {kicker}
            </div>
            <div
              style={{
                fontFamily: BRAND.fonts.display,
                fontWeight: 800,
                fontSize: 48,
                lineHeight: 1.08,
                color: BRAND.colors.cream,
              }}
            >
              {headline}
            </div>
            {bodyCallout && (
              <div
                style={{
                  marginTop: 18,
                  fontFamily: BRAND.fonts.body,
                  fontSize: 22,
                  lineHeight: 1.45,
                  color: BRAND.colors.muted,
                }}
              >
                {bodyCallout}
              </div>
            )}
          </div>

          {evidenceTags.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 24 }}>
              {evidenceTags.map((tag, idx) => {
                const rowS = useEditorialSpring(14 + idx * 8);
                return (
                  <div
                    key={tag.label}
                    style={{
                      opacity: rowS,
                      backgroundColor: BRAND.colors.cream,
                      color: BRAND.colors.ink,
                      borderRadius: 6,
                      padding: '14px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <span style={{ fontFamily: BRAND.fonts.mono, fontSize: 13, fontWeight: 700, color: BRAND.colors.orange }}>
                      {tag.label}
                    </span>
                    <span style={{ fontFamily: BRAND.fonts.body, fontSize: 19, fontWeight: 600 }}>
                      {tag.value}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Full-Bleed Cinema Documentary Overlay (Bottom-Left Editorial Card) */
        <div
          style={{
            position: 'absolute',
            left: 76,
            bottom: 112,
            maxWidth: 960,
            opacity: cardSpring,
            transform: `translateY(${interpolate(cardSpring, [0, 1], [22, 0]).toFixed(1)}px)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
            <span
              style={{
                backgroundColor: BRAND.colors.orange,
                color: BRAND.colors.navy,
                fontFamily: BRAND.fonts.mono,
                fontSize: 14,
                fontWeight: 700,
                padding: '5px 12px',
                borderRadius: 4,
                letterSpacing: '0.12em',
              }}
            >
              {kicker}
            </span>
            {stamp && (
              <span
                style={{
                  opacity: stampSpring,
                  border: `1.5px solid ${BRAND.colors.teal}`,
                  color: BRAND.colors.teal,
                  backgroundColor: 'rgba(16,27,45,0.8)',
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 13,
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: 4,
                  letterSpacing: '0.1em',
                }}
              >
                {stamp}
              </span>
            )}
          </div>

          <div
            style={{
              fontFamily: BRAND.fonts.display,
              fontWeight: 800,
              fontSize: 64,
              lineHeight: 1.06,
              color: BRAND.colors.cream,
              textShadow: '0 4px 24px rgba(0,0,0,0.65)',
            }}
          >
            {headline}
          </div>

          {bodyCallout && (
            <div
              style={{
                marginTop: 14,
                fontFamily: BRAND.fonts.body,
                fontSize: 25,
                lineHeight: 1.4,
                color: BRAND.colors.cream,
                opacity: 0.9,
                maxWidth: '52ch',
                textShadow: '0 2px 14px rgba(0,0,0,0.75)',
              }}
            >
              {bodyCallout}
            </div>
          )}

          {evidenceTags.length > 0 && (
            <div style={{ display: 'flex', gap: 16, marginTop: 22, flexWrap: 'wrap' }}>
              {evidenceTags.slice(0, 3).map((t) => (
                <div
                  key={t.label}
                  style={{
                    backgroundColor: 'rgba(16, 27, 45, 0.88)',
                    border: `1px solid ${BRAND.colors.border}`,
                    borderRadius: 6,
                    padding: '10px 16px',
                  }}
                >
                  <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 12, color: BRAND.colors.teal }}>{t.label}</div>
                  <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 17, fontWeight: 600, color: BRAND.colors.cream, marginTop: 2 }}>
                    {t.value}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {photoCredit && (
        <div
          style={{
            position: 'absolute',
            left: 54,
            bottom: 34,
            fontFamily: BRAND.fonts.mono,
            fontSize: 12,
            color: BRAND.colors.muted,
            opacity: 0.82,
          }}
        >
          ARCHIVAL PHOTO: {photoCredit}
        </div>
      )}
    </AbsoluteFill>
  );
};

import React from 'react';
import { Composition, Still } from 'remotion';
import { DocumentaryEpisode } from './DocumentaryEpisode';
import { CooperDocumentary, type CooperDocumentaryProps } from './CooperDocumentary';
import { CinemaThumbnail, type CinemaThumbnailProps } from '../../components/studio/CinemaThumbnail';
import { SMOKE_TEST_EPISODE_PROPS } from './sampleProps';
import { BRAND } from './theme';
import type { DocumentaryEpisodeProps } from './types';

function computeDurationInFrames(props: DocumentaryEpisodeProps): number {
  const fps = props.fps || BRAND.video.longForm.fps;
  const totalSeconds = props.scenes.reduce(
    (sum, scene) => sum + Math.max(0.5, scene.durationInSeconds),
    0
  );
  return Math.max(30, Math.round(totalSeconds * fps));
}

function computeCooperFrames(props: CooperDocumentaryProps): number {
  const fps = props.fps || BRAND.video.longForm.fps;
  const totalSeconds = props.shots.reduce(
    (sum, s) => sum + Math.max(1, s.durationInSeconds),
    0
  );
  return Math.max(30, Math.round(totalSeconds * fps));
}

const DEFAULT_COOPER_PROPS: CooperDocumentaryProps = {
  fps: 30,
  shots: [
    {
      shotNumber: 1,
      chapterNumber: 1,
      chapterTitle: '01 // COLD OPEN',
      visualType: 'night_jump',
      cameraMovement: 'ken_burns_in',
      transition: 'fade',
      onScreenText: '24 NOVEMBER 1971 — PACIFIC NORTHWEST',
      evidenceRef: 'FBI Official History',
      durationInSeconds: 5,
      sceneData: {
        mode: 'stair_deploy',
        altitude: '10,000 FT',
        airspeed: '~200 KTS',
        headline: 'AFT AIRSTAIR UNLOCKED',
        sublabel: 'NORTHWEST ORIENT FLIGHT 305 // 24 NOV 1971',
      },
    },
  ],
};

const DEFAULT_CINEMA_THUMB: CinemaThumbnailProps = {
  backgroundPublicPath: 'thumbnails/ai_bg_concept1.jpg',
  topWord: 'HE',
  bottomWord: 'VANISHED',
  accentSlash: true,
  scrimStrength: 0.48,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DocumentaryEpisode-16x9"
        component={DocumentaryEpisode}
        durationInFrames={computeDurationInFrames(SMOKE_TEST_EPISODE_PROPS)}
        fps={BRAND.video.longForm.fps}
        width={BRAND.video.longForm.width}
        height={BRAND.video.longForm.height}
        defaultProps={SMOKE_TEST_EPISODE_PROPS}
        calculateMetadata={({ props }) => ({
          durationInFrames: computeDurationInFrames(props),
          fps: props.fps || BRAND.video.longForm.fps,
          width: BRAND.video.longForm.width,
          height: BRAND.video.longForm.height,
        })}
      />

      <Composition
        id="DocumentaryShort-9x16"
        component={DocumentaryEpisode}
        durationInFrames={computeDurationInFrames(SMOKE_TEST_EPISODE_PROPS)}
        fps={BRAND.video.short.fps}
        width={BRAND.video.short.width}
        height={BRAND.video.short.height}
        defaultProps={{ ...SMOKE_TEST_EPISODE_PROPS, format: 'short' }}
        calculateMetadata={({ props }) => ({
          durationInFrames: computeDurationInFrames(props),
          fps: props.fps || BRAND.video.short.fps,
          width: BRAND.video.short.width,
          height: BRAND.video.short.height,
        })}
      />

      <Composition
        id="CooperDocumentary-16x9"
        component={CooperDocumentary}
        durationInFrames={computeCooperFrames(DEFAULT_COOPER_PROPS)}
        fps={BRAND.video.longForm.fps}
        width={BRAND.video.longForm.width}
        height={BRAND.video.longForm.height}
        defaultProps={DEFAULT_COOPER_PROPS}
        calculateMetadata={({ props }) => ({
          durationInFrames: computeCooperFrames(props),
          fps: props.fps || BRAND.video.longForm.fps,
          width: BRAND.video.longForm.width,
          height: BRAND.video.longForm.height,
        })}
      />

      {/* Sole Official Thumbnail Compositor: AI Key Art + Studio Typography */}
      <Still
        id="CinemaThumbnail"
        component={CinemaThumbnail}
        width={BRAND.thumbnail.width}
        height={BRAND.thumbnail.height}
        defaultProps={DEFAULT_CINEMA_THUMB}
      />
    </>
  );
};

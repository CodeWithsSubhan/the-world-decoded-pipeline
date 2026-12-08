import React from 'react';
import { AbsoluteFill, Audio, Sequence, useVideoConfig } from 'remotion';
import { EditorialBackdrop } from '../../components/EditorialBackdrop';
import { AnimatedMap } from '../../components/AnimatedMap';
import { AnimatedTimeline } from '../../components/AnimatedTimeline';
import { DataChart } from '../../components/DataChart';
import { KineticTypography } from '../../components/KineticTypography';
import { ParallaxScene } from '../../components/ParallaxScene';
import { EditorialCharacter } from '../../components/EditorialCharacter';
import { DocumentaryEditScene } from '../../components/studio/DocumentaryEditScene';
import { StudioPolishLayer, StudioWatermarkAndTimecode } from '../../components/studio/StudioOverlays';
import {
  ChannelWatermark,
  LowerThird,
  SourceCitationBadge,
  SubtitleBar,
} from '../../components/Overlays';
import { useCameraMotion, useSceneTransition } from '../../animations';
import type { DocumentaryEpisodeProps, StoryboardScene } from './types';

interface SceneRendererProps {
  scene: StoryboardScene;
  durationInFrames: number;
  showSubtitles: boolean;
}

const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  durationInFrames,
  showSubtitles,
}) => {
  const cameraStyle = useCameraMotion(scene.cameraMovement, durationInFrames);
  const transitionStyle = useSceneTransition(scene.transition ?? 'fade', durationInFrames);

  // Hybrid Real-Photo / Pre-Made Image Studio Documentary Edit Mode
  if ((scene.visualType === 'studio_photo_edit' || scene.visualType === 'premade_image') && scene.studioPhotoData) {
    return (
      <AbsoluteFill style={transitionStyle}>
        <DocumentaryEditScene {...scene.studioPhotoData} />
        <StudioWatermarkAndTimecode chapterTitle={scene.chapterTitle} />
        {scene.sourceCitation && <SourceCitationBadge source={scene.sourceCitation} />}
        {showSubtitles && scene.narration && <SubtitleBar text={scene.narration} />}
      </AbsoluteFill>
    );
  }

  const renderVisual = () => {
    switch (scene.visualType) {
      case 'map':
        return scene.mapData ? <AnimatedMap data={scene.mapData} /> : null;
      case 'timeline':
        return scene.timelineData ? <AnimatedTimeline data={scene.timelineData} /> : null;
      case 'chart':
        return scene.chartData ? <DataChart data={scene.chartData} /> : null;
      case 'parallax_illustration':
        return scene.parallaxData ? <ParallaxScene data={scene.parallaxData} /> : null;
      case 'character_scene':
        return scene.characterData ? <EditorialCharacter data={scene.characterData} /> : null;
      case 'kinetic_type':
      default:
        return (
          <KineticTypography
            data={
              scene.kineticData ?? {
                kicker: scene.chapterTitle,
                headline: scene.onScreenText ?? scene.narration.slice(0, 70),
              }
            }
          />
        );
    }
  };

  return (
    <EditorialBackdrop variant="navy" showGrid>
      <AbsoluteFill style={transitionStyle}>
        <AbsoluteFill style={cameraStyle}>{renderVisual()}</AbsoluteFill>
        <StudioPolishLayer intensity="subtle" />
        <ChannelWatermark />
        {scene.onScreenText && (
          <LowerThird label={scene.onScreenText} chapter={scene.chapterTitle} />
        )}
        {scene.sourceCitation && <SourceCitationBadge source={scene.sourceCitation} />}
        {showSubtitles && scene.narration && <SubtitleBar text={scene.narration} />}
      </AbsoluteFill>
    </EditorialBackdrop>
  );
};

export const DocumentaryEpisode: React.FC<DocumentaryEpisodeProps> = ({
  scenes,
  audioSrc,
  musicSrc,
  showSubtitles = false,
}) => {
  const { fps } = useVideoConfig();
  let currentStartFrame = 0;

  return (
    <AbsoluteFill>
      {audioSrc && <Audio src={audioSrc} volume={1} />}
      {musicSrc && <Audio src={musicSrc} volume={0.18} loop />}

      {scenes.map((scene) => {
        const durationInFrames = Math.max(15, Math.round(scene.durationInSeconds * fps));
        const from = currentStartFrame;
        currentStartFrame += durationInFrames;

        return (
          <Sequence
            key={`scene-${scene.sceneNumber}`}
            from={from}
            durationInFrames={durationInFrames}
            name={`Scene ${scene.sceneNumber}: ${scene.visualType}`}
          >
            <SceneRenderer
              scene={scene}
              durationInFrames={durationInFrames}
              showSubtitles={showSubtitles}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

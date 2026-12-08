import React from 'react';
import { AbsoluteFill, Sequence, useVideoConfig } from 'remotion';
import { EditorialBackdrop } from '../../components/EditorialBackdrop';
import { KineticTypography } from '../../components/KineticTypography';
import { AnimatedTimeline } from '../../components/AnimatedTimeline';
import { DataChart } from '../../components/DataChart';
import { EditorialCharacter } from '../../components/EditorialCharacter';
import { ChannelWatermark, LowerThird, SourceCitationBadge } from '../../components/Overlays';
import { Boeing727Diagram } from '../../components/cooper/Boeing727Diagram';
import { PacificNorthwestMap } from '../../components/cooper/PacificNorthwestMap';
import { EvidenceDossier } from '../../components/cooper/EvidenceDossier';
import { NightJumpSequence } from '../../components/cooper/NightJumpSequence';
import { RansomMoneyVisual } from '../../components/cooper/RansomMoneyVisual';
import { DocumentaryEditScene } from '../../components/studio/DocumentaryEditScene';
import { StudioPolishLayer, StudioWatermarkAndTimecode } from '../../components/studio/StudioOverlays';
import { useCameraMotion, useSceneTransition } from '../../animations';
import type { CameraMovement, SceneTransitionType } from './types';

export type CooperShot = {
  shotNumber: number;
  chapterNumber: number;
  chapterTitle: string;
  visualType:
    | 'studio_photo_edit'
    | 'night_jump'
    | 'kinetic_type'
    | 'evidence_dossier'
    | 'pnw_map'
    | 'character_scene'
    | 'boeing_727'
    | 'ransom_money'
    | 'timeline'
    | 'chart';
  cameraMovement: CameraMovement;
  transition?: SceneTransitionType;
  onScreenText?: string;
  evidenceRef?: string;
  durationInSeconds: number;
  sceneData: Record<string, any>;
};

export type CooperDocumentaryProps = {
  fps: number;
  shots: CooperShot[];
};

const CooperShotRenderer: React.FC<{ shot: CooperShot; durationInFrames: number }> = ({
  shot,
  durationInFrames,
}) => {
  const cameraStyle = useCameraMotion(shot.cameraMovement, durationInFrames);
  const transitionStyle = useSceneTransition(shot.transition ?? 'fade', durationInFrames);

  if (shot.visualType === 'studio_photo_edit') {
    const d = shot.sceneData as any;
    return (
      <AbsoluteFill style={transitionStyle}>
        <DocumentaryEditScene {...d} />
        <StudioWatermarkAndTimecode chapterTitle={shot.chapterTitle} />
        {shot.evidenceRef && <SourceCitationBadge source={shot.evidenceRef} />}
      </AbsoluteFill>
    );
  }

  const renderContent = () => {
    const d = shot.sceneData as any;
    switch (shot.visualType) {
      case 'night_jump':
        return <NightJumpSequence {...d} />;
      case 'boeing_727':
        return <Boeing727Diagram {...d} />;
      case 'pnw_map':
        return <PacificNorthwestMap {...d} />;
      case 'evidence_dossier':
        return <EvidenceDossier {...d} />;
      case 'ransom_money':
        return <RansomMoneyVisual {...d} />;
      case 'timeline':
        return <AnimatedTimeline data={d} />;
      case 'chart':
        return <DataChart data={d} />;
      case 'character_scene':
        return <EditorialCharacter data={d} />;
      case 'kinetic_type':
      default:
        return <KineticTypography data={d} />;
    }
  };

  return (
    <EditorialBackdrop variant="navy" showGrid={shot.visualType !== 'night_jump'}>
      <AbsoluteFill style={transitionStyle}>
        <AbsoluteFill style={cameraStyle}>{renderContent()}</AbsoluteFill>
        <StudioPolishLayer intensity="subtle" />
        <ChannelWatermark />
        {shot.onScreenText && (
          <LowerThird label={shot.onScreenText} chapter={shot.chapterTitle} />
        )}
        {shot.evidenceRef && <SourceCitationBadge source={shot.evidenceRef} />}
      </AbsoluteFill>
    </EditorialBackdrop>
  );
};

export const CooperDocumentary: React.FC<CooperDocumentaryProps> = ({ shots }) => {
  const { fps } = useVideoConfig();
  let cursor = 0;

  return (
    <AbsoluteFill>
      {shots.map((shot) => {
        const frames = Math.max(30, Math.round(shot.durationInSeconds * fps));
        const from = cursor;
        cursor += frames;
        return (
          <Sequence
            key={`shot-${shot.shotNumber}`}
            from={from}
            durationInFrames={frames}
            name={`Shot ${shot.shotNumber}: ${shot.visualType}`}
          >
            <CooperShotRenderer shot={shot} durationInFrames={frames} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

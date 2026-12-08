import type { CSSProperties } from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { CameraMovement, SceneTransitionType } from '../remotion/src/types';

export function useEditorialSpring(delayFrames = 0, damping = 18, stiffness = 110): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: {
      damping,
      stiffness,
      mass: 0.9,
    },
  });
}

export function useCameraMotion(
  movement: CameraMovement,
  durationInFrames: number
): CSSProperties {
  const frame = useCurrentFrame();
  const safeDuration = Math.max(1, durationInFrames);
  const progress = interpolate(frame, [0, safeDuration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  switch (movement) {
    case 'ken_burns_in': {
      const scale = interpolate(progress, [0, 1], [1.0, 1.07]);
      const tx = interpolate(progress, [0, 1], [0, -14]);
      return { transform: `scale(${scale.toFixed(4)}) translate3d(${tx.toFixed(1)}px, 0, 0)` };
    }
    case 'ken_burns_out': {
      const scale = interpolate(progress, [0, 1], [1.08, 1.0]);
      const ty = interpolate(progress, [0, 1], [-10, 0]);
      return { transform: `scale(${scale.toFixed(4)}) translate3d(0, ${ty.toFixed(1)}px, 0)` };
    }
    case 'pan_left': {
      const tx = interpolate(progress, [0, 1], [24, -24]);
      return { transform: `scale(1.04) translate3d(${tx.toFixed(1)}px, 0, 0)` };
    }
    case 'pan_right': {
      const tx = interpolate(progress, [0, 1], [-24, 24]);
      return { transform: `scale(1.04) translate3d(${tx.toFixed(1)}px, 0, 0)` };
    }
    case 'zoom_focus': {
      const scale = interpolate(progress, [0, 1], [0.98, 1.05]);
      return { transform: `scale(${scale.toFixed(4)})` };
    }
    case 'static_parallax':
    default: {
      const ty = interpolate(progress, [0, 1], [6, -6]);
      return { transform: `translate3d(0, ${ty.toFixed(1)}px, 0)` };
    }
  }
}

export function useSceneTransition(
  transition: SceneTransitionType = 'fade',
  durationInFrames: number
): CSSProperties {
  const frame = useCurrentFrame();
  const fadeFrames = Math.min(12, Math.floor(durationInFrames / 4));
  const outStart = Math.max(fadeFrames, durationInFrames - fadeFrames);

  if (transition === 'editorial_cut') {
    return { opacity: 1 };
  }

  const enter = interpolate(frame, [0, fadeFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const exit = interpolate(frame, [outStart, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  const opacity = Math.min(enter, exit);

  if (transition === 'slide_up') {
    const y = interpolate(enter, [0, 1], [28, 0]);
    return { opacity, transform: `translate3d(0, ${y.toFixed(1)}px, 0)` };
  }

  if (transition === 'wipe_left') {
    const clipRight = interpolate(enter, [0, 1], [100, 0]);
    return {
      opacity: exit,
      clipPath: `inset(0 ${clipRight.toFixed(1)}% 0 0)`,
    };
  }

  return { opacity };
}

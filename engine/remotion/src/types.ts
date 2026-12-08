export type CameraMovement =
  | 'ken_burns_in'
  | 'ken_burns_out'
  | 'pan_left'
  | 'pan_right'
  | 'zoom_focus'
  | 'static_parallax';

export type SceneTransitionType = 'fade' | 'slide_up' | 'wipe_left' | 'editorial_cut';

export type VisualSceneType =
  | 'studio_photo_edit'
  | 'premade_image'
  | 'kinetic_type'
  | 'map'
  | 'timeline'
  | 'chart'
  | 'parallax_illustration'
  | 'character_scene';

export interface StudioPhotoPayload {
  photoPublicPath: string;
  editStyle:
    | 'wide_to_closeup_cut'
    | 'closeup_zoom_out_reveal'
    | 'split_photo_and_dossier'
    | 'archival_ken_burns';
  focalX?: number;
  focalY?: number;
  kicker: string;
  headline: string;
  bodyCallout?: string;
  evidenceTags?: Array<{ label: string; value: string }>;
  photoCredit?: string;
  stamp?: string;
}

export interface MapPin {
  id: string;
  label: string;
  x: number; // 0..1000 SVG coordinate space
  y: number; // 0..500 SVG coordinate space
  coordinates?: string;
  highlight?: boolean;
}

export interface MapRoute {
  fromId: string;
  toId: string;
  label?: string;
  dashed?: boolean;
}

export interface MapPayload {
  regionTitle: string;
  subtitle?: string;
  pins: MapPin[];
  routes?: MapRoute[];
  source?: string;
}

export interface TimelineMilestone {
  year: string;
  title: string;
  detail: string;
  highlight?: boolean;
}

export interface TimelinePayload {
  heading: string;
  milestones: TimelineMilestone[];
  activeIndex?: number;
  source?: string;
}

export interface ChartDatum {
  label: string;
  value: number;
  unit?: string;
  highlight?: boolean;
}

export interface ChartPayload {
  title: string;
  subtitle?: string;
  chartType: 'bar' | 'line';
  data: ChartDatum[];
  maxValue?: number;
  source?: string;
}

export interface KineticPayload {
  kicker?: string;
  headline: string;
  subheadline?: string;
  quoteAttribution?: string;
  align?: 'left' | 'center';
}

export interface ParallaxPayload {
  title: string;
  caption?: string;
  imageSrc?: string;
  archivalStamp?: string;
  source?: string;
}

export interface CharacterActor {
  id: string;
  role: 'investigator' | 'diplomat' | 'scientist' | 'analyst' | 'citizen';
  label: string;
  xPercent: number; // 15..85
  accent?: 'signal' | 'teal' | 'cream';
}

export interface CharacterScenePayload {
  heading: string;
  locationTag?: string;
  actors: CharacterActor[];
  dialogueCallout?: string;
}

export interface StoryboardScene {
  sceneNumber: number;
  chapterTitle?: string;
  narration: string;
  visualType: VisualSceneType;
  cameraMovement: CameraMovement;
  transition?: SceneTransitionType;
  onScreenText?: string;
  sourceCitation?: string;
  durationInSeconds: number;
  mapData?: MapPayload;
  timelineData?: TimelinePayload;
  chartData?: ChartPayload;
  kineticData?: KineticPayload;
  parallaxData?: ParallaxPayload;
  characterData?: CharacterScenePayload;
  studioPhotoData?: StudioPhotoPayload;
}

export type DocumentaryEpisodeProps = {
  episodeId: string;
  title: string;
  category: string;
  format: 'long_form' | 'short';
  fps: number;
  audioSrc?: string;
  musicSrc?: string;
  scenes: StoryboardScene[];
  showSubtitles?: boolean;
};

export type ThumbnailProps = {
  headline: string;
  kicker?: string;
  accentLabel?: string;
  visualMotif: 'map_focus' | 'data_spike' | 'dossier_split';
  backgroundImageSrc?: string;
  statCallout?: string;
};

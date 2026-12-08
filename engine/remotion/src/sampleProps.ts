import type { DocumentaryEpisodeProps, ThumbnailProps } from './types';

export const SMOKE_TEST_EPISODE_PROPS: DocumentaryEpisodeProps = {
  episodeId: '_smoke-test',
  title: 'The Subsea Cables Carrying 98% of Global Data',
  category: 'Science and technology',
  format: 'long_form',
  fps: 30,
  showSubtitles: false,
  scenes: [
    {
      sceneNumber: 1,
      chapterTitle: 'CHAPTER 01',
      narration: 'Beneath the Atlantic floor, hair-thin glass fibres carry nearly every international message.',
      visualType: 'kinetic_type',
      cameraMovement: 'ken_burns_in',
      transition: 'fade',
      onScreenText: 'The Hidden Backbone of the Modern World',
      sourceCitation: 'TeleGeography Submarine Cable Map',
      durationInSeconds: 2.5,
      kineticData: {
        kicker: 'THE WORLD DECODED // INFRASTRUCTURE',
        headline: '98% of International Data Travels Underwater',
        subheadline: 'Over 550 active subsea fibre cables link continents across the ocean floor.',
      },
    },
    {
      sceneNumber: 2,
      chapterTitle: 'CHAPTER 02',
      narration: 'From Cornwall in the United Kingdom to New York, transatlantic corridors anchor global finance.',
      visualType: 'map',
      cameraMovement: 'pan_right',
      transition: 'fade',
      onScreenText: 'North Atlantic Fibre Corridor',
      sourceCitation: 'International Cable Protection Committee',
      durationInSeconds: 2.5,
      mapData: {
        regionTitle: 'Transatlantic Data Corridors',
        subtitle: 'Primary high-capacity landing stations between North America and Europe',
        pins: [
          { id: 'nyc', label: 'New York', x: 255, y: 175, coordinates: '40.71 N, 74.00 W', highlight: true },
          { id: 'bude', label: 'Bude, UK', x: 468, y: 145, coordinates: '50.83 N, 4.54 W', highlight: true },
          { id: 'marseille', label: 'Marseille', x: 505, y: 175, coordinates: '43.30 N, 5.37 E' },
        ],
        routes: [
          { fromId: 'nyc', toId: 'bude', label: '5,580 KM' },
          { fromId: 'bude', toId: 'marseille', dashed: true },
        ],
      },
    },
    {
      sceneNumber: 3,
      chapterTitle: 'CHAPTER 03',
      narration: 'In less than two centuries, transoceanic capacity scaled from words per minute to terabits per second.',
      visualType: 'timeline',
      cameraMovement: 'static_parallax',
      transition: 'slide_up',
      onScreenText: 'Evolution of Undersea Communications',
      sourceCitation: 'Atlantic Cable Archive',
      durationInSeconds: 2.5,
      timelineData: {
        heading: 'From Telegraph Wire to Optical Fibre',
        activeIndex: 2,
        milestones: [
          { year: '1858', title: 'First Transatlantic Cable', detail: 'Copper telegraph links Ireland and Newfoundland.' },
          { year: '1988', title: 'TAT-8 Fibre Optic', detail: 'First transatlantic optical fibre system enters service.' },
          { year: '2024', title: '250+ Tbps Systems', detail: 'Modern multi-pair cables power global cloud traffic.', highlight: true },
        ],
      },
    },
    {
      sceneNumber: 4,
      chapterTitle: 'CHAPTER 04',
      narration: 'Bandwidth demand has climbed steeply across every major intercontinental route.',
      visualType: 'chart',
      cameraMovement: 'zoom_focus',
      transition: 'fade',
      onScreenText: 'International Bandwidth Growth',
      sourceCitation: 'TeleGeography Global Bandwidth Research',
      durationInSeconds: 2.5,
      chartData: {
        title: 'Lit Subsea Capacity Index',
        subtitle: 'Relative intercontinental capacity growth (Index: 2016 = 100)',
        chartType: 'bar',
        data: [
          { label: '2016', value: 100 },
          { label: '2019', value: 245 },
          { label: '2022', value: 520 },
          { label: '2025', value: 890, highlight: true },
        ],
      },
    },
  ],
};

export const SMOKE_TEST_THUMBNAIL_PROPS: ThumbnailProps = {
  kicker: 'THE WORLD DECODED',
  headline: 'THE HIDDEN OCEAN GRID',
  accentLabel: '98% OF GLOBAL DATA',
  statCallout: '550+ CABLES',
  visualMotif: 'map_focus',
};

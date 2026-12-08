import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const epDir = path.join(rootDir, 'episodes', 'ep-001-db-cooper');

const timestamps = JSON.parse(
  fs.readFileSync(path.join(epDir, 'narration', 'timestamps.json'), 'utf8')
);
const sources = JSON.parse(
  fs.readFileSync(path.join(epDir, 'research', 'sources.json'), 'utf8')
);

function formatChapterTime(sec) {
  const total = Math.max(0, Math.floor(sec));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const titleOptions = [
  'The Man Who Hijacked a Plane and Vanished',
  'D. B. Cooper: The Only Unsolved Hijacking in US History',
  'How One Man Vanished From a Boeing 727 at 10,000 Feet',
  'The 1971 Flight 305 Mystery: Inside the FBI Search for D. B. Cooper',
  '24 November 1971: The True Story Behind the D. B. Cooper Disappearance',
];

const selectedTitle = titleOptions[0];

const chapterLines = timestamps.chapters.map(
  (ch) => `${formatChapterTime(ch.startSec)} ${ch.title}`
);

const sourceLines = sources.map((s) => `- ${s.title} (${s.publisher}): ${s.url}`);

const description = [
  'On the evening of 24 November 1971, a quietly spoken passenger calling himself Dan Cooper boarded Northwest Orient Airlines Flight 305 from Portland to Seattle. Hours later, he had $200,000 in twenty-dollar notes, four parachutes, and the rear airstair of a Boeing 727 open above a freezing Pacific Northwest storm. He stepped into the dark and was never seen again.',
  '',
  'In this episode of The World Decoded, we separate verified FBI records from decades of speculation—examining how the press error created the name "D. B. Cooper", how the Seattle ransom exchange unfolded, what happened on the second flight south, why $5,800 in confirmed ransom bills surfaced on the Columbia River in 1980, and why the FBI redirected resources away from Operation NORJAK in 2016.',
  '',
  'What you will learn:',
  '- How commercial aviation security operated in 1971',
  '- Why Cooper requested four parachutes and exact Boeing 727 flight parameters',
  '- What physical evidence remained aboard registration N467US',
  '- The competing theories surrounding Tena Bar and whether Cooper survived',
  '',
  'CHAPTERS:',
  ...chapterLines,
  '',
  'SOURCES & ARCHIVAL REFERENCES:',
  ...sourceLines,
  '',
  'THE WORLD DECODED',
  'Complex stories. Real events. Clearly explained.',
  'Subscribe for verified, fact-checked documentary investigations into history, mysteries, geopolitics, science, and global affairs.',
].join('\n');

const tags = [
  'DB Cooper',
  'D. B. Cooper',
  'Dan Cooper',
  'Northwest Orient Flight 305',
  'Boeing 727 hijacking',
  'unsolved mysteries',
  'aviation history',
  'FBI NORJAK',
  'Tena Bar',
  '1971 hijacking',
  'history documentary',
  'The World Decoded',
];

const metadata = {
  episodeId: 'ep-001-db-cooper',
  selectedTitle,
  titleOptions,
  description,
  tags,
  categoryId: '27',
  categoryName: 'Education (Documentary)',
  defaultLanguage: 'en-GB',
  defaultAudioLanguage: 'en-GB',
  privacyStatus: 'private',
  suggestedPlaylist: 'Mysteries and Investigations',
  chapters: timestamps.chapters.map((ch) => ({
    timestamp: formatChapterTime(ch.startSec),
    startSec: ch.startSec,
    title: ch.title,
  })),
  totalDurationSec: timestamps.totalDurationSec,
  assets: {
    videoPath: 'episodes/ep-001-db-cooper/output/episode.mp4',
    thumbnailPath: 'episodes/ep-001-db-cooper/thumbnail/thumbnail.jpg',
    subtitlesPath: 'episodes/ep-001-db-cooper/subtitles/episode.srt',
    narrationPath: 'episodes/ep-001-db-cooper/narration/master_narration.wav',
  },
  sources,
  validation: {
    titleChars: selectedTitle.length,
    titleWithinLimit: selectedTitle.length <= 100,
    descriptionChars: description.length,
    descriptionWithinLimit: description.length <= 5000,
    tagsChars: tags.join(',').length,
    tagsWithinLimit: tags.join(',').length <= 500,
  },
};

fs.writeFileSync(
  path.join(epDir, 'metadata', 'metadata.json'),
  `${JSON.stringify(metadata, null, 2)}\n`,
  'utf8'
);
fs.writeFileSync(
  path.join(epDir, 'metadata', 'youtube_description.txt'),
  `${selectedTitle}\n\n${description}\n`,
  'utf8'
);

const thumbReport = {
  episodeId: 'ep-001-db-cooper',
  selected: 'option_3.jpg',
  savedAs: 'thumbnail.jpg',
  dimensions: '1280x720',
  aspectRatio: '16:9',
  candidates: [
    {
      file: 'option_1.jpg',
      concept: 'Classic cool-teal moonlit Boeing 727 rear airstair with suited silhouette and descending parachute ("1971 // BOEING 727")',
      clarityScore: 90,
      hierarchyScore: 91,
      relevanceScore: 94,
    },
    {
      file: 'option_2.jpg',
      concept: 'Reframed split composition highlighting ransom amount ("$200,000 // NEVER FOUND") alongside airstair silhouette',
      clarityScore: 89,
      hierarchyScore: 88,
      relevanceScore: 92,
    },
    {
      file: 'option_3.jpg',
      concept: 'High-contrast Signal Orange warm atmospheric glow behind Boeing 727 tail, larger crisp descending parachute, bold "HE VANISHED" + "FLIGHT 305 // 10,000 FT"',
      clarityScore: 96,
      hierarchyScore: 95,
      relevanceScore: 97,
      selectedReason: 'Strongest figure-ground contrast on mobile screens; warm Signal Orange glow anchors focal tension around the rear airstair and parachute.',
    },
  ],
};

fs.writeFileSync(
  path.join(epDir, 'thumbnail', 'report.json'),
  `${JSON.stringify(thumbReport, null, 2)}\n`,
  'utf8'
);

console.log(JSON.stringify({ ok: true, validation: metadata.validation, chapters: metadata.chapters.length }, null, 2));

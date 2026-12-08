import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchEpisodeArchivalMedia } from '../services/media-sourcing/fetch-archival-media.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const epVisualsDir = path.join(rootDir, 'episodes', 'ep-001-db-cooper', 'visuals', 'archival');
const remotionPublicDir = path.join(rootDir, 'engine', 'remotion', 'public', 'archival');

const queries = [
  { id: 'boeing_727_jet', query: 'Boeing 727 airliner' },
  { id: 'pacific_nw_forest', query: 'Pacific Northwest misty pine forest mountains' },
  { id: 'columbia_river', query: 'Columbia River gorge Washington Oregon' },
  { id: 'airport_tarmac_night', query: 'commercial airport runway night airplane' },
  { id: 'cockpit_instruments', query: 'vintage airplane cockpit instruments' },
  { id: 'us_dollar_bills', query: 'twenty dollar bills US currency stack' },
  { id: 'parachute_sky', query: 'parachute descent clouds sky' },
  { id: 'fbi_building', query: 'FBI headquarters Washington DC building' },
  { id: 'fighter_jet_interceptor', query: 'Air Force fighter jet interceptor flight' },
  { id: 'vintage_newspaper_archive', query: 'vintage newspaper microfilm archive investigation' },
];

const results = await fetchEpisodeArchivalMedia({
  queries,
  episodeVisualsDir: epVisualsDir,
  remotionPublicDir,
});

console.log(JSON.stringify({ fetched: results.length, totalQueries: queries.length }, null, 2));

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const epDir = path.join(rootDir, 'episodes', 'ep-001-db-cooper');
const sbPath = path.join(epDir, 'storyboard', 'storyboard.json');
const manifestPath = path.join(epDir, 'visuals', 'archival', 'media_manifest.json');

const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
const media = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const creditById = new Map(media.items.map((m) => [m.id, `${m.artist} (${m.license})`]));

// Map key documentary shots to real internet archival photography with studio multi-cut camera choreography
// while keeping coded maps, Boeing 727 diagrams, timelines, charts, and night-jump graphics interleaved!
const studioPhotoUpgrades = {
  2: {
    photoPublicPath: 'archival/boeing_727_jet.jpg',
    editStyle: 'closeup_zoom_out_reveal',
    focalX: 52,
    focalY: 46,
    kicker: 'THE WORLD DECODED // INVESTIGATION',
    headline: 'The Man Who Hijacked a Plane and Vanished',
    bodyCallout: 'A quiet passenger in a dark suit triggered a 45-year federal manhunt.',
    stamp: 'UNSOLVED SINCE 1971',
    photoCredit: creditById.get('boeing_727_jet'),
  },
  5: {
    photoPublicPath: 'archival/airport_tarmac_night.jpg',
    editStyle: 'split_photo_and_dossier',
    focalX: 48,
    focalY: 50,
    kicker: 'PASSENGER MANIFEST // NW 305',
    headline: 'Boarding Record: Dan Cooper',
    bodyCallout: 'Paid $20 cash at Portland International Airport — no photo ID required in 1971.',
    evidenceTags: [
      { label: 'ALIAS GIVEN', value: 'Dan Cooper (Row 18, Rear Cabin)' },
      { label: 'ROUTE', value: 'Portland (PDX) -> Seattle-Tacoma (SEA)' },
      { label: 'ATTIRE', value: 'Dark suit, white shirt, black clip-on tie, attaché case' },
    ],
    photoCredit: creditById.get('airport_tarmac_night'),
  },
  8: {
    photoPublicPath: 'archival/cockpit_instruments.jpg',
    editStyle: 'wide_to_closeup_cut',
    focalX: 54,
    focalY: 48,
    kicker: 'IN-FLIGHT ALERT // 2:50 P.M. PST',
    headline: 'A Folded Note & A Briefcase',
    bodyCallout: 'Moments after take-off, Cooper told flight attendant Florence Schaffner he had a bomb.',
    evidenceTags: [
      { label: 'EVIDENCE', value: 'Red cylinders & wires glimpsed inside case' },
      { label: 'STATUS', value: 'Live explosive vs. prop never proven' },
    ],
    stamp: 'WITNESS RECORD',
    photoCredit: creditById.get('cockpit_instruments'),
  },
  9: {
    photoPublicPath: 'archival/us_dollar_bills.jpg',
    editStyle: 'split_photo_and_dossier',
    focalX: 50,
    focalY: 50,
    kicker: 'RANSOM SPECIFICATION // 1971',
    headline: '$200,000 + Four Parachutes',
    bodyCallout: '10,000 twenty-dollar Federal Reserve notes microfilmed by FBI Seattle agents.',
    evidenceTags: [
      { label: 'CASH TOTAL', value: '$200,000 in $20 notes (~21 lbs)' },
      { label: 'GEAR', value: '2 Main Parachutes + 2 Front Reserves' },
      { label: 'TACTIC', value: '4 chutes implied a possible hostage jump' },
    ],
    photoCredit: creditById.get('us_dollar_bills'),
  },
  11: {
    photoPublicPath: 'archival/airport_tarmac_night.jpg',
    editStyle: 'wide_to_closeup_cut',
    focalX: 58,
    focalY: 52,
    kicker: 'SEATTLE-TACOMA // 5:39 P.M.',
    headline: '36 Passengers Released Safely',
    bodyCallout: 'Cabin lights dimmed on an isolated tarmac while cash and parachutes were handed aboard.',
    stamp: 'EXCHANGE COMPLETE',
    photoCredit: creditById.get('airport_tarmac_night'),
  },
  14: {
    photoPublicPath: 'archival/fighter_jet_interceptor.jpg',
    editStyle: 'closeup_zoom_out_reveal',
    focalX: 48,
    focalY: 45,
    kicker: 'AIR FORCE PURSUIT // VICTOR 23',
    headline: 'Shadowed in Freezing Darkness',
    bodyCallout: 'Supersonic F-106 interceptors had to weave in S-turns behind the slow-moving 727.',
    evidenceTags: [
      { label: 'VISIBILITY', value: 'Heavy rain & thick cloud deck' },
      { label: 'RESULT', value: 'No fighter pilot witnessed the jump' },
    ],
    photoCredit: creditById.get('fighter_jet_interceptor'),
  },
  16: {
    photoPublicPath: 'archival/parachute_sky.jpg',
    editStyle: 'wide_to_closeup_cut',
    focalX: 50,
    focalY: 42,
    kicker: 'APPROX. 8:11–8:13 P.M. PST',
    headline: 'The Pressure Bump',
    bodyCallout: 'The rear airstair unlocked, the tail pitched upward — and only silence answered the intercom.',
    stamp: '10,000 FT // ~200 KTS',
    photoCredit: creditById.get('parachute_sky'),
  },
  20: {
    photoPublicPath: 'archival/fbi_building.jpg',
    editStyle: 'split_photo_and_dossier',
    focalX: 50,
    focalY: 44,
    kicker: 'OPERATION NORJAK // 1971–2016',
    headline: '45 Years. 1,000+ Suspects.',
    bodyCallout: 'Serial numbers of all 10,000 ransom bills were circulated worldwide — zero ever appeared in banks.',
    evidenceTags: [
      { label: 'DURATION', value: '45 Years of Active Investigation' },
      { label: 'LEADS', value: 'Over 1,000 Serious Suspects Investigated' },
      { label: 'VAULT FILES', value: '60+ Official FBI Record Volumes' },
    ],
    photoCredit: creditById.get('fbi_building'),
  },
  22: {
    photoPublicPath: 'archival/columbia_river.jpg',
    editStyle: 'closeup_zoom_out_reveal',
    focalX: 46,
    focalY: 54,
    kicker: '10 FEBRUARY 1980 // TENA BAR',
    headline: 'Discovery on the Columbia River',
    bodyCallout: 'Eight-year-old Brian Ingram uncovered three decaying bundles of $20 notes buried in river sand.',
    stamp: '$5,800 SERIAL MATCH',
    photoCredit: creditById.get('columbia_river'),
  },
  26: {
    photoPublicPath: 'archival/columbia_river.jpg',
    editStyle: 'split_photo_and_dossier',
    focalX: 52,
    focalY: 48,
    kicker: 'HYPOTHESIS 01 // FATALITY',
    headline: 'Why the FBI Doubted Survival',
    bodyCallout: 'Sub-zero windchill, dense evergreen wilderness, business attire, and $194,200 never spent.',
    evidenceTags: [
      { label: 'CONDITIONS', value: 'Heavy rain, freezing altitude, pitch darkness' },
      { label: 'EQUIPMENT', value: 'Loafers, suit, non-steerable military canopy' },
      { label: 'VERDICT', value: 'Unproven — no remains were ever found' },
    ],
    photoCredit: creditById.get('columbia_river'),
  },
  28: {
    photoPublicPath: 'archival/fbi_building.jpg',
    editStyle: 'wide_to_closeup_cut',
    focalX: 50,
    focalY: 46,
    kicker: '12 JULY 2016 // FBI SEATTLE',
    headline: 'Active Investigation Suspended',
    bodyCallout: 'After 45 years, the FBI redirected resources while keeping physical evidence archived.',
    stamp: 'CASE ARCHIVED',
    photoCredit: creditById.get('fbi_building'),
  },
};

let upgradedCount = 0;
for (const shot of sb.shots) {
  if (studioPhotoUpgrades[shot.shotNumber]) {
    shot.visualType = 'studio_photo_edit';
    shot.sceneData = studioPhotoUpgrades[shot.shotNumber];
    upgradedCount += 1;
  }
}

fs.writeFileSync(sbPath, `${JSON.stringify(sb, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ ok: true, upgradedShotsToRealPhotoStudioEdit: upgradedCount, totalShots: sb.shots.length }, null, 2));

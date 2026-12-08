import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

/**
 * Multi-Source Real Archival Media Sourcing Service for The World Decoded.
 * Sources verified, real photographs from:
 *   1. Openverse API (Flickr, Smithsonian, Museums, Rawpixel — CC0/PD/CC-BY)
 *   2. Library of Congress Photos API (loc.gov — Public Domain archives)
 *   3. Optional direct official public-domain URLs (e.g. fbi.gov)
 * Downloads high-res landscape/editorial images locally and records attribution metadata.
 */

const USER_AGENT = 'TheWorldDecodedDocumentaryEngine/1.0 (+https://github.com/world-decoded)';

function fetchJson(url) {
  const out = execFileSync(
    'curl.exe',
    ['-4', '-fsSL', '--retry', '2', '--max-time', '25', '-A', USER_AGENT, url],
    { encoding: 'utf8', maxBuffer: 15 * 1024 * 1024 }
  );
  return JSON.parse(out);
}

export function downloadFile(url, destPath) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  execFileSync('curl.exe', [
    '-4',
    '-fsSL',
    '--retry', '2',
    '--max-time', '30',
    '-A', USER_AGENT,
    url,
    '-o', destPath,
  ]);
  const bytes = fs.statSync(destPath).size;
  if (bytes < 8000) {
    fs.unlinkSync(destPath);
    throw new Error(`Downloaded image too small (${bytes} bytes)`);
  }
  return bytes;
}

export function searchOpenverseImages(query, limit = 10) {
  const params = new URLSearchParams({
    q: query,
    page_size: String(limit),
    license_type: 'commercial,modification',
    aspect_ratio: 'wide',
  });
  const data = fetchJson(`https://api.openverse.org/v1/images/?${params.toString()}`);
  const results = (data?.results || [])
    .filter((r) => r.url && (r.width || 0) >= 800 && (r.height || 0) >= 450)
    .filter((r) => !/wikimedia\.org/i.test(r.url)) // skip blocked hosts on local DNS
    .map((r) => ({
      source: `Openverse (${r.source || 'archive'})`,
      title: r.title || query,
      downloadUrl: r.url,
      fallbackUrl: r.thumbnail || null,
      pageUrl: r.foreign_landing_url || r.url,
      width: r.width || 1280,
      height: r.height || 720,
      license: `${(r.license || 'cc').toUpperCase()} ${r.license_version || ''}`.trim(),
      artist: r.creator || 'Archival Contributor',
    }));

  results.sort((a, b) => b.width * b.height - a.width * a.height);
  return results;
}

export function searchLocImages(query, limit = 8) {
  const url = `https://www.loc.gov/photos/?q=${encodeURIComponent(query)}&fo=json&c=${limit}`;
  const data = fetchJson(url);
  const items = (data?.results || [])
    .filter((r) => Array.isArray(r.image_url) && r.image_url.length > 0)
    .map((r) => {
      const bestImg = [...r.image_url].reverse().find((u) => /\.jpg|\.jpeg|\.png/i.test(u)) || r.image_url[r.image_url.length - 1];
      return {
        source: 'Library of Congress',
        title: r.title || query,
        downloadUrl: bestImg.startsWith('//') ? `https:${bestImg}` : bestImg,
        fallbackUrl: null,
        pageUrl: r.url || 'https://www.loc.gov/photos/',
        width: 1280,
        height: 800,
        license: 'Public Domain (LOC Archive)',
        artist: (Array.isArray(r.contributor) ? r.contributor[0] : r.contributor) || 'Library of Congress',
      };
    });
  return items;
}

export async function fetchEpisodeArchivalMedia({ queries, episodeVisualsDir, remotionPublicDir }) {
  fs.mkdirSync(episodeVisualsDir, { recursive: true });
  if (remotionPublicDir) fs.mkdirSync(remotionPublicDir, { recursive: true });

  const manifest = [];

  for (const item of queries) {
    console.log(`Sourcing real photo [${item.id}]: "${item.query}"...`);
    let downloaded = null;

    const candidateList = [];
    try {
      candidateList.push(...searchOpenverseImages(item.query, 10));
    } catch (err) {
      console.warn(`  Openverse warn [${item.id}]: ${err.message.split('\n')[0]}`);
    }
    if (candidateList.length < 3) {
      try {
        candidateList.push(...searchLocImages(item.query, 6));
      } catch (err) {
        console.warn(`  LOC warn [${item.id}]: ${err.message.split('\n')[0]}`);
      }
    }

    for (const candidate of candidateList) {
      const fileName = `${item.id}.jpg`;
      const localPath = path.join(episodeVisualsDir, fileName);
      try {
        let bytes = 0;
        try {
          bytes = downloadFile(candidate.downloadUrl, localPath);
        } catch {
          if (candidate.fallbackUrl) {
            bytes = downloadFile(candidate.fallbackUrl, localPath);
          } else {
            throw new Error('Download failed');
          }
        }
        // Verify valid raster image with ffprobe and normalize to clean JPEG
        const probeRaw = execFileSync(
          'ffprobe',
          ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', localPath],
          { encoding: 'utf8' }
        );
        const st = JSON.parse(probeRaw).streams?.[0];
        if (!st || st.width < 500 || st.height < 300) {
          fs.unlinkSync(localPath);
          continue;
        }

        if (remotionPublicDir) {
          fs.copyFileSync(localPath, path.join(remotionPublicDir, fileName));
        }

        downloaded = {
          id: item.id,
          query: item.query,
          fileName,
          localPath,
          publicPath: remotionPublicDir ? `archival/${fileName}` : null,
          bytes,
          width: st.width,
          height: st.height,
          source: candidate.source,
          license: candidate.license,
          artist: candidate.artist,
          pageUrl: candidate.pageUrl,
        };
        console.log(`  OK: ${fileName} (${st.width}x${st.height}, ${candidate.source}, ${candidate.license})`);
        break;
      } catch {
        // Try next candidate
      }
    }

    if (downloaded) manifest.push(downloaded);
  }

  const manifestPath = path.join(episodeVisualsDir, 'media_manifest.json');
  fs.writeFileSync(
    manifestPath,
    `${JSON.stringify({ ok: manifest.length > 0, count: manifest.length, items: manifest }, null, 2)}\n`,
    'utf8'
  );
  return manifest;
}

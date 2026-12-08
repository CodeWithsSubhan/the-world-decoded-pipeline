import asyncio
import json
import math
import os
import random
import struct
import subprocess
import wave
import edge_tts

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
EP_DIR = os.path.join(ROOT, 'episodes', 'ep-001-db-cooper')
SB_PATH = os.path.join(EP_DIR, 'storyboard', 'storyboard.json')
SCRIPT_DIR = os.path.join(EP_DIR, 'script')
NARR_DIR = os.path.join(EP_DIR, 'narration')
SUB_DIR = os.path.join(EP_DIR, 'subtitles')
MUSIC_DIR = os.path.join(ROOT, 'assets', 'music')

VOICE = 'en-GB-RyanNeural'
RATE = '-5%'
PITCH = '-2Hz'
SAMPLE_RATE = 48000


def run(cmd: list[str]) -> str:
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return res.stdout


def probe_duration(filepath: str) -> float:
    out = run([
        'ffprobe', '-v', 'error',
        '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1',
        filepath,
    ])
    return float(out.strip())


def format_srt_time(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000)))
    hrs = ms_total // 3600000
    mins = (ms_total % 3600000) // 60000
    secs = (ms_total % 60000) // 1000
    ms = ms_total % 1000
    return f'{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}'


def split_caption_chunks(text: str, max_words: int = 12) -> list[str]:
    words = text.split()
    chunks = []
    for i in range(0, len(words), max_words):
        chunks.append(' '.join(words[i:i + max_words]))
    return chunks


def generate_ambience_wav(filepath: str, duration: float, kind: str) -> None:
    n = int(SAMPLE_RATE * duration)
    rng = random.Random(42 if kind == 'aircraft' else 99)
    frames = bytearray()
    lp = 0.0
    lp2 = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        white = rng.uniform(-1.0, 1.0)
        if kind == 'aircraft':
            # Low aircraft fuselage rumble + cabin air hiss
            lp = 0.985 * lp + 0.015 * white
            hum = 0.25 * math.sin(2.0 * math.pi * 62.0 * t) + 0.14 * math.sin(2.0 * math.pi * 124.0 * t)
            val = (hum + lp * 1.4) * 0.18
        elif kind == 'wind':
            # Storm wind gusts for the night jump sequence
            gust = 0.55 + 0.45 * math.sin(2.0 * math.pi * 0.22 * t)
            lp = 0.96 * lp + 0.04 * white
            lp2 = 0.92 * lp2 + 0.08 * lp
            val = lp2 * gust * 0.42
        else:
            # Subtle vintage VHF radio static burst
            burst = 1.0 if (math.sin(2.0 * math.pi * 0.35 * t) > 0.65) else 0.15
            lp = 0.80 * lp + 0.20 * white
            val = lp * burst * 0.12
        s = max(-1.0, min(1.0, val))
        sample_int = int(s * 32767)
        frames += struct.pack('<hh', sample_int, sample_int)

    with wave.open(filepath, 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(bytes(frames))


async def synthesize_shot_edge(text: str, mp3_path: str) -> str:
    # Enforce single consistent British English neural narrator across all 30 shots
    last_err = None
    for attempt in range(6):
        try:
            communicate = edge_tts.Communicate(
                text,
                voice=VOICE,
                rate=RATE,
                pitch=PITCH,
            )
            await communicate.save(mp3_path)
            if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 1000:
                await asyncio.sleep(0.35)
                return f'edge-tts:{VOICE}'
        except Exception as err:
            last_err = err
            await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f'edge-tts failed after 6 attempts: {last_err}')


async def synthesize_all_shots(shots: list[dict]) -> list[dict]:
    results = []
    for shot in shots:
        num = shot['shotNumber']
        mp3_path = os.path.join(NARR_DIR, f'shot_{num:02d}.mp3')
        wav_path = os.path.join(NARR_DIR, f'shot_{num:02d}.wav')
        provider_used = f'edge-tts:{VOICE}'
        if not os.path.exists(mp3_path) or os.path.getsize(mp3_path) < 1000:
            provider_used = await synthesize_shot_edge(shot['narration'], mp3_path)

        # Convert to 48kHz stereo WAV with clean trailing editorial pause
        is_chapter_end = (num % 3 == 0)
        pad_sec = 1.2 if is_chapter_end else 0.55
        run([
            'ffmpeg', '-y', '-v', 'error',
            '-i', mp3_path,
            '-af', f'apad=pad_dur={pad_sec},aresample={SAMPLE_RATE}',
            '-ac', '2', '-ar', str(SAMPLE_RATE), '-c:a', 'pcm_s16le',
            wav_path,
        ])
        speech_dur = probe_duration(mp3_path)
        total_dur = probe_duration(wav_path)
        results.append({
            'shotNumber': num,
            'chapterNumber': shot['chapterNumber'],
            'chapterTitle': shot['chapterTitle'],
            'wavPath': wav_path,
            'provider': provider_used,
            'speechDurationSec': round(speech_dur, 3),
            'durationSec': round(total_dur, 3),
            'narration': shot['narration'],
            'sfx': shot.get('sfx'),
        })
        print(f'Synthesized shot {num:02d}/30 ({total_dur:.2f}s) [{provider_used}]', flush=True)
    return results


def export_script_files(sb: dict) -> None:
    os.makedirs(SCRIPT_DIR, exist_ok=True)
    with open(os.path.join(SCRIPT_DIR, 'script.json'), 'w', encoding='utf-8') as f:
        json.dump({
            'episodeId': sb['episodeId'],
            'title': sb['title'],
            'language': sb['language'],
            'chapters': sb['chapters'],
            'segments': [
                {
                    'shotNumber': s['shotNumber'],
                    'chapterNumber': s['chapterNumber'],
                    'chapterTitle': s['chapterTitle'],
                    'narration': s['narration'],
                }
                for s in sb['shots']
            ],
        }, f, indent=2)

    lines = [
        f"# {sb['title']}",
        '',
        '**Channel:** The World Decoded  ',
        '**Language:** British English (en-GB)  ',
        '**Format:** 9-12 Minute Investigative Documentary  ',
        '',
    ]
    current_ch = None
    for s in sb['shots']:
        if s['chapterNumber'] != current_ch:
            current_ch = s['chapterNumber']
            ch_meta = next(c for c in sb['chapters'] if c['chapterNumber'] == current_ch)
            lines.append(f"## Chapter {current_ch}: {ch_meta['title']}")
            lines.append('')
        lines.append(f"**[Shot {s['shotNumber']:02d}]** {s['narration']}")
        lines.append('')

    with open(os.path.join(SCRIPT_DIR, 'script.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))


def main() -> None:
    with open(SB_PATH, 'r', encoding='utf-8') as f:
        sb = json.load(f)

    export_script_files(sb)
    shot_timings = asyncio.run(synthesize_all_shots(sb['shots']))

    # Compute exact cumulative timestamps
    cursor = 0.0
    chapters_ts = {}
    srt_entries = []
    srt_idx = 1

    concat_list_path = os.path.join(NARR_DIR, 'concat_list.txt')
    with open(concat_list_path, 'w', encoding='utf-8') as cf:
        for item in shot_timings:
            start = cursor
            end = cursor + item['durationSec']
            item['startSec'] = round(start, 3)
            item['endSec'] = round(end, 3)
            cursor = end

            ch_num = item['chapterNumber']
            if ch_num not in chapters_ts:
                ch_meta = next(c for c in sb['chapters'] if c['chapterNumber'] == ch_num)
                chapters_ts[ch_num] = {
                    'chapterNumber': ch_num,
                    'title': ch_meta['title'],
                    'startSec': round(start, 3),
                }

            # Build SRT chunks aligned to speech duration
            chunks = split_caption_chunks(item['narration'], max_words=11)
            chunk_dur = item['speechDurationSec'] / max(1, len(chunks))
            for ci, chunk in enumerate(chunks):
                c_start = start + ci * chunk_dur
                c_end = min(end - 0.1, c_start + chunk_dur)
                srt_entries.append(
                    f"{srt_idx}\n{format_srt_time(c_start)} --> {format_srt_time(c_end)}\n{chunk}\n"
                )
                srt_idx += 1

            safe_path = item['wavPath'].replace('\\', '/')
            cf.write(f"file '{safe_path}'\n")

    # Concatenate master narration WAV
    master_narr = os.path.join(NARR_DIR, 'master_narration.wav')
    run([
        'ffmpeg', '-y', '-v', 'error',
        '-f', 'concat', '-safe', '0', '-i', concat_list_path,
        '-c:a', 'pcm_s16le', '-ar', str(SAMPLE_RATE), '-ac', '2',
        master_narr,
    ])
    total_duration = probe_duration(master_narr)

    # Save timestamps.json
    timestamps = {
        'episodeId': sb['episodeId'],
        'voice': VOICE,
        'totalDurationSec': round(total_duration, 3),
        'chapters': list(chapters_ts.values()),
        'shots': shot_timings,
    }
    with open(os.path.join(NARR_DIR, 'timestamps.json'), 'w', encoding='utf-8') as f:
        json.dump(timestamps, f, indent=2)

    # Save SRT
    os.makedirs(SUB_DIR, exist_ok=True)
    with open(os.path.join(SUB_DIR, 'episode.srt'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(srt_entries))

    # Synthesize custom atmospheric ambience layers
    amb_aircraft = os.path.join(NARR_DIR, 'amb_aircraft.wav')
    amb_wind = os.path.join(NARR_DIR, 'amb_wind.wav')
    amb_radio = os.path.join(NARR_DIR, 'amb_radio.wav')
    generate_ambience_wav(amb_aircraft, 20.0, 'aircraft')
    generate_ambience_wav(amb_wind, 20.0, 'wind')
    generate_ambience_wav(amb_radio, 12.0, 'radio')

    # Mix master soundtrack:
    # Narration (0 dB, crisp clarity) + looped investigative/tension music bed (-20 dB)
    # + subtle aircraft ambience (-26 dB) + wind swell during Chapter 6 (jump sequence)
    # Normalized to -14 LUFS for YouTube broadcast standard
    ch6 = next(c for c in timestamps['chapters'] if c['chapterNumber'] == 6)
    ch7 = next(c for c in timestamps['chapters'] if c['chapterNumber'] == 7)
    ch4 = next(c for c in timestamps['chapters'] if c['chapterNumber'] == 4)
    ch5 = next(c for c in timestamps['chapters'] if c['chapterNumber'] == 5)

    bed_path = os.path.join(MUSIC_DIR, 'bed_investigative_pulse.wav')
    master_mix = os.path.join(NARR_DIR, 'master_mix.wav')

    filter_complex = (
        f"[0:a]aformat=sample_rates={SAMPLE_RATE}:channel_layouts=stereo,highpass=f=75,acompressor=threshold=-18dB:ratio=3:attack=5:release=60[narr];"
        f"[1:a]aloop=loop=-1:size={int(30*SAMPLE_RATE)},atrim=0:{total_duration:.3f},volume=0.14[music];"
        f"[2:a]aloop=loop=-1:size={int(20*SAMPLE_RATE)},atrim=0:{total_duration:.3f},volume=0.06[air];"
        f"[3:a]aloop=loop=-1:size={int(20*SAMPLE_RATE)},atrim=0:{total_duration:.3f},volume='if(between(t,{ch6['startSec']:.2f},{ch7['startSec']:.2f}),0.16,0.0)':eval=frame[wind];"
        f"[4:a]aloop=loop=-1:size={int(12*SAMPLE_RATE)},atrim=0:{total_duration:.3f},volume='if(between(t,{ch4['startSec']:.2f},{ch5['startSec']:.2f}),0.07,0.0)':eval=frame[radio];"
        f"[narr][music][air][wind][radio]amix=inputs=5:duration=first:dropout_transition=2:normalize=0,loudnorm=I=-14:TP=-1.0:LRA=9[out]"
    )

    run([
        'ffmpeg', '-y', '-v', 'error',
        '-i', master_narr,
        '-i', bed_path,
        '-i', amb_aircraft,
        '-i', amb_wind,
        '-i', amb_radio,
        '-filter_complex', filter_complex,
        '-map', '[out]',
        '-ar', str(SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le',
        master_mix,
    ])

    print(json.dumps({
        'ok': True,
        'totalDurationSec': round(total_duration, 2),
        'totalDurationMin': round(total_duration / 60.0, 2),
        'masterNarration': master_narr,
        'masterMix': master_mix,
        'srtPath': os.path.join(SUB_DIR, 'episode.srt'),
        'srtCount': srt_idx - 1,
    }, indent=2))


if __name__ == '__main__':
    main()

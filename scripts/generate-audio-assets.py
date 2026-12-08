import json
import math
import os
import struct
import wave

SAMPLE_RATE = 48000
ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MUSIC_DIR = os.path.join(ROOT_DIR, 'assets', 'music')
os.makedirs(MUSIC_DIR, exist_ok=True)


def write_stereo_wav(filepath: str, left: list[float], right: list[float]) -> None:
    n = min(len(left), len(right))
    peak = max(1e-6, max(max(abs(x) for x in left[:n]), max(abs(x) for x in right[:n])))
    scale = min(1.0, 0.82 / peak)
    frames = bytearray()
    for i in range(n):
        l_val = max(-1.0, min(1.0, left[i] * scale))
        r_val = max(-1.0, min(1.0, right[i] * scale))
        frames += struct.pack('<hh', int(l_val * 32767), int(r_val * 32767))
    with wave.open(filepath, 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(bytes(frames))


def soft_loop_envelope(t: float, duration: float, fade: float = 0.8) -> float:
    if t < fade:
        return 0.5 - 0.5 * math.cos(math.pi * t / fade)
    if t > duration - fade:
        return 0.5 - 0.5 * math.cos(math.pi * (duration - t) / fade)
    return 1.0


def generate_bed(
    filename: str,
    duration: float,
    root_hz: float,
    chord_ratios: list[float],
    pulse_hz: float,
    bpm_arp: float,
) -> dict:
    n = int(SAMPLE_RATE * duration)
    left = [0.0] * n
    right = [0.0] * n
    arp_step_sec = 60.0 / bpm_arp

    for i in range(n):
        t = i / SAMPLE_RATE
        env = soft_loop_envelope(t, duration, fade=1.2)
        swell = 0.72 + 0.28 * math.sin(2.0 * math.pi * pulse_hz * t)

        # Warm sub-bass foundation
        sub = 0.32 * math.sin(2.0 * math.pi * root_hz * t)
        sub += 0.12 * math.sin(2.0 * math.pi * (root_hz * 2.0) * t)

        # Detuned stereo ambient pad chord
        pad_l = 0.0
        pad_r = 0.0
        for idx, ratio in enumerate(chord_ratios):
            freq = root_hz * 2.0 * ratio
            detune = 0.25 + idx * 0.12
            pad_l += (0.14 / len(chord_ratios)) * math.sin(2.0 * math.pi * (freq - detune) * t)
            pad_r += (0.14 / len(chord_ratios)) * math.sin(2.0 * math.pi * (freq + detune) * t)

        # Subtle documentary rhythmic plucks (investigative pulse)
        step_idx = int(t / arp_step_sec)
        step_t = t - step_idx * arp_step_sec
        pluck_env = math.exp(-step_t * 11.0)
        note_ratio = chord_ratios[step_idx % len(chord_ratios)]
        pluck_freq = root_hz * 4.0 * note_ratio
        pluck = 0.08 * pluck_env * math.sin(2.0 * math.pi * pluck_freq * t)
        pan = 0.5 + 0.25 * math.sin(step_idx * 1.1)

        l_sample = (sub + pad_l * swell + pluck * (1.0 - pan)) * env
        r_sample = (sub + pad_r * swell + pluck * pan) * env
        left[i] = l_sample * 0.55
        right[i] = r_sample * 0.55

    out_path = os.path.join(MUSIC_DIR, filename)
    write_stereo_wav(out_path, left, right)
    return {
        'file': filename,
        'type': 'music_bed',
        'durationSec': duration,
        'sampleRate': SAMPLE_RATE,
        'channels': 2,
        'license': 'Original Procedural Synthesis (Royalty-Free / CC0)',
    }


def generate_sfx_transition(filename: str) -> dict:
    duration = 0.85
    n = int(SAMPLE_RATE * duration)
    left = [0.0] * n
    right = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.sin(math.pi * t / duration) ** 1.6
        freq = 110.0 + 190.0 * (t / duration)
        val = 0.35 * env * math.sin(2.0 * math.pi * freq * t)
        val += 0.14 * env * math.sin(2.0 * math.pi * (freq * 1.5) * t)
        left[i] = val * (1.0 - 0.15 * (t / duration))
        right[i] = val * (0.85 + 0.15 * (t / duration))
    write_stereo_wav(os.path.join(MUSIC_DIR, filename), left, right)
    return {'file': filename, 'type': 'sfx', 'durationSec': duration, 'sampleRate': SAMPLE_RATE, 'channels': 2}


def generate_sfx_data_reveal(filename: str) -> dict:
    duration = 0.55
    n = int(SAMPLE_RATE * duration)
    left = [0.0] * n
    right = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 9.5) * min(1.0, t / 0.008)
        tone = 0.45 * math.sin(2.0 * math.pi * 660.0 * t) + 0.2 * math.sin(2.0 * math.pi * 990.0 * t)
        left[i] = tone * env
        right[i] = tone * env
    write_stereo_wav(os.path.join(MUSIC_DIR, filename), left, right)
    return {'file': filename, 'type': 'sfx', 'durationSec': duration, 'sampleRate': SAMPLE_RATE, 'channels': 2}


def generate_sfx_timeline_tick(filename: str) -> dict:
    duration = 0.18
    n = int(SAMPLE_RATE * duration)
    left = [0.0] * n
    right = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 42.0) * min(1.0, t / 0.002)
        val = 0.5 * math.sin(2.0 * math.pi * 1240.0 * t) + 0.25 * math.sin(2.0 * math.pi * 420.0 * t)
        left[i] = val * env
        right[i] = val * env
    write_stereo_wav(os.path.join(MUSIC_DIR, filename), left, right)
    return {'file': filename, 'type': 'sfx', 'durationSec': duration, 'sampleRate': SAMPLE_RATE, 'channels': 2}


def generate_sfx_dossier_stamp(filename: str) -> dict:
    duration = 0.35
    n = int(SAMPLE_RATE * duration)
    left = [0.0] * n
    right = [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 18.0) * min(1.0, t / 0.004)
        freq = 145.0 * math.exp(-t * 7.0) + 48.0
        val = 0.65 * math.sin(2.0 * math.pi * freq * t)
        left[i] = val * env
        right[i] = val * env
    write_stereo_wav(os.path.join(MUSIC_DIR, filename), left, right)
    return {'file': filename, 'type': 'sfx', 'durationSec': duration, 'sampleRate': SAMPLE_RATE, 'channels': 2}


def main() -> None:
    manifest = {
        'generatedAt': '2026-12-09',
        'assets': [
            generate_bed('bed_investigative_pulse.wav', 30.0, 73.42, [1.0, 1.189, 1.498, 1.782], 0.1, 108.0),
            generate_bed('bed_historical_elegy.wav', 30.0, 55.0, [1.0, 1.189, 1.498, 2.0], 0.067, 76.0),
            generate_bed('bed_geopolitics_tension.wav', 30.0, 65.41, [1.0, 1.189, 1.498, 1.587], 0.133, 120.0),
            generate_sfx_transition('sfx_chapter_transition.wav'),
            generate_sfx_data_reveal('sfx_data_reveal.wav'),
            generate_sfx_timeline_tick('sfx_timeline_tick.wav'),
            generate_sfx_dossier_stamp('sfx_dossier_stamp.wav'),
        ],
    }
    with open(os.path.join(MUSIC_DIR, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(manifest, f, indent=2)
    print(json.dumps({'ok': True, 'count': len(manifest['assets']), 'dir': MUSIC_DIR}))


if __name__ == '__main__':
    main()

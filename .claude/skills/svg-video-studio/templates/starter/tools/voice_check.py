"""Quality check for a generated voice line BEFORE it goes into a video.

Usage:
  python tools/voice_check.py public/voice-line.mp3 "Cho con được điểm 10!"

Prints duration, where speech starts/ends, the number of energy peaks (~syllables), each
peak's time (use them as lip-sync word timings), and warnings when the take looks wrong:
  - many more peaks than the line has syllables  -> the voice probably read extra text aloud
    (for example a stage direction like "(giọng run run)" or "[whispering]")
  - loud right at the end                         -> the take was cut off
  - very long silence at the start                -> trim or offset it in the timeline
Vietnamese: one syllable = one space-separated word, so the expected count is easy.
Needs ffmpeg on PATH and numpy.
"""
import re
import subprocess
import sys

import numpy as np

SR = 16000


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def main(path, line):
    x = load(path)
    dur = len(x) / SR
    hop = int(0.01 * SR)
    frames = len(x) // hop
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(frames)])
    db = 20 * np.log10(rms + 1e-9)
    thr = db.max() - 30
    voiced = np.where(db > thr)[0]
    start, end = (voiced[0] * 0.01, voiced[-1] * 0.01) if len(voiced) else (0, 0)
    sm = np.convolve(db, np.ones(5) / 5, mode='same')
    peaks = [i for i in range(2, frames - 2)
             if sm[i] > thr + 8 and sm[i] == sm[i - 2:i + 3].max() and (i == 0 or sm[i] - sm[max(0, i - 12):i].min() > 4)]
    merged = []
    for p in peaks:
        if not merged or p - merged[-1] > 9:
            merged.append(p)
    words = [w for w in re.split(r'\s+', re.sub(r'[^\w\s]', ' ', line)) if w]
    tail_db = db[-10:].mean() if frames > 10 else -99
    print(f'file: {path}')
    print(f'duration: {dur:.2f}s  speech: {start:.2f}-{end:.2f}s')
    print(f'syllables in line: {len(words)}  energy peaks: {len(merged)}')
    print('peak times (s): ' + ', '.join(f'{p * 0.01:.2f}' for p in merged))
    warn = False
    if len(words) and len(merged) > 1.5 * len(words) + 1:
        print('WARNING: far more peaks than syllables. The voice may have read extra text (stage notes?). Listen before using.')
        warn = True
    if tail_db > db.max() - 12:
        print(f'WARNING: still loud at the very end ({tail_db:.1f} dB). The take may be cut off.')
        warn = True
    if start > 0.6:
        print(f'NOTE: {start:.2f}s of silence before speech. Offset the clip by this much in the timeline.')
    if not warn:
        print('OK: no obvious problems. Still listen once before publishing.')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])

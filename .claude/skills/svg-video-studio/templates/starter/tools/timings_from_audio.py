"""Build a timings.json skeleton (scenes + captions) from a voice-over and its script.

Usage:
  python tools/timings_from_audio.py public/voiceover.mp3 voiceover.txt src/timings.json

How it works: ffmpeg silencedetect finds the pauses; the text is split into caption phrases at
. , ! ? : ; and each speech segment between pauses becomes one caption, in order.
If the number of segments and phrases differ, it still writes the file but prints both lists so
you can merge/split by hand (usually: a comma the voice didn't pause on, or a pause mid-phrase).
Scenes are left as one block: split them yourself at the caption boundaries that match the script's
scene breaks (C1, C2, ...). Needs ffmpeg on PATH.
"""
import json
import re
import subprocess
import sys


def silences(path, noise='-32dB', min_d=0.18):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', f'silencedetect=noise={noise}:d={min_d}', '-f', 'null', '-'],
                       capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', p.stderr)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', p.stderr)]
    h, m, s = re.search(r'Duration: (\d+):(\d+):([\d.]+)', p.stderr).groups()
    total = 3600 * float(h) + 60 * float(m) + float(s)
    return starts, ends, total


def main(audio, text_path, out):
    starts, ends, total = silences(audio)
    # speech segments = gaps between silences
    segs, cur = [], 0.0
    for s, e in zip(starts, ends + [total] * (len(starts) - len(ends))):
        if s - cur > 0.15:
            segs.append((round(cur, 2), round(s, 2)))
        cur = e
    if total - cur > 0.15:
        segs.append((round(cur, 2), round(total, 2)))
    with open(text_path, encoding='utf-8') as fh:
        text = ' '.join(fh.read().split())
    phrases = [p.strip() for p in re.findall(r'[^.,!?:;]+[.,!?:;]?', text) if p.strip()]
    caps = [{'text': phrases[i] if i < len(phrases) else '???', 'start': a, 'end': b} for i, (a, b) in enumerate(segs)]
    data = {'fps': 30, 'total': round(total + 1.0, 2), 'audio': 'voiceover.mp3', 'music': None,
            'scenes': [{'id': 'scene1', 'start': 0, 'end': round(total + 1.0, 2)}], 'captions': caps}
    with open(out, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    print(f'{len(segs)} speech segments, {len(phrases)} phrases, total {total:.2f}s -> {out}')
    if len(segs) != len(phrases):
        print('MISMATCH: align by hand. Segments:')
        for a, b in segs:
            print(f'  {a:6.2f}-{b:6.2f}')
        print('Phrases:')
        for p in phrases:
            print('  ' + p)


if __name__ == '__main__':
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:])

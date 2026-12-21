"""Code-synthesized sound effects and simple music beds (no paid service, no samples, no licence issues).

Usage:
  python tools/make_sfx.py tools/cues.character.json public/sfx-character.wav

The cue file is JSON:
  {"duration": 4.0, "seed": 7, "cues": [
     {"t": 0.26, "type": "step", "gain": 0.35, "pan": -0.4},
     {"t": 1.32, "type": "pop"},
     {"t": 0.0,  "type": "pad", "dur": 4.0, "root": 220, "gain": 0.12}
  ]}
  t = start time in seconds (match the scene timeline), gain = 0..1, pan = -1 (left) .. 1 (right).

Types: step, thud, pop, whoosh, impact, ding, bell, creak, riser, sparkle, pad, pluck_loop.
Needs: Python 3 + numpy (pip install numpy).
"""
import json
import sys
import wave

import numpy as np

SR = 44100


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def box(x, k):
    return np.convolve(x, np.ones(k) / k, mode='same')


def band(x, lo_k, hi_k):
    """Cheap band-pass: difference of two moving averages."""
    return box(x, lo_k) - box(x, hi_k)


def tone(f, n, phase=0.0):
    return np.sin(2 * np.pi * f * np.arange(n) / SR + phase)


# ---------- sound recipes ----------
def s_step(rng, c):
    n = int(0.09 * SR)
    slap = band(rng.standard_normal(n), 3, 14) * env(n, 0.001, 0.012)
    thud = tone(c.get('f', 120), n) * env(n, 0.002, 0.03)
    return slap * 0.8 + thud * 0.6


def s_thud(rng, c):
    n = int(0.3 * SR)
    return tone(c.get('f', 80), n) * env(n, 0.002, 0.07) + box(rng.standard_normal(n), 10) * env(n, 0.001, 0.03) * 0.8


def s_pop(rng, c):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    f = c.get('f', 520) * (1 + 1.5 * np.exp(-t * 60))  # quick downward chirp
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.03)


def s_whoosh(rng, c):
    d = c.get('dur', 0.35)
    n = int(d * SR)
    x = band(rng.standard_normal(n), 2, 25)
    return x * np.sin(np.pi * np.arange(n) / n) ** 2 * 1.5


def s_impact(rng, c):
    n = int(0.45 * SR)
    crack = band(rng.standard_normal(n), 2, 8) * env(n, 0.0005, 0.02)
    body = tone(c.get('f', 70), n) * env(n, 0.002, 0.12)
    return crack * 1.2 + body


def s_ding(rng, c):
    n = int(c.get('dur', 0.8) * SR)
    f = c.get('f', 1320)
    return (tone(f, n) + 0.4 * tone(f * 2.01, n) + 0.2 * tone(f * 3.03, n)) * env(n, 0.002, 0.18) / 1.6


def s_bell(rng, c):
    """Bronze bell: inharmonic partials, each pair slightly detuned so it 'rings'."""
    f0 = c.get('f', 392.0)
    n = int(c.get('dur', 5.0) * SR)
    t = np.arange(n) / SR
    parts = [(0.5, 0.55, 5.5), (1.0, 0.8, 4.5), (1.19, 0.45, 3.6), (1.5, 0.3, 3.0), (2.0, 0.6, 2.6),
             (2.52, 0.25, 1.8), (2.67, 0.2, 1.6), (3.01, 0.18, 1.2), (4.07, 0.12, 0.8)]
    s = np.zeros(n)
    for r, a, t60 in parts:
        dec = np.exp(-t * 6.9 / t60)
        f = f0 * r
        s += a * dec * (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * (f + 0.8 + r * 0.3) * t + 1.0))
    hit = band(rng.standard_normal(n), 2, 6) * np.exp(-t * 90) * 0.8
    return (s * np.minimum(1, t / 0.002) + hit) / 3.0


def s_creak(rng, c):
    d = c.get('dur', 0.3)
    n = int(d * SR)
    x = np.zeros(n)
    pos = 0.0
    r0, r1 = c.get('rate0', 40), c.get('rate1', 90)
    while pos < d:
        i = int(pos * SR)
        if i < n:
            x[i] = rng.uniform(0.5, 1.0)
        pos += (1 / (r0 + (r1 - r0) * pos / d)) * rng.uniform(0.8, 1.25)
    k = int(0.03 * SR)
    tt = np.arange(k) / SR
    ir = np.sin(2 * np.pi * 420 * tt) * np.exp(-tt * 160) + 0.6 * np.sin(2 * np.pi * 1150 * tt) * np.exp(-tt * 220)
    return np.convolve(x, ir)[:n] * np.hanning(n) ** 0.5


def s_riser(rng, c):
    d = c.get('dur', 1.5)
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 200 + 900 * (t / d) ** 2
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + band(rng.standard_normal(n), 2, 12) * 0.6
    return s * (t / d) ** 2


def s_sparkle(rng, c):
    n = int(0.6 * SR)
    s = np.zeros(n)
    for i in range(6):
        k = int(i * 0.07 * SR)
        m = n - k
        s[k:] += tone(1800 + 300 * i, m) * env(m, 0.001, 0.06) * 0.5
    return s


def s_pad(rng, c):
    """Soft chord drone for a music bed: root, fifth, octave, ninth, slow tremolo."""
    d = c.get('dur', 10.0)
    n = int(d * SR)
    t = np.arange(n) / SR
    root = c.get('root', 220.0)
    s = np.zeros(n)
    for r, a in [(1, 0.5), (1.5, 0.35), (2, 0.25), (2.25, 0.12)]:
        s += a * (np.sin(2 * np.pi * root * r * t) + 0.5 * np.sin(2 * np.pi * (root * r + 0.7) * t))
    s *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.25 * t)
    fade = np.minimum(1, np.minimum(t / 1.0, (d - t) / 1.5))
    return s * fade / 2.5


def s_pluck_loop(rng, c):
    """Cheerful plucked arpeggio loop (bpm, root Hz). Karplus-Strong string."""
    d = c.get('dur', 8.0)
    bpm = c.get('bpm', 110)
    root = c.get('root', 262.0)
    n = int(d * SR)
    s = np.zeros(n)
    pattern = [0, 4, 7, 12, 7, 4, 2, 7]  # semitones
    step = 60 / bpm / 2
    i = 0
    while i * step < d:
        f = root * 2 ** (pattern[i % len(pattern)] / 12)
        L = int(SR / f)
        m = int(0.6 * SR)
        buf = rng.uniform(-1, 1, L)
        out = np.zeros(m)
        for j in range(m):
            out[j] = buf[j % L]
            buf[j % L] = 0.5 * (buf[j % L] + buf[(j + 1) % L]) * 0.996
        k = int(i * step * SR)
        e = min(n, k + m)
        s[k:e] += out[: e - k] * 0.35
        i += 1
    return s


RECIPES = {
    'step': s_step, 'thud': s_thud, 'pop': s_pop, 'whoosh': s_whoosh, 'impact': s_impact, 'ding': s_ding,
    'bell': s_bell, 'creak': s_creak, 'riser': s_riser, 'sparkle': s_sparkle, 'pad': s_pad, 'pluck_loop': s_pluck_loop,
}


def main(cue_path, out_path):
    with open(cue_path, encoding='utf-8') as fh:
        spec = json.load(fh)
    dur = float(spec['duration'])
    rng = np.random.default_rng(spec.get('seed', 7))
    n = int(SR * dur)
    L = np.zeros(n)
    R = np.zeros(n)
    for c in spec['cues']:
        sig = RECIPES[c['type']](rng, c)
        i = int(c['t'] * SR)
        j = min(n, i + len(sig))
        if j <= i:
            continue
        g = c.get('gain', 0.5)
        pan = c.get('pan', 0.0)
        L[i:j] += sig[: j - i] * g * np.sqrt((1 - pan) / 2) * 1.414
        R[i:j] += sig[: j - i] * g * np.sqrt((1 + pan) / 2) * 1.414
    st = np.stack([L, R], 1)
    fade = np.ones(n)
    k = int(0.05 * SR)
    fade[:k] = np.linspace(0, 1, k)
    fade[-k:] = np.linspace(1, 0, k)
    st *= fade[:, None]
    peak = np.max(np.abs(st)) or 1.0
    st = st / peak * 0.8  # normalise to -2 dBFS peak; final loudness is set by loudnorm on the MP4
    with wave.open(out_path, 'wb') as fh:
        fh.setnchannels(2)
        fh.setsampwidth(2)
        fh.setframerate(SR)
        fh.writeframes((st * 32767).astype(np.int16).tobytes())
    print('wrote', out_path, f'{dur:.2f}s', len(spec['cues']), 'cues')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])

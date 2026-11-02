#!/usr/bin/env python3
"""Film scoring: compose a stereo soundtrack that follows a story's timeline (cue sheet).

    python3 scripts/score.py ep07        -> public/music/score_ep07.mp3

Each section has a musical "mood"; hits land exactly on story events (cuts, reveals, numbers).
Instruments are synthesized (no samples, no copyright): felt piano, string ensemble pad,
Karplus-Strong plucks, string ostinato, low drone, kick/clap/shaker, taiko hits, cymbal swells.
"""
from __future__ import annotations

import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_audio import (  # noqa: E402
    MUSIC_DIR,
    SR,
    bp_fast,
    clap,
    hat,
    hp_fast,
    kick,
    lp_fast,
    midi,
    noise,
    normalize,
    onepole_lp,
    saw,
    sine,
    t_axis,
    write_mp3,
)

rng = np.random.default_rng(2026)

# ----------------------------------------------------------------- instruments
def felt_piano(f: float, dur: float, vel: float = 0.7) -> np.ndarray:
    t = t_axis(dur)
    x = np.zeros(len(t))
    for h, a in [(1, 1.0), (2, 0.38), (3, 0.16), (4, 0.08), (5, 0.04), (7, 0.015)]:
        fh = f * h * (1 + 0.00035 * h * h)
        # two-stage decay: prompt sound + long aftersound
        env = 0.65 * np.exp(-t * (1.4 + h * 0.9)) + 0.35 * np.exp(-t * (0.35 + h * 0.18))
        x += a * np.sin(2 * np.pi * fh * t + rng.uniform(0, 6.28)) * env
    hammer = lp_fast(noise(dur), 1800) * np.exp(-t / 0.006) * 0.03
    x = (x + hammer) * np.minimum(1, t / 0.006)
    return lp_fast(x, 1200 + 2600 * vel) * vel  # "felt": softer = darker


def strings(freqs: list[float], dur: float, attack: float = 0.8, cutoff: float = 1600, vib: float = 0.004) -> tuple[np.ndarray, np.ndarray]:
    t = t_axis(dur)
    L = np.zeros(len(t))
    R = np.zeros(len(t))
    for f in freqs:
        for k, det in enumerate((-0.11, -0.04, 0.03, 0.1)):
            v = 1 + vib * np.sin(2 * np.pi * (4.8 + k * 0.4) * t + k)
            s = saw(f * 2 ** (det / 12) * v, dur)
            (L if k % 2 else R)[:] += s
    env = np.minimum(1, t / attack) * np.minimum(1, (dur - t) / max(0.3, attack * 0.8))
    n = len(freqs) * 2
    return lp_fast(L, cutoff) * env / n, lp_fast(R, cutoff) * env / n


def ks_pluck(f: float, dur: float, damp: float = 0.996) -> np.ndarray:
    n = int(dur * SR)
    N = max(2, int(SR / f))
    buf = lp_fast(rng.uniform(-1, 1, N * 4), 4000)[:N]
    out = np.empty(n)
    idx = 0
    for i in range(n):
        j = idx % N
        nxt = (idx + 1) % N
        out[i] = buf[j]
        buf[j] = damp * 0.5 * (buf[j] + buf[nxt])
        idx += 1
    return out * np.minimum(1, t_axis(dur) / 0.002)


def drone(f: float, dur: float) -> np.ndarray:
    t = t_axis(dur)
    x = sine(f, dur) * 0.7 + 0.3 * onepole_lp(saw(f, dur), 400)
    x *= 1 + 0.15 * np.sin(2 * np.pi * 0.13 * t)
    return x * np.minimum(1, t / 1.5) * np.minimum(1, (dur - t) / 1.0)


def taiko(dur: float = 1.6) -> np.ndarray:
    t = t_axis(dur)
    f = 95 * np.exp(-t * 7) + 48
    body = sine(f, dur) * np.exp(-t / 0.35)
    skin = bp_fast(noise(dur), 300, 1.2) * np.exp(-t / 0.05)
    return body + 0.5 * skin


def swell(dur: float) -> np.ndarray:
    """reverse-cymbal-like swell ending at the end of `dur`"""
    t = t_axis(dur)
    x = bp_fast(noise(dur), 5000, 0.8) * (t / dur) ** 3
    return x


def crash(dur: float = 3.0) -> np.ndarray:
    t = t_axis(dur)
    return hp_fast(noise(dur), 4000) * np.exp(-t / 0.9) * np.minimum(1, t / 0.003)


def shaker() -> np.ndarray:
    return bp_fast(noise(0.08), 7000, 1.5) * np.exp(-t_axis(0.08) / 0.02)


# ----------------------------------------------------------------- stereo helpers
class Mix:
    def __init__(self, dur: float):
        self.n = int(dur * SR)
        self.L = np.zeros(self.n + 4 * SR)
        self.R = np.zeros(self.n + 4 * SR)
        self.dry_L = np.zeros_like(self.L)
        self.dry_R = np.zeros_like(self.R)

    def add(self, x, at: float, gain: float = 1.0, pan: float = 0.0, wet: bool = True):
        if isinstance(x, tuple):
            l, r = x
        else:
            l = r = x
        i = int(at * SR)
        if i >= len(self.L):
            return
        gl = gain * np.sqrt(0.5 * (1 - pan))
        gr = gain * np.sqrt(0.5 * (1 + pan))
        tl, tr = (self.L, self.R) if wet else (self.dry_L, self.dry_R)
        j = min(len(tl), i + len(l))
        tl[i:j] += gl * l[: j - i]
        tr[i:j] += gr * r[: j - i]


def stereo_reverb(L: np.ndarray, R: np.ndarray, seconds=2.8, mix=0.35, damp=4200):
    def ir(seed):
        g = np.random.default_rng(seed)
        n = int(seconds * SR)
        h = g.normal(0, 1, n) * np.exp(-np.arange(n) / (SR * seconds / 6.0))
        h = lp_fast(h, damp)
        h[: int(0.02 * SR)] = 0
        return h / (np.sqrt(np.sum(h ** 2)) + 1e-9)

    out = []
    for x, seed in ((L, 1), (R, 2)):
        h = ir(seed)
        N = 1 << int(np.ceil(np.log2(len(x) + len(h))))
        wet = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(h, N), N)[: len(x)]
        out.append((1 - mix) * x + mix * wet)
    return out


def chord(root: int, q: str, octave: int = 0) -> list[float]:
    iv = {"m": [0, 3, 7], "M": [0, 4, 7], "M7": [0, 4, 7, 11], "m7": [0, 3, 7, 10], "sus2": [0, 2, 7], "add9": [0, 4, 7, 14]}[q]
    return [midi(root + 12 * octave + i) for i in iv]


# ----------------------------------------------------------------- cue sheets
BPM = 90
BEAT = 60 / BPM
BAR = 4 * BEAT
A, C, D, E, F, G = 57, 48, 50, 52, 53, 55  # roots (A3, C3, ...)


def score_ep07() -> np.ndarray:
    END = 77.0
    m = Mix(END)

    def piano_chord(t0, root, q, vel=0.55, arp=0.0, octave=0, pan=0.0):
        for k, f in enumerate(chord(root, q, octave)):
            m.add(felt_piano(f, 4.0, vel * (0.9 + 0.2 * rng.random())), t0 + k * arp + rng.uniform(0, 0.01), 0.5, pan + (k - 1) * 0.15)

    def arpeggio(t0, t1, prog, step, vel=0.5, octave=1, pattern=(0, 1, 2, 1)):
        t = t0
        i = 0
        while t < t1 - 0.05:
            root, q = prog[int((t - t0) // BAR) % len(prog)]
            c = chord(root, q, octave)
            f = c[pattern[i % len(pattern)] % len(c)]
            m.add(felt_piano(f, 2.5, vel * (0.85 + 0.3 * rng.random())), t, 0.42, -0.25 + 0.5 * (i % 2))
            t += step
            i += 1

    # 0-4 HOOK: dark drone, taiko, two lonely piano notes, swell into the cut
    m.add(drone(midi(33), 4.6), 0.0, 0.5)
    m.add(strings(chord(A, "m", -1), 4.4, attack=1.2, cutoff=700), 0.0, 0.35)
    m.add(taiko(), 0.25, 0.8)
    m.add(felt_piano(midi(69), 3.0, 0.5), 0.5, 0.5, 0.2)
    m.add(felt_piano(midi(64), 3.0, 0.45), 2.1, 0.5, -0.2)
    m.add(swell(1.3), 2.7, 0.1)

    # 4-10.5 NAIVE: bright, simple, a bit too happy
    prog_naive = [(C, "M"), (G, "M"), (A, "m"), (F, "M")]
    arpeggio(4.0, 10.5, prog_naive, BEAT / 2, 0.5, 1, (0, 2, 1, 2))
    for k, (root, q) in enumerate(prog_naive[:3]):
        m.add(strings(chord(root, q), BAR + 0.2, attack=0.5, cutoff=2200), 4.0 + k * BAR, 0.18)

    # 10.5-22.5 SPENDING: playful plucks + light beat, the music "drains" (filter closes, detunes)
    spend = Mix(12.0)
    prog_sp = [(C, "M"), (A, "m"), (F, "M"), (G, "M")]
    t = 0.0
    i = 0
    while t < 12.0:
        root, q = prog_sp[int(t // BAR) % 4]
        c = chord(root, q, 1)
        drift = 1 - 0.035 * max(0, (t - 6) / 6)  # pitch sags at the end
        spend.add(ks_pluck(c[(0, 2, 1, 2, 0, 1, 2, 1)[i % 8]] * drift, 0.5), t, 0.5, -0.4 + 0.8 * (i % 2))
        if i % 2 == 0:
            spend.add(kick(), t, 0.45 if i % 4 == 0 else 0.0)
        if i % 4 == 2:
            spend.add(clap(), t, 0.25)
        spend.add(shaker(), t + BEAT / 4, 0.12)
        t += BEAT / 2
        i += 1
    for k in range(5):
        root, q = prog_sp[k % 4]
        spend.add(chord_bass := sine(midi(root - 12), BAR) * np.minimum(1, t_axis(BAR) / 0.02) * np.exp(-t_axis(BAR) * 0.6), k * BAR, 0.35)
    # progressive low-pass: from open to muffled (money draining)
    sl, sr = spend.L[: int(12 * SR)], spend.R[: int(12 * SR)]
    cutoff = np.geomspace(9000, 700, len(sl))
    sl = onepole_lp(sl, cutoff)
    sr = onepole_lp(sr, cutoff)
    m.add((sl, sr), 10.5, 1.0)

    # 22.5-30 SAD: slow felt piano, minor, lots of space
    prog_sad = [(A, "m"), (F, "M"), (C, "M"), (E, "M")]
    for k, (root, q) in enumerate(prog_sad):
        t0 = 22.6 + k * 1.85
        piano_chord(t0, root, q, 0.45, arp=0.09)
        m.add(felt_piano(midi(root - 12), 3.5, 0.5), t0, 0.45)
    for k, n_ in enumerate([76, 72, 71, 69]):
        m.add(felt_piano(midi(n_), 2.5, 0.42), 23.5 + k * 1.85, 0.4, 0.2)
    m.add(strings(chord(A, "m"), 7.6, attack=2.0, cutoff=900), 22.5, 0.2)

    # 30-37 TENSION: drone + 16th string ostinato, rising, taiko on every debt step
    m.add(drone(midi(33), 7.2), 30.0, 0.55)
    t = 30.0
    i = 0
    while t < 36.9:
        prog_t = (t - 30) / 7
        note = [57, 57, 60, 57, 64, 57, 60, 59][i % 8] + (12 if prog_t > 0.6 and i % 4 == 0 else 0)
        s = onepole_lp(saw(midi(note), BEAT / 4 * 0.9), 600 + 3500 * prog_t) * np.exp(-t_axis(BEAT / 4 * 0.9) * 6)
        m.add(s, t, 0.12 + 0.18 * prog_t, -0.3 + 0.6 * (i % 2))
        t += BEAT / 4
        i += 1
    for th in [33.0, 34.2, 35.3, 36.3]:
        m.add(taiko(), th, 0.7)
    m.add(swell(1.4), 35.6, 0.13)

    # 37-43.8 SPARSE: single notes in a huge room
    for k, (n_, tt) in enumerate([(69, 37.3), (64, 38.6), (60, 39.9), (64, 41.0), (57, 41.8)]):
        m.add(felt_piano(midi(n_), 4.0, 0.42 if k < 4 else 0.6), tt, 0.5)
    m.add(strings([midi(45), midi(52)], 6.6, attack=2.5, cutoff=600), 37.0, 0.15)
    m.add(taiko(2.0), 41.8, 0.6)
    # 43.8-46.5 SILENCE (just the tail), one high note = the seed of hope
    m.add(felt_piano(midi(76), 4.0, 0.3), 45.6, 0.35, 0.3)

    # 46.5-53.5 HOPE: major motif, strings swell
    prog_h = [(C, "add9"), (G, "M"), (A, "m7"), (F, "M7")]
    arpeggio(46.6, 53.5, prog_h, BEAT / 2, 0.45, 1, (0, 1, 2, 3))
    for k, (root, q) in enumerate(prog_h[:3]):
        m.add(strings(chord(root, q), BAR + 0.4, attack=1.2, cutoff=1800), 46.5 + k * BAR, 0.22)
    for k, n_ in enumerate([72, 74, 76, 79, 76]):
        m.add(felt_piano(midi(n_), 3.0, 0.5), 47.8 + k * 1.2, 0.35, 0.15)

    # 53.5-63.5 BUILD: drums come in, ostinato, getting bigger, riser into the payoff
    prog_b = [(F, "M"), (G, "M"), (A, "m"), (C, "M")]
    t = 53.5
    i = 0
    while t < 63.45:
        p = (t - 53.5) / 10
        root, q = prog_b[int((t - 53.5) // BAR) % 4]
        c = chord(root, q, 1)
        m.add(ks_pluck(c[i % 3], 0.4, 0.994), t, 0.22 + 0.15 * p, -0.5 + (i % 2))
        if i % 2 == 0:
            m.add(kick(), t, 0.5 if (i % 4 == 0 or p > 0.45) else 0.0)
        if i % 4 == 2 and p > 0.2:
            m.add(clap(), t, 0.3)
        if p > 0.3:
            m.add(hat(), t + BEAT / 4, 0.12)
        if i % 8 == 0:
            m.add(strings(chord(root, q), BAR, attack=0.3, cutoff=1500 + 2500 * p), t, 0.16 + 0.14 * p)
            m.add(sine(midi(root - 12), BAR) * np.exp(-t_axis(BAR) * 0.5), t, 0.4)
        t += BEAT / 2
        i += 1
    m.add(swell(1.9), 61.6, 0.16)

    # 63.5-70.5 CLIMAX: warm big chord, crash, then gentle
    m.add(crash(), 63.5, 0.14)
    m.add(taiko(), 63.5, 0.6)
    for k, (root, q) in enumerate([(C, "add9"), (F, "M7"), (G, "M"), (C, "M")]):
        t0 = 63.5 + k * 1.75
        piano_chord(t0, root, q, 0.6, arp=0.06, octave=0)
        m.add(strings(chord(root, q), 2.2, attack=0.4, cutoff=2600), t0, 0.26)
        m.add(sine(midi(root - 12), 2.0) * np.exp(-t_axis(2.0) * 0.8), t0, 0.45)
    for k, n_ in enumerate([79, 77, 76, 72]):
        m.add(felt_piano(midi(n_), 3.0, 0.55), 64.2 + k * 1.6, 0.4, 0.15)

    # 70.5-77 RESOLVE
    piano_chord(70.5, C, "add9", 0.5, arp=0.12)
    m.add(strings(chord(C, "add9"), 6.5, attack=1.5, cutoff=1400), 70.5, 0.22)
    for k, n_ in enumerate([76, 74, 72]):
        m.add(felt_piano(midi(n_), 3.5, 0.45), 72.0 + k * 1.4, 0.4)
    m.add(felt_piano(midi(60), 5.0, 0.5), 75.0, 0.4)

    L, R = stereo_reverb(m.L, m.R, 3.0, 0.38)
    L = L + m.dry_L
    R = R + m.dry_R
    out = np.stack([L[: m.n], R[: m.n]], axis=1)
    # master: gentle glue + fades
    out = np.tanh(out / (np.max(np.abs(out)) + 1e-9) * 1.25) / np.tanh(1.25)
    fade_in = int(0.05 * SR)
    out[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
    return normalize(out, 0.9)


def score_ep08() -> np.ndarray:
    """Mannequin-world film (90 s): hook 0-5, payday 5-15, spending 15-31, day 18 31-39, debt 39-47,
    math 47-55 (silence after the 0 at 52.6), turning point 55-60, decision 60-66, growth 66-76,
    payoff 76-83, outro 83-90."""
    END = 90.0
    m = Mix(END)

    def piano_chord(t0, root, q, vel=0.55, arp=0.0, octave=0, pan=0.0):
        for k, f in enumerate(chord(root, q, octave)):
            m.add(felt_piano(f, 4.0, vel * (0.9 + 0.2 * rng.random())), t0 + k * arp + rng.uniform(0, 0.01), 0.5, pan + (k - 1) * 0.15)

    def arpeggio(t0, t1, prog, step, vel=0.5, octave=1, pattern=(0, 1, 2, 1)):
        t = t0
        i = 0
        while t < t1 - 0.05:
            root, q = prog[int((t - t0) // BAR) % len(prog)]
            c = chord(root, q, octave)
            m.add(felt_piano(c[pattern[i % len(pattern)] % len(c)], 2.5, vel * (0.85 + 0.3 * rng.random())), t, 0.42, -0.25 + 0.5 * (i % 2))
            t += step
            i += 1

    # HOOK 0-5
    m.add(drone(midi(33), 5.4), 0.0, 0.45)
    m.add(strings(chord(A, "m", -1), 5.2, attack=1.0, cutoff=700), 0.0, 0.3)
    for k, n_ in enumerate([69, 72, 76]):
        m.add(felt_piano(midi(n_), 2.5, 0.45), 0.3 + k * 0.45, 0.4, -0.2 + 0.2 * k)
    m.add(taiko(), 3.6, 0.8)
    m.add(swell(1.2), 3.8, 0.1)
    # NAIVE 5-15
    prog_naive = [(C, "M"), (G, "M"), (A, "m"), (F, "M")]
    arpeggio(5.0, 15.0, prog_naive, BEAT / 2, 0.5, 1, (0, 2, 1, 2))
    for k in range(4):
        root, q = prog_naive[k % 4]
        m.add(strings(chord(root, q), BAR + 0.2, attack=0.6, cutoff=2200), 5.0 + k * BAR, 0.16)
    # SPENDING 15-31: playful, then the music drains
    spend = Mix(16.0)
    prog_sp = [(C, "M"), (A, "m"), (F, "M"), (G, "M")]
    t = 0.0
    i = 0
    while t < 16.0:
        root, q = prog_sp[int(t // BAR) % 4]
        c = chord(root, q, 1)
        drift = 1 - 0.04 * max(0, (t - 8) / 8)
        spend.add(ks_pluck(c[(0, 2, 1, 2, 0, 1, 2, 1)[i % 8]] * drift, 0.5), t, 0.5, -0.4 + 0.8 * (i % 2))
        if i % 2 == 0:
            spend.add(kick(), t, 0.42 if i % 4 == 0 else 0.0)
        if i % 4 == 2:
            spend.add(clap(), t, 0.22)
        spend.add(shaker(), t + BEAT / 4, 0.1)
        t += BEAT / 2
        i += 1
    for k in range(6):
        root, q = prog_sp[k % 4]
        spend.add(sine(midi(root - 12), BAR) * np.minimum(1, t_axis(BAR) / 0.02) * np.exp(-t_axis(BAR) * 0.6), k * BAR, 0.32)
    sl, sr = spend.L[: int(16 * SR)], spend.R[: int(16 * SR)]
    cut = np.geomspace(9000, 650, len(sl))
    m.add((onepole_lp(sl, cut), onepole_lp(sr, cut)), 15.0, 1.0)
    # DAY 18 31-39
    for k, (root, q) in enumerate([(A, "m"), (F, "M"), (C, "M"), (E, "M")]):
        t0 = 31.2 + k * 1.95
        piano_chord(t0, root, q, 0.45, arp=0.09)
        m.add(felt_piano(midi(root - 12), 3.5, 0.5), t0, 0.45)
    for k, n_ in enumerate([76, 72, 71, 69]):
        m.add(felt_piano(midi(n_), 2.5, 0.42), 32.1 + k * 1.95, 0.4, 0.2)
    m.add(strings(chord(A, "m"), 8.2, attack=2.0, cutoff=900), 31.0, 0.2)
    # DEBT 39-47
    m.add(drone(midi(33), 8.2), 39.0, 0.55)
    t = 39.0
    i = 0
    while t < 46.9:
        p = (t - 39) / 8
        note = [57, 57, 60, 57, 64, 57, 60, 59][i % 8] + (12 if p > 0.6 and i % 4 == 0 else 0)
        sw = onepole_lp(saw(midi(note), BEAT / 4 * 0.9), 600 + 3500 * p) * np.exp(-t_axis(BEAT / 4 * 0.9) * 6)
        m.add(sw, t, 0.12 + 0.18 * p, -0.3 + 0.6 * (i % 2))
        t += BEAT / 4
        i += 1
    for th in [39.6, 41.6, 43.4, 45.2]:
        m.add(taiko(), th, 0.7)
    m.add(swell(1.4), 45.6, 0.13)
    # MATH 47-55, silence after the 0
    for n_, tt in [(69, 47.6), (64, 48.6), (60, 49.6), (57, 50.8)]:
        m.add(felt_piano(midi(n_), 4.0, 0.45), tt, 0.5)
    m.add(strings([midi(45), midi(52)], 5.6, attack=2.0, cutoff=600), 47.0, 0.15)
    m.add(taiko(2.0), 52.6, 0.65)
    # TURNING POINT 55-60
    m.add(felt_piano(midi(76), 4.0, 0.32), 55.3, 0.35, 0.3)
    m.add(strings(chord(C, "add9"), 3.2, attack=2.0, cutoff=1200), 56.6, 0.2)
    piano_chord(57.6, C, "add9", 0.55, arp=0.08)
    m.add(sine(midi(36), 2.4) * np.exp(-t_axis(2.4) * 0.7), 57.6, 0.4)
    # DECISION 60-66
    prog_h = [(C, "add9"), (G, "M"), (A, "m7"), (F, "M7")]
    arpeggio(60.0, 66.0, prog_h, BEAT / 2, 0.45, 1, (0, 1, 2, 3))
    for k in range(3):
        root, q = prog_h[k]
        m.add(strings(chord(root, q), BAR + 0.4, attack=1.0, cutoff=1800), 60.0 + k * BAR, 0.22)
    # GROWTH 66-76: build + riser
    prog_b = [(F, "M"), (G, "M"), (A, "m"), (C, "M")]
    t = 66.0
    i = 0
    while t < 75.95:
        p = (t - 66) / 10
        root, q = prog_b[int((t - 66) // BAR) % 4]
        c = chord(root, q, 1)
        m.add(ks_pluck(c[i % 3], 0.4, 0.994), t, 0.22 + 0.15 * p, -0.5 + (i % 2))
        if i % 2 == 0:
            m.add(kick(), t, 0.5 if (i % 4 == 0 or p > 0.45) else 0.0)
        if i % 4 == 2 and p > 0.2:
            m.add(clap(), t, 0.3)
        if p > 0.3:
            m.add(hat(), t + BEAT / 4, 0.12)
        if i % 8 == 0:
            m.add(strings(chord(root, q), BAR, attack=0.3, cutoff=1500 + 2500 * p), t, 0.16 + 0.14 * p)
            m.add(sine(midi(root - 12), BAR) * np.exp(-t_axis(BAR) * 0.5), t, 0.4)
        t += BEAT / 2
        i += 1
    m.add(swell(1.9), 74.1, 0.16)
    # PAYOFF 76-83
    m.add(crash(), 76.0, 0.14)
    m.add(taiko(), 76.0, 0.55)
    for k, (root, q) in enumerate([(C, "add9"), (F, "M7"), (G, "M"), (C, "M")]):
        t0 = 76.0 + k * 1.75
        piano_chord(t0, root, q, 0.6, arp=0.06)
        m.add(strings(chord(root, q), 2.2, attack=0.4, cutoff=2600), t0, 0.26)
        m.add(sine(midi(root - 12), 2.0) * np.exp(-t_axis(2.0) * 0.8), t0, 0.45)
    for k, n_ in enumerate([79, 77, 76, 72]):
        m.add(felt_piano(midi(n_), 3.0, 0.55), 76.7 + k * 1.6, 0.4, 0.15)
    # OUTRO 83-90
    piano_chord(83.0, C, "add9", 0.5, arp=0.12)
    m.add(strings(chord(C, "add9"), 7.0, attack=1.5, cutoff=1400), 83.0, 0.22)
    for k, n_ in enumerate([76, 74, 72]):
        m.add(felt_piano(midi(n_), 3.5, 0.45), 84.5 + k * 1.4, 0.4)
    m.add(felt_piano(midi(60), 4.0, 0.5), 87.8, 0.4)

    L_, R_ = stereo_reverb(m.L, m.R, 3.0, 0.38)
    out = np.stack([(L_ + m.dry_L)[: m.n], (R_ + m.dry_R)[: m.n]], axis=1)
    out = np.tanh(out / (np.max(np.abs(out)) + 1e-9) * 1.25) / np.tanh(1.25)
    return normalize(out, 0.9)


SCORES = {"ep07": score_ep07, "ep08": score_ep08}

if __name__ == "__main__":
    name = sys.argv[1] if len(sys.argv) > 1 else "ep07"
    x = SCORES[name]()
    path = os.path.join(MUSIC_DIR, f"score_{name}.mp3")
    write_mp3(path, x)
    print(path)

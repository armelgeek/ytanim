#!/usr/bin/env python3
"""Generate the whole audio library procedurally (no samples, no copyright).

    python3 scripts/gen_audio.py

Writes:
  public/sfx/<name>.wav     short sound effects used by the engine (see src/lib/sfx.ts)
  public/music/<name>.mp3   loopable background beds (~48 s)

Everything is deterministic (fixed seeds) so renders are reproducible.
"""
from __future__ import annotations

import os
import subprocess
import wave

import numpy as np

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SFX_DIR = os.path.join(ROOT, "public", "sfx")
MUSIC_DIR = os.path.join(ROOT, "public", "music")
rng = np.random.default_rng(7)


# ----------------------------------------------------------------- helpers
def t_axis(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def env_exp(dur: float, decay: float, attack: float = 0.002) -> np.ndarray:
    t = t_axis(dur)
    e = np.exp(-t / decay)
    a = int(attack * SR)
    if a > 0:
        e[:a] *= np.linspace(0, 1, a)
    return e


def sine(freq, dur: float, phase: float = 0.0) -> np.ndarray:
    """freq may be a scalar or an array (glide)."""
    t = t_axis(dur)
    if np.isscalar(freq):
        return np.sin(2 * np.pi * freq * t + phase)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(ph + phase)


def saw(freq, dur: float) -> np.ndarray:
    t = t_axis(dur)
    if np.isscalar(freq):
        ph = (freq * t) % 1.0
    else:
        ph = np.cumsum(freq) / SR % 1.0
    return 2 * ph - 1


def noise(dur: float) -> np.ndarray:
    return rng.uniform(-1, 1, int(dur * SR))


def onepole_lp(x: np.ndarray, cutoff) -> np.ndarray:
    """One pole low-pass, cutoff scalar or per-sample array (Hz)."""
    y = np.zeros_like(x)
    c = np.broadcast_to(np.asarray(cutoff, dtype=float), x.shape)
    a = 1 - np.exp(-2 * np.pi * c / SR)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def lp_fast(x: np.ndarray, cutoff: float) -> np.ndarray:
    """FFT brick-ish low-pass with soft knee (fast, static cutoff)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def hp_fast(x: np.ndarray, cutoff: float) -> np.ndarray:
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / max(cutoff, 1)) ** 4)
    return np.fft.irfft(X, len(x))


def bp_fast(x: np.ndarray, center: float, q: float = 2.0) -> np.ndarray:
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    bw = center / q
    X *= np.exp(-(((f - center) / bw) ** 2))
    return np.fft.irfft(X, len(x))


def reverb(x: np.ndarray, seconds: float = 1.6, mix: float = 0.25, damp: float = 4500) -> np.ndarray:
    n = int(seconds * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (SR * seconds / 6.5))
    ir = lp_fast(ir, damp)
    ir[: int(0.012 * SR)] = 0  # pre-delay
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    L = len(x) + n
    N = 1 << int(np.ceil(np.log2(L)))
    wet = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[: len(x)]
    return (1 - mix) * x + mix * wet * 0.9


def pad_to(x: np.ndarray, dur: float) -> np.ndarray:
    n = int(dur * SR)
    if len(x) >= n:
        return x[:n]
    return np.concatenate([x, np.zeros(n - len(x))])


def mix_at(dst: np.ndarray, src: np.ndarray, at: float, gain: float = 1.0) -> None:
    i = int(at * SR)
    if i >= len(dst):
        return
    j = min(len(dst), i + len(src))
    dst[i:j] += gain * src[: j - i]


def normalize(x: np.ndarray, peak: float = 0.89) -> np.ndarray:
    m = np.max(np.abs(x)) + 1e-9
    return x / m * peak


def fade(x: np.ndarray, fin: float = 0.002, fout: float = 0.01) -> np.ndarray:
    x = x.copy()
    a, b = int(fin * SR), int(fout * SR)
    shape = (-1, 1) if x.ndim == 2 else (-1,)
    if a:
        x[:a] *= np.linspace(0, 1, a).reshape(shape)
    if b:
        x[-b:] *= np.linspace(1, 0, b).reshape(shape)
    return x


def write_wav(path: str, x: np.ndarray) -> None:
    x = np.clip(x, -1, 1)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    data = (x * 32767).astype("<i2").tobytes()
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)


def midi(n: float) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


# ----------------------------------------------------------------- SFX
def sfx_coin() -> np.ndarray:
    out = np.zeros(int(0.45 * SR))
    for k, (f, at) in enumerate([(1975.5, 0.0), (2637.0, 0.055)]):
        tone = sine(f, 0.4) + 0.35 * sine(f * 2.76, 0.4) + 0.15 * sine(f * 5.4, 0.4)
        mix_at(out, tone * env_exp(0.4, 0.09 if k else 0.05), at, 0.6)
    return fade(out)


def sfx_cash() -> np.ndarray:
    out = np.zeros(int(1.0 * SR))
    clack = hp_fast(noise(0.05), 1500) * env_exp(0.05, 0.008)
    mix_at(out, clack, 0.0, 0.9)
    mix_at(out, hp_fast(noise(0.04), 2500) * env_exp(0.04, 0.006), 0.07, 0.6)
    bell = np.zeros(int(0.9 * SR))
    for f, g in [(2093, 1.0), (2637, 0.8), (3136, 0.6), (4186, 0.35), (5274, 0.2)]:
        bell += g * sine(f, 0.9)
    mix_at(out, bell * env_exp(0.9, 0.22), 0.11, 0.35)
    return fade(reverb(out, 0.8, 0.18))


def sfx_whoosh(dur=0.55, lo=300, hi=3500) -> np.ndarray:
    n = noise(dur)
    t = t_axis(dur)
    sweep = lo * (hi / lo) ** (np.sin(np.pi * t / dur) ** 1.5)
    y = onepole_lp(n, sweep) - onepole_lp(n, sweep * 0.35)
    e = np.sin(np.pi * t / dur) ** 2
    return fade(normalize(y * e, 0.8))


def sfx_pop() -> np.ndarray:
    dur = 0.12
    f = np.linspace(950, 260, int(dur * SR))
    y = sine(f, dur) * env_exp(dur, 0.035, 0.001)
    return fade(normalize(y, 0.8))


def sfx_snip() -> np.ndarray:
    out = np.zeros(int(0.3 * SR))
    for at, g in [(0.0, 0.7), (0.09, 1.0)]:
        burst = bp_fast(noise(0.06), 4200, 1.5) * env_exp(0.06, 0.007, 0.0005)
        ring = sine(3300, 0.06) * env_exp(0.06, 0.012) * 0.4
        mix_at(out, burst + ring, at, g)
    return fade(normalize(out, 0.85))


def sfx_impact() -> np.ndarray:
    dur = 1.2
    f = 120 * np.exp(-t_axis(dur) * 9) + 38
    body = sine(f, dur) * env_exp(dur, 0.35, 0.001)
    thump = lp_fast(noise(dur), 900) * env_exp(dur, 0.05)
    y = body + 0.6 * thump
    return fade(normalize(reverb(y, 1.4, 0.2, 2500), 0.95))


def sfx_tick() -> np.ndarray:
    dur = 0.06
    y = bp_fast(noise(dur), 3000, 3) * env_exp(dur, 0.004, 0.0003) + 0.3 * sine(1800, dur) * env_exp(dur, 0.006)
    return fade(normalize(y, 0.6))


def sfx_fail() -> np.ndarray:
    # descending "wah-wah" (sad trombone-ish, short)
    out = np.zeros(int(1.2 * SR))
    notes = [(midi(58), 0.0, 0.22), (midi(57), 0.24, 0.22), (midi(56), 0.48, 0.6)]
    for f0, at, d in notes:
        t = t_axis(d)
        vib = 1 + 0.012 * np.sin(2 * np.pi * 6 * t) * (t > 0.2)
        x = saw(f0 * vib, d)
        x = onepole_lp(x, 900 + 1400 * np.exp(-t * 5))
        x *= np.minimum(1, t / 0.02) * np.exp(-t / (d * 0.9))
        mix_at(out, x, at, 0.8)
    return fade(normalize(reverb(out, 0.7, 0.15), 0.75))


def sfx_drain() -> np.ndarray:
    # quick downward blip "money leaving"
    dur = 0.28
    f = np.linspace(1400, 350, int(dur * SR))
    y = 0.6 * sine(f, dur) + 0.4 * np.sign(sine(f / 2, dur)) * 0.3
    y = onepole_lp(y, 3000) * env_exp(dur, 0.09)
    return fade(normalize(y, 0.6))


def sfx_riser() -> np.ndarray:
    dur = 1.6
    t = t_axis(dur)
    n = noise(dur)
    cutoff = 200 * (9000 / 200) ** (t / dur)
    y = onepole_lp(n, cutoff) * (t / dur) ** 2
    tone = sine(np.linspace(220, 880, len(t)), dur) * 0.25 * (t / dur) ** 3
    return fade(normalize(y + tone, 0.7), 0.01, 0.02)


def sfx_ding() -> np.ndarray:
    out = np.zeros(int(1.6 * SR))
    chord = [midi(76), midi(79), midi(84)]
    for i, f in enumerate(chord):
        tone = sine(f, 1.5) + 0.3 * sine(f * 2, 1.5) + 0.12 * sine(f * 3.01, 1.5)
        mix_at(out, tone * env_exp(1.5, 0.45), i * 0.06, 0.4)
    return fade(normalize(reverb(out, 1.6, 0.3), 0.75))


def sfx_bubble() -> np.ndarray:
    dur = 0.16
    f = np.linspace(500, 1300, int(dur * SR))
    y = sine(f, dur) * env_exp(dur, 0.05)
    return fade(normalize(y, 0.55))


def sfx_type() -> np.ndarray:
    out = np.zeros(int(0.7 * SR))
    for i in range(9):
        at = i * 0.07 + rng.uniform(0, 0.02)
        c = bp_fast(noise(0.03), rng.uniform(2500, 4500), 2) * env_exp(0.03, 0.004, 0.0003)
        mix_at(out, c, at, rng.uniform(0.5, 1))
    return fade(normalize(out, 0.5))


def sfx_boom_hit() -> np.ndarray:
    # cinematic "braam" for reveals
    dur = 2.0
    t = t_axis(dur)
    out = np.zeros(len(t))
    for f in [midi(33), midi(40), midi(45), midi(45.08)]:
        out += saw(f, dur)
    out = onepole_lp(out, 300 + 2500 * np.exp(-t * 3))
    out *= np.minimum(1, t / 0.01) * np.exp(-t / 0.7)
    sub = sine(midi(33), dur) * np.exp(-t / 0.9)
    y = out * 0.6 + sub * 0.8
    return fade(normalize(reverb(y, 2.0, 0.3, 3000), 0.95))


def sfx_swipe() -> np.ndarray:
    return sfx_whoosh(0.25, 800, 6000)


def sfx_heartbeat() -> np.ndarray:
    out = np.zeros(int(0.9 * SR))
    for at, g in [(0.0, 1.0), (0.22, 0.7)]:
        d = 0.18
        f = 70 * np.exp(-t_axis(d) * 6) + 45
        mix_at(out, sine(f, d) * env_exp(d, 0.05), at, g)
    return fade(normalize(lp_fast(out, 400), 0.8))


def sfx_notif() -> np.ndarray:
    # phone notification: two soft bell tones
    out = np.zeros(int(0.9 * SR))
    for f, at in [(midi(88), 0.0), (midi(93), 0.11)]:
        tone = sine(f, 0.7) + 0.25 * sine(f * 2.01, 0.7)
        mix_at(out, tone * env_exp(0.7, 0.18), at, 0.5)
    return fade(normalize(reverb(out, 0.6, 0.15), 0.7))


def sfx_rain() -> np.ndarray:
    # 12 s loopable rain bed: filtered noise + random droplets
    dur = 12.0
    n = noise(dur)
    bed = bp_fast(n, 2500, 0.6) * 0.5 + lp_fast(noise(dur), 600) * 0.4
    out = bed.copy()
    for _ in range(900):
        at = rng.uniform(0, dur - 0.05)
        d = bp_fast(noise(0.03), rng.uniform(1500, 6000), 2) * env_exp(0.03, 0.004, 0.0005)
        mix_at(out, d, at, rng.uniform(0.1, 0.5))
    # crossfade the loop seam
    k = int(0.5 * SR)
    out[:k] = out[:k] * np.linspace(0, 1, k) + out[-k:] * np.linspace(1, 0, k)
    out = out[: len(out) - k]
    return normalize(out, 0.6)


# ----------------------------------------------------------------- cartoon SFX (series "MÊME SALAIRE")
def sfx_boing() -> np.ndarray:
    dur = 0.6
    t = t_axis(dur)
    f = 150 + 260 * (1 - np.exp(-t * 10)) + 90 * np.sin(2 * np.pi * 15 * t) * np.exp(-t * 5)
    x = sine(f, dur) + 0.35 * sine(f * 2.0, dur)
    x *= np.exp(-t / 0.2) * np.minimum(1, t / 0.004)
    return fade(normalize(x, 0.75))


def sfx_rewind() -> np.ndarray:
    # tape rewind: chattering squeak rising in pitch + hiss
    dur = 0.6
    t = t_axis(dur)
    f = 500 * (8 ** (t / dur)) * (1 + 0.08 * np.sign(np.sin(2 * np.pi * 38 * t)))
    squeak = onepole_lp(saw(f, dur), 5000) * 0.5
    hiss = bp_fast(noise(dur), 4500, 1.2) * 0.4
    chatter = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 22 * t))
    x = (squeak + hiss) * chatter * np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.05)
    return fade(normalize(x, 0.7))


def sfx_scratch() -> np.ndarray:
    # record scratch: fast back-and-forth pitch sweep of a noisy saw
    dur = 0.42
    t = t_axis(dur)
    sweep = np.interp(t, [0, 0.1, 0.22, 0.42], [1.0, 0.25, 1.4, 0.15])
    x = onepole_lp(saw(180 * sweep, dur), 2600) + 0.6 * bp_fast(noise(dur), 2200, 1.0)
    x *= np.minimum(1, t / 0.005) * np.exp(-t / 0.25)
    return fade(normalize(x, 0.8))


def sfx_calc() -> np.ndarray:
    out = np.zeros(int(0.5 * SR))
    for k, f in enumerate([2350, 2350, 2800]):
        d = 0.07
        b = np.sign(sine(f, d)) * 0.4 + sine(f, d) * 0.6
        mix_at(out, b * env_exp(d, 0.03, 0.001), k * 0.11, 0.6)
    return fade(normalize(out, 0.55))


def sfx_knock() -> np.ndarray:
    out = np.zeros(int(0.6 * SR))
    for at in (0.0, 0.17):
        d = 0.16
        body = sine(170 * np.exp(-t_axis(d) * 3), d) * env_exp(d, 0.03, 0.0005)
        click = bp_fast(noise(d), 900, 1.2) * env_exp(d, 0.012, 0.0003)
        mix_at(out, body + 0.8 * click, at, 1.0)
    return fade(normalize(reverb(out, 0.5, 0.12, 2500), 0.85))


def sfx_trombone() -> np.ndarray:
    # "wah wah wah waaaah"
    out = np.zeros(int(2.4 * SR))
    notes = [(midi(58), 0.0, 0.32), (midi(57), 0.36, 0.32), (midi(56), 0.72, 0.32), (midi(55), 1.08, 1.2)]
    for i, (f0, at, d) in enumerate(notes):
        t = t_axis(d)
        vib = 1 + (0.025 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.3) if i == 3 else 0)
        x = saw(f0 * vib, d) + 0.5 * saw(f0 * 1.003 * vib, d)
        wah = 500 + 1600 * (0.5 - 0.5 * np.cos(2 * np.pi * min(1.0, 1 / d) * 0.9 * t))
        x = onepole_lp(x, wah)
        x *= np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.06)
        mix_at(out, x, at, 0.8)
    return fade(normalize(reverb(out, 0.9, 0.18), 0.8))


# ----------------------------------------------------------------- « IMAGINE… » series (phone + awkward comedy)
def sfx_buzz() -> np.ndarray:
    # phone vibrating on a desk: two buzzes with a rattle
    out = np.zeros(int(0.95 * SR))
    for at in (0.0, 0.48):
        d = 0.36
        t = t_axis(d)
        x = 0.5 * np.sign(np.sin(2 * np.pi * 168 * t)) + 0.5 * sine(168, d)
        x = lp_fast(x, 900) * 0.7 + bp_fast(noise(d), 330, 1.5) * 0.35
        x *= np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.03) * (0.85 + 0.15 * np.sin(2 * np.pi * 21 * t))
        mix_at(out, x, at, 0.8)
    return fade(normalize(out, 0.75))


def sfx_sent() -> np.ndarray:
    # message sent: short rising "fwip" + soft pop
    d = 0.3
    t = t_axis(d)
    air = bp_fast(noise(d), 2200, 1.0) * np.sin(np.pi * np.minimum(1, t / d)) ** 2 * 0.5
    f = 500 + 1900 * (t / d) ** 1.4
    tone = sine(f, d) * np.exp(-t / 0.09) * 0.45
    pop = np.zeros(len(t))
    mix_at(pop, sfx_pop()[: int(0.12 * SR)], 0.14, 0.35)
    return fade(normalize(air + tone + pop, 0.7))


def sfx_crickets() -> np.ndarray:
    # awkward silence: two crickets chirping for ~1.8 s
    dur = 1.9
    out = np.zeros(int(dur * SR))
    for c, (f0, off, per) in enumerate([(4650, 0.0, 0.46), (5150, 0.21, 0.53)]):
        at = off
        while at < dur - 0.2:
            for k in range(3):
                d = 0.022
                t = t_axis(d)
                ch = (sine(f0, d) + 0.35 * sine(f0 * 2, d)) * np.sin(np.pi * t / d) ** 2
                mix_at(out, ch, at + k * 0.034, 0.55 if c == 0 else 0.38)
            at += per
    out *= np.minimum(1, t_axis(dur) / 0.15) * np.minimum(1, (dur - t_axis(dur)) / 0.3)
    return fade(normalize(reverb(out, 0.8, 0.25), 0.55))


def sfx_gulp() -> np.ndarray:
    # cartoon swallow: two quick downward blips
    out = np.zeros(int(0.5 * SR))
    for at, f1, f2, g in [(0.0, 520, 170, 1.0), (0.2, 380, 140, 0.6)]:
        d = 0.14
        t = t_axis(d)
        f = f1 + (f2 - f1) * (t / d)
        x = sine(f, d) * np.sin(np.pi * t / d) + 0.3 * bp_fast(noise(d), 700, 2) * np.exp(-t / 0.02)
        mix_at(out, x, at, g)
    return fade(normalize(out, 0.75))


def sfx_crack() -> np.ndarray:
    # glass gauge cracking
    out = np.zeros(int(0.9 * SR))
    for k in range(9):
        at = 0.0 + k * 0.018 + rng.uniform(0, 0.02)
        d = 0.05
        x = hp_fast(noise(d), 3000) * env_exp(d, 0.008, 0.0005)
        mix_at(out, x, at, 0.9 - k * 0.06)
    tink = np.zeros(int(0.5 * SR))
    for f, at in [(3520, 0.12), (4186, 0.2), (2960, 0.27)]:
        mix_at(tink, sine(f, 0.3) * env_exp(0.3, 0.06), at, 0.25)
    mix_at(out, tink, 0.0, 1.0)
    return fade(normalize(reverb(out, 0.9, 0.25), 0.8))


def sfx_stamp() -> np.ndarray:
    # rubber stamp slammed on paper
    d = 0.45
    t = t_axis(d)
    thud = sine(95 * np.exp(-t * 6) + 55, d) * np.exp(-t / 0.08)
    slap = bp_fast(noise(d), 1300, 1.3) * np.exp(-t / 0.018)
    return fade(normalize(thud * 0.9 + slap * 0.6, 0.85))


def sfx_beep() -> np.ndarray:
    # heart monitor beep
    d = 0.16
    t = t_axis(d)
    x = sine(1046.5, d) * np.minimum(1, t / 0.004) * np.minimum(1, (d - t) / 0.02)
    return fade(normalize(x, 0.5))


def comedy_track(bpm: float = 112, bars: int = 40) -> np.ndarray:
    """Sneaky pizzicato + marimba bed for awkward comedy (C minor, tiptoe feel)."""
    beat = 60 / bpm
    bar = 4 * beat
    total = bars * bar
    n = int(total * SR) + SR
    bass_l, mar_l, perc_l = np.zeros(n), np.zeros(n), np.zeros(n)

    def pizz(f: float, dur: float = 0.32) -> np.ndarray:
        t = t_axis(dur)
        x = saw(f, dur) * 0.6 + sine(f, dur)
        x = lp_fast(x, 900)
        return x * np.exp(-t / 0.09) * np.minimum(1, t / 0.003)

    def marimba(f: float, dur: float = 0.5) -> np.ndarray:
        t = t_axis(dur)
        x = sine(f, dur) * np.exp(-t / 0.22) + 0.35 * sine(f * 3.99, dur) * np.exp(-t / 0.05) + 0.12 * sine(f * 9.9, dur) * np.exp(-t / 0.015)
        return x * np.minimum(1, t / 0.002)

    def wood(dur: float = 0.06) -> np.ndarray:
        t = t_axis(dur)
        return (sine(1850, dur) + 0.5 * bp_fast(noise(dur), 2500, 3)) * np.exp(-t / 0.012)

    # walking bass per bar (semitones from C2 = midi 36)
    walks = [
        [0, 7, 3, 7],
        [0, 7, 6, 5],
        [-4, 3, 0, 3],
        [-5, 2, -1, 2],
    ]
    # tiptoe motif (semitones from C4 = midi 60), None = rest, on 8th notes
    motif = [
        [7, None, 8, None, 7, None, 3, None],
        [7, None, 8, 7, 6, None, 5, None],
        [3, None, 5, None, 7, None, 8, None],
        [7, 6, 5, None, 2, None, None, None],
    ]
    for b in range(bars):
        t0 = b * bar
        k = b % 4
        intro = b < 2
        for i, s in enumerate(walks[k]):
            mix_at(bass_l, pizz(midi(36 + s)), t0 + i * beat, 0.9)
        if not intro:
            for i, s in enumerate(motif[(b // 2 + k) % 4] if b % 8 < 6 else motif[k]):
                if s is None:
                    continue
                mix_at(mar_l, marimba(midi(60 + s)), t0 + i * beat / 2, 0.5)
                if b % 4 == 3 and i == 0:
                    mix_at(mar_l, marimba(midi(72 + s)), t0, 0.25)
        for i in range(4):
            if i in (1, 3):
                mix_at(perc_l, wood(), t0 + i * beat, 0.35)
            if not intro:
                for h in range(2):
                    mix_at(perc_l, hp_fast(noise(0.05), 6500) * env_exp(0.05, 0.012, 0.001), t0 + i * beat + h * beat / 2 + (0.015 if h else 0), 0.12 if h else 0.07)
        if not intro and b % 2 == 0:
            mix_at(perc_l, kick(0.3), t0, 0.35)
    mixed = reverb(bass_l, 0.8, 0.12) * 0.85 + reverb(mar_l, 1.4, 0.25) * 0.75 + perc_l * 0.8
    mixed = mixed[: int(total * SR)]
    return normalize(np.tanh(normalize(mixed, 1.0) * 1.2), 0.85)


SFX = {
    "boing": sfx_boing,
    "rewind": sfx_rewind,
    "scratch": sfx_scratch,
    "calc": sfx_calc,
    "knock": sfx_knock,
    "trombone": sfx_trombone,
    "notif": sfx_notif,
    "rain": sfx_rain,
    "coin": sfx_coin,
    "cash": sfx_cash,
    "whoosh": sfx_whoosh,
    "swipe": sfx_swipe,
    "pop": sfx_pop,
    "snip": sfx_snip,
    "impact": sfx_impact,
    "tick": sfx_tick,
    "fail": sfx_fail,
    "drain": sfx_drain,
    "riser": sfx_riser,
    "ding": sfx_ding,
    "bubble": sfx_bubble,
    "type": sfx_type,
    "boom": sfx_boom_hit,
    "heartbeat": sfx_heartbeat,
    "buzz": sfx_buzz,
    "sent": sfx_sent,
    "crickets": sfx_crickets,
    "gulp": sfx_gulp,
    "crack": sfx_crack,
    "stamp": sfx_stamp,
    "beep": sfx_beep,
}


# ----------------------------------------------------------------- MUSIC
def kick(dur=0.35) -> np.ndarray:
    t = t_axis(dur)
    f = 140 * np.exp(-t * 28) + 46
    return sine(f, dur) * np.exp(-t / 0.13) + 0.15 * lp_fast(noise(dur), 2000) * np.exp(-t / 0.006)


def hat(dur=0.06, open_=False) -> np.ndarray:
    d = 0.25 if open_ else dur
    return hp_fast(noise(d), 7000) * env_exp(d, 0.06 if open_ else 0.012, 0.0005)


def clap(dur=0.25) -> np.ndarray:
    out = np.zeros(int(dur * SR))
    for k in range(3):
        mix_at(out, bp_fast(noise(0.2), 1500, 1.2) * env_exp(0.2, 0.03), k * 0.011, 0.8)
    return out


def pluck(f: float, dur=0.5, bright=3500) -> np.ndarray:
    t = t_axis(dur)
    x = saw(f, dur) * 0.5 + sine(f, dur) * 0.5
    x = onepole_lp(x, 300 + bright * np.exp(-t * 14))
    return x * np.exp(-t / 0.22) * np.minimum(1, t / 0.003)


def pad(freqs, dur: float, cutoff=1400) -> np.ndarray:
    t = t_axis(dur)
    x = np.zeros(len(t))
    for f in freqs:
        for det in (-0.08, 0.0, 0.08):
            x += saw(f * 2 ** (det / 12), dur)
    x = lp_fast(x, cutoff)
    a = np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.3)
    return x * a / (len(freqs) * 3)


def bass(f: float, dur: float) -> np.ndarray:
    t = t_axis(dur)
    x = sine(f, dur) + 0.25 * saw(f, dur)
    x = lp_fast(x, 500)
    return x * np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.05)


def chord_freqs(root_midi: int, quality: str) -> list[float]:
    iv = {"m": [0, 3, 7, 10], "M": [0, 4, 7, 11], "sus": [0, 5, 7, 10]}[quality]
    return [midi(root_midi + i) for i in iv]


def build_track(bpm: float, prog, bars_total: int, style: str) -> np.ndarray:
    beat = 60 / bpm
    bar = 4 * beat
    total = bars_total * bar
    drums = np.zeros(int(total * SR) + SR)
    music = np.zeros_like(drums)
    arp_l = np.zeros_like(drums)
    for b in range(bars_total):
        root, q = prog[b % len(prog)]
        t0 = b * bar
        intro = b < 2
        # pads
        mix_at(music, pad(chord_freqs(root + 12, q), bar + 0.05, 1100 if style == "dark" else 1800), t0, 0.55)
        # bass
        for k in range(4 if style != "dark" else 2):
            step = bar / (4 if style != "dark" else 2)
            mix_at(music, bass(midi(root - 12), step * 0.9), t0 + k * step, 0.55)
        # drums
        if not intro:
            for k in range(4):
                bt = t0 + k * beat
                if style == "dark":
                    if k in (0, 2):
                        mix_at(drums, kick(), bt, 0.9)
                    if k in (1, 3):
                        mix_at(drums, clap(), bt, 0.25)
                else:
                    mix_at(drums, kick(), bt, 0.85)
                    if k in (1, 3):
                        mix_at(drums, clap(), bt, 0.32)
                for h in range(2):
                    mix_at(drums, hat(), bt + h * beat / 2 + (0.012 if h else 0), 0.16 if h else 0.1)
        # arp
        chord = chord_freqs(root + 24, q)
        pattern = [0, 1, 2, 3, 2, 1, 2, 3] if style != "dark" else [0, 2, 1, 2, 0, 3, 1, 2]
        for k in range(8):
            f = chord[pattern[k] % len(chord)]
            mix_at(arp_l, pluck(f, 0.45, 2500 if style == "dark" else 4000), t0 + k * beat / 2, 0.22)
    arp = arp_l
    # ping-pong-ish delay on the arp
    d = int(beat * 0.75 * SR)
    delayed = np.zeros_like(arp)
    delayed[d:] = arp[:-d] * 0.35
    arp_wet = arp + delayed
    mixed = drums * 0.8 + reverb(music, 2.2, 0.35, 3000) + reverb(arp_wet, 1.8, 0.3)
    mixed = mixed[: int(total * SR)]
    # gentle glue compression (soft clip)
    mixed = np.tanh(normalize(mixed, 1.0) * 1.3) / np.tanh(1.3)
    return normalize(mixed, 0.85)


def piano_note(f: float, dur: float, vel: float = 1.0) -> np.ndarray:
    t = t_axis(dur)
    x = np.zeros(len(t))
    for h, a in [(1, 1.0), (2, 0.45), (3, 0.22), (4, 0.12), (5, 0.06), (6, 0.03)]:
        fh = f * h * (1 + 0.0004 * h * h)  # slight inharmonicity
        x += a * np.sin(2 * np.pi * fh * t) * np.exp(-t * (0.9 + h * 0.55))
    hammer = lp_fast(noise(dur), 3000) * np.exp(-t / 0.008) * 0.05
    return (x + hammer) * np.minimum(1, t / 0.004) * vel


def build_piano(bpm: float, prog, bars: int, style: str) -> np.ndarray:
    beat = 60 / bpm
    bar = 4 * beat
    total = bars * bar
    out = np.zeros(int(total * SR) + 3 * SR)
    pad_l = np.zeros_like(out)
    drums = np.zeros_like(out)
    for b in range(bars):
        root, q = prog[b % len(prog)]
        t0 = b * bar
        chord = chord_freqs(root, q)
        # left hand: low root + fifth
        mix_at(out, piano_note(midi(root - 12), bar * 1.4, 0.55), t0, 0.7)
        mix_at(out, piano_note(midi(root - 5), bar * 1.2, 0.35), t0 + beat * 2, 0.6)
        # right hand arpeggio
        pattern = [0, 1, 2, 3, 2, 1, 2, 1] if style == "sad" else [0, 2, 1, 3, 2, 3, 1, 2]
        for k in range(8):
            f = chord[pattern[k] % len(chord)] * 2
            vel = 0.5 + 0.2 * (k % 4 == 0) + rng.uniform(-0.05, 0.05)
            mix_at(out, piano_note(f, 2.4, vel), t0 + k * beat / 2 + rng.uniform(0, 0.012), 0.42)
        # melody (sparse) on top
        if style == "hope" or b % 2 == 1:
            top = chord_freqs(root + 12, q)
            mel = [top[2], top[1], top[3 % len(top)], top[2]] if style == "hope" else [top[2], top[1]]
            for k, f in enumerate(mel):
                mix_at(out, piano_note(f * 2, 2.0, 0.6), t0 + k * (bar / len(mel)), 0.35)
        # soft string pad
        mix_at(pad_l, pad(chord_freqs(root, q), bar + 0.1, 900 if style == "sad" else 1300), t0, 0.35)
        if style == "hope" and b >= 4:
            for k in range(4):
                mix_at(drums, kick(), t0 + k * beat, 0.35 if k in (0, 2) else 0.0)
                mix_at(drums, hat(), t0 + k * beat + beat / 2, 0.08)
                if k in (1, 3):
                    mix_at(drums, clap(), t0 + k * beat, 0.12)
    mixed = reverb(out, 2.6, 0.32, 5000) + reverb(pad_l, 2.6, 0.4, 3000) * 0.6 + drums
    mixed = mixed[: int(total * SR)]
    return normalize(np.tanh(normalize(mixed, 1.0) * 1.1), 0.85)


def write_mp3(path: str, x: np.ndarray) -> None:
    tmp = path.replace(".mp3", ".tmp.wav")
    write_wav(tmp, fade(x, 0.01, 1.5))
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", tmp, "-codec:a", "libmp3lame", "-b:a", "160k", path],
        check=True,
    )
    os.remove(tmp)


def main() -> None:
    os.makedirs(SFX_DIR, exist_ok=True)
    os.makedirs(MUSIC_DIR, exist_ok=True)
    import sys as _s
    only = None
    if "--only" in _s.argv:
        only = set(_s.argv[_s.argv.index("--only") + 1].split(","))
    for name, fn in SFX.items():
        if only is not None and name not in only:
            continue
        if "--piano" in _s.argv and name not in ("notif", "rain"):
            continue
        write_wav(os.path.join(SFX_DIR, f"{name}.wav"), fn())
        print("sfx  ", name)
    # A minor: i - VI - III - VII   (tension / mindset)
    tracks = {
        "tension": (96, [(57, "m"), (53, "M"), (48, "M"), (55, "sus")], "dark"),
        # C major-ish uplifting: I - V - vi - IV
        "uplift": (108, [(48, "M"), (55, "sus"), (57, "m"), (53, "M")], "bright"),
        # D minor pulse, darker, slower
        "night": (84, [(50, "m"), (46, "M"), (53, "M"), (48, "sus")], "dark"),
    }
    import sys
    if "--comedy" in sys.argv:
        # « IMAGINE… » series bed (python3 scripts/gen_audio.py --only x --comedy)
        write_mp3(os.path.join(MUSIC_DIR, "comedy.mp3"), comedy_track())
        print("music comedy")
    if only is not None:
        return  # --only name,name: regenerate just these SFX
    only_new = "--piano" in sys.argv
    if not only_new:
        for name, (bpm, prog, style) in tracks.items():
            bars = int(np.ceil(48 / (4 * 60 / bpm)))
            write_mp3(os.path.join(MUSIC_DIR, f"{name}.mp3"), build_track(bpm, prog, bars, style))
            print("music", name)
    # emotional piano pieces for long-form stories (~80 s and ~50 s)
    write_mp3(os.path.join(MUSIC_DIR, "piano_sad.mp3"), build_piano(66, [(57, "m"), (53, "M"), (48, "M"), (55, "M")], int(np.ceil(80 / (4 * 60 / 66))), "sad"))
    print("music piano_sad")
    write_mp3(os.path.join(MUSIC_DIR, "piano_hope.mp3"), build_piano(84, [(48, "M"), (55, "M"), (57, "m"), (53, "M")], int(np.ceil(50 / (4 * 60 / 84))), "hope"))
    print("music piano_hope")


if __name__ == "__main__":
    main()

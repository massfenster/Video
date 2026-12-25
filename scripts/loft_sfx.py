"""Lounge / Deep-House-Musik für das Loft-Video, 120 BPM, rein per Code (numpy) -> public/audio/loft_bed.wav

120 BPM: ein Takt = 2 s, damit liegen die Szenenwechsel (4, 12, 18, 24, 30, 40 s) auf der Eins.
- 0–4 s Intro: Pad und E-Piano, kein Schlagzeug
- ab 4 s: weiche Bassdrum auf jedem Schlag, Hi-Hat auf dem Off-Beat, Clap auf 2 und 4, Basslinie
- 36–40 s (Griffe): Schlagzeug setzt aus, 40 s: voller Einsatz mit Glocke, danach Ausklang
Szenenzeiten spiegeln src/LoftAd.tsx (LT).
"""
import os
import wave

import numpy as np

SR = 44100
DUR = 46.0
BEAT = 0.5
BAR = 2.0
DRUMS_IN, BREAK_FROM, BREAK_TO, OUTRO = 4.0, 36.0, 40.0, 44.0
CUTS = [4.0, 12.0, 18.0, 24.0, 30.0, 36.5, 40.0]

n = int(SR * DUR)
t = np.arange(n) / SR
rng = np.random.default_rng(7)
out = np.zeros((n, 2))


def place(sig, at, gain=1.0, pan=0.0):
    """Kurzen Klang an Zeitpunkt `at` (s) einfügen."""
    i = int(at * SR)
    if i >= n:
        return
    s = sig[: n - i] * gain
    out[i:i + len(s), 0] += s * np.sqrt(1 - pan)
    out[i:i + len(s), 1] += s * np.sqrt(1 + pan)


def band(x, lo, hi):
    """Bandpass per FFT."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X = np.fft.rfft(x)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def tt(length):
    return np.arange(int(length * SR)) / SR


# ---- Klänge ----
d = tt(0.45)
KICK = np.sin(2 * np.pi * (46 * d + (120 - 46) / 28 * (1 - np.exp(-d * 28)))) * np.exp(-d * 9)
KICK[:40] *= np.linspace(0, 1, 40)

d = tt(0.09)
HAT = band(rng.standard_normal(len(d)), 7000, 15000) * np.exp(-d * 60)
d = tt(0.28)
OPENHAT = band(rng.standard_normal(len(d)), 6500, 14000) * np.exp(-d * 13)

d = tt(0.3)
cn = band(rng.standard_normal(len(d)), 900, 3800)
CLAP = cn * (np.exp(-d * 22) + 0.7 * np.exp(-np.abs(d - 0.012) * 400) + 0.6 * np.exp(-np.abs(d - 0.024) * 400))

d = tt(0.05)
SHAKER = band(rng.standard_normal(len(d)), 5000, 11000) * np.exp(-d * 70)


def keys(freqs, length=1.6):
    """E-Piano-Akkord: Sinus + leicht glockiger Oberton, weiches Tremolo."""
    d = tt(length)
    s = np.zeros(len(d))
    for k, f in enumerate(freqs):
        s += np.sin(2 * np.pi * f * d + 0.9 * np.exp(-d * 6) * np.sin(2 * np.pi * 2 * f * d)) * np.exp(-d * (2.2 + 0.2 * k))
    s *= 1 + 0.12 * np.sin(2 * np.pi * 4.5 * d)
    s[:150] *= np.linspace(0, 1, 150)
    s[-2000:] *= np.linspace(1, 0, 2000)
    return s / len(freqs)


def bass(f, length=0.42):
    d = tt(length)
    s = np.tanh(2.2 * np.sin(2 * np.pi * f * d)) * np.exp(-d * 5)
    s[:120] *= np.linspace(0, 1, 120)
    s[-600:] *= np.linspace(1, 0, 600)
    return s


# ---- Harmonie: je 2 Takte (4 s) Am9 – Fmaj9 – Cmaj9 – G6/9 ----
N = dict(E1=41.2, F1=43.65, G1=49.0, A1=55.0, C2=65.41, D2=73.42, E2=82.41, G2=98.0,
         G3=196.0, A3=220.0, B3=246.94, C4=261.63, D4=293.66, E4=329.63, G4=392.0, A4=440.0, B4=493.88)
CHORDS = [
    (N['A1'], N['E2'], [N['G3'], N['B3'], N['C4'], N['E4']]),
    (N['F1'], N['C2'], [N['A3'], N['C4'], N['E4'], N['G4']]),
    (N['C2'], N['G2'], [N['G3'], N['B3'], N['D4'], N['E4']]),
    (N['G1'], N['D2'], [N['A3'], N['B3'], N['D4'], N['E4']]),
]

pad = np.zeros(n)
for c in range(int(np.ceil(DUR / 4))):
    root, fifth, notes = CHORDS[c % 4]
    s0 = c * 4.0
    full = DRUMS_IN <= s0 < OUTRO
    e = np.clip((t - s0 + 0.5) / 1.0, 0, 1) * np.clip((s0 + 4.6 - t) / 1.2, 0, 1)
    for k, f in enumerate(notes):
        det = 1 + 0.002 * np.sin(2 * np.pi * (0.13 + 0.03 * k) * t + k)
        pad += np.sin(2 * np.pi * f * det * t) * e * 0.25
    chord = keys(notes)
    # E-Piano: Intro ein Akkord pro Takt, danach synkopiert (1, 2-und, 4 im ersten Takt; 2-und im zweiten)
    hits = [(0, 1.0), (1.5 * BEAT, 0.7), (3.5 * BEAT, 0.55), (BAR + 1.5 * BEAT, 0.7), (BAR + 3 * BEAT, 0.5)] if full else [(0, 2.4), (BAR, 1.6)]
    for off, g in hits:
        place(chord, s0 + off, 0.2 * g, pan=-0.15)
    if full and not (BREAK_FROM <= s0 < BREAK_TO):
        for bar in range(2):
            b0 = s0 + bar * BAR
            for off, f, g in [(0, root, 1.0), (1.5 * BEAT, root, 0.8), (2.5 * BEAT, fifth, 0.7), (3.5 * BEAT, root * 2, 0.6)]:
                place(bass(f), b0 + off, 0.3 * g)

# Schlagzeug
duck = np.ones(n)  # Pad atmet mit der Bassdrum
beat = 0
while beat * BEAT < DUR:
    at = beat * BEAT
    on = DRUMS_IN <= at < OUTRO and not (BREAK_FROM <= at < BREAK_TO)
    if on:
        place(KICK, at, 0.5)
        i = int(at * SR)
        k = np.arange(min(int(0.3 * SR), n - i))
        duck[i:i + len(k)] *= 0.45 + 0.55 * (k / len(k))
        place(HAT, at + BEAT / 2, 0.11, pan=0.2)
        if beat % 4 in (1, 3):
            place(CLAP, at, 0.16, pan=-0.1)
        if beat % 8 == 7:
            place(OPENHAT, at + BEAT / 2, 0.08, pan=0.25)
        for q in (0.25, 0.75):
            place(SHAKER, at + q * BEAT, 0.035, pan=-0.3)
    elif BREAK_FROM <= at < BREAK_TO:
        place(HAT, at + BEAT / 2, 0.07, pan=0.2)
    beat += 1

out[:, 0] += pad * duck * 0.09
out[:, 1] += pad * duck * 0.09

# Szenenwechsel: weiches Rauschen, vor dem Einsatz (4 s, 40 s) länger anschwellend
noise = band(rng.standard_normal(n), 400, 5000)
for c in CUTS:
    rise = 1.8 if c in (DRUMS_IN, BREAK_TO) else 0.5
    sw = np.interp(t, [c - rise, c, c + 0.35], [0, 1, 0], left=0, right=0) ** 2
    out[:, 0] += noise * sw * 0.05
    out[:, 1] += noise * sw * 0.05

# Call-to-Action: sanfte Glocke
d = tt(4.0)
BELL = sum(np.sin(2 * np.pi * f * d) * np.exp(-d * k) * g for f, k, g in [(659.25, 1.5, 1), (1318.5, 2.6, 0.35), (1975.5, 4.0, 0.12)])
place(BELL, BREAK_TO, 0.07)

out *= np.interp(t, [0, 0.4, DUR - 1.8, DUR], [0, 1, 1, 0])[:, None]
out = np.tanh(out * 1.6) / 1.6  # sanfte Begrenzung
out /= np.max(np.abs(out)) + 1e-9
out *= 0.75
os.makedirs('public/audio', exist_ok=True)
with wave.open('public/audio/loft_bed.wav', 'wb') as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes((out * 32767).astype('<i2').tobytes())
print('public/audio/loft_bed.wav geschrieben')

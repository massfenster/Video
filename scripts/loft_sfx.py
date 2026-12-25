"""Ruhige, elegante Musik für das Loft-Video, rein per Code (numpy) -> public/audio/loft_bed.wav

- warmes Pad mit Akkordwechsel alle 4 s, leise gezupfte Töne, tiefer Grundton
- weiches Rauschen bei jedem Szenenwechsel, Glocke beim Call-to-Action
Szenenzeiten spiegeln src/LoftAd.tsx (LT).
"""
import os
import wave

import numpy as np

SR = 44100
DUR = 46.0
CUTS = [4.0, 12.0, 18.0, 24.0, 30.0, 36.5, 40.0]
CTA = 40.0

n = int(SR * DUR)
t = np.arange(n) / SR
rng = np.random.default_rng(7)
out = np.zeros((n, 2))


def add(sig, gain=1.0, pan=0.0):
    out[:, 0] += sig * gain * np.sqrt(1 - pan)
    out[:, 1] += sig * gain * np.sqrt(1 + pan)


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def env(start, length, attack, release):
    d = t - start
    return np.clip(d / attack, 0, 1) * np.clip((length - d) / release, 0, 1) * (d >= 0)


# Akkorde (je 4 s): Am9 – Fmaj7 – Cadd9 – Gsus/6, wiederholt
A2, C3, D3, E3, F2, G2, F3, G3, A3, B3, C4, D4, E4, G4 = 110.0, 130.81, 146.83, 164.81, 87.31, 98.0, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 392.0
CHORDS = [
    (A2, [A3, C4, E4, B3]),
    (F2, [F3, A3, C4, E4]),
    (C3 / 2 * 1.0, [G3, C4, E4, D4]),
    (G2, [G3, B3, D4, E4]),
]
BAR = 4.0
pad = np.zeros(n)
bass = np.zeros(n)
pluck = np.zeros((n, 2))
for b in range(int(np.ceil(DUR / BAR))):
    root, notes = CHORDS[b % 4]
    e = env(b * BAR - 0.6, BAR + 1.4, 1.2, 1.4)
    for k, f in enumerate(notes):
        det = 1 + 0.002 * np.sin(2 * np.pi * (0.11 + 0.03 * k) * t + k)
        pad += (np.sin(2 * np.pi * f * det * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t + k)) * e * 0.25
    bass += np.sin(2 * np.pi * root * t) * env(b * BAR, BAR, 0.15, 1.2)
    # gezupfte Achtel (ab der ersten Szene), Muster über den Akkord
    if b * BAR >= 4.0:
        for step, idx in enumerate([0, 2, 1, 3, 2, 1, 3, 2]):
            at = b * BAR + step * 0.5
            d = np.clip(t - at, 0, None)
            f = notes[idx] * 2
            tone = (np.sin(2 * np.pi * f * d) + 0.35 * np.sin(2 * np.pi * 2 * f * d) * np.exp(-d * 9)) * np.exp(-d * 4.2) * (t >= at)
            p = 0.35 * (1 if step % 2 else -1)
            g = 0.5 if step % 2 else 0.8
            pluck[:, 0] += tone * g * np.sqrt(1 - p)
            pluck[:, 1] += tone * g * np.sqrt(1 + p)

add(pad, 0.05)
add(bass, 0.11)
out += pluck * 0.045

# Szenenwechsel: weiches Rauschen
noise = lowpass(rng.standard_normal(n), 2200) - lowpass(rng.standard_normal(n), 300)
for i, c in enumerate(CUTS):
    sw = np.interp(t, [c - 0.55, c, c + 0.5], [0, 1, 0], left=0, right=0) ** 2
    add(noise * sw, 0.22, pan=0.3 if i % 2 else -0.3)

# Call-to-Action: sanfte Glocke
d = np.clip(t - CTA, 0, None)
bell = sum(np.sin(2 * np.pi * f * d) * np.exp(-d * k) * g for f, k, g in [(659.25, 1.5, 1), (1318.5, 2.6, 0.35), (1975.5, 4.0, 0.12)])
add(bell * (t >= CTA), 0.07)

out *= np.interp(t, [0, 0.5, DUR - 1.6, DUR], [0, 1, 1, 0])[:, None]
out /= np.max(np.abs(out)) + 1e-9
out *= 0.7
os.makedirs('public/audio', exist_ok=True)
with wave.open('public/audio/loft_bed.wav', 'wb') as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes((out * 32767).astype('<i2').tobytes())
print('public/audio/loft_bed.wav geschrieben')

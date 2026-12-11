"""Makes two more seamless background loops for Arielle: gentle rain and ocean waves.

Usage: python make_extra.py OUT_DIR   (needs numpy, soundfile, ffmpeg)
Both are built circularly (FFT noise, notes and reverb tails wrap around), so they loop without a seam.
"""
import os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf

SR = 44100
rng = np.random.default_rng(5)
out = sys.argv[1]

def circ_convolve(x, ir):
    n = len(x)
    return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(ir, n), n)

def save(name, stereo, target_rms=0.06):
    stereo = stereo / np.sqrt(np.mean(stereo ** 2)) * target_rms
    peak = np.abs(stereo).max()
    if peak > 0.9:
        stereo *= 0.9 / peak
    with tempfile.NamedTemporaryFile(suffix='.wav') as w:
        sf.write(w.name, stereo, SR)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w.name, '-b:a', '96k', os.path.join(out, name)], check=True)

# Rain: soft, low-passed noise with scattered drops.
DUR = 60.0; N = int(SR * DUR)
def shaped_noise(cut):
    spec = rng.standard_normal(N // 2 + 1) + 1j * rng.standard_normal(N // 2 + 1)
    f = np.fft.rfftfreq(N, 1 / SR)
    shape = 1 / np.sqrt(np.maximum(f, 20)) / (1 + (f / cut) ** 4)
    return np.fft.irfft(spec * shape, N)
rain = np.stack([shaped_noise(2500), shaped_noise(2500)], axis=1)
rain /= np.abs(rain).max()
drops = np.zeros((N, 2))
for _ in range(900):
    s = rng.integers(N); L = int(SR * 0.03)
    idx = (s + np.arange(L)) % N
    f = rng.uniform(1500, 4000)
    d = np.arange(L) / SR
    blip = np.sin(2 * np.pi * f * d) * np.exp(-d / 0.006) * rng.uniform(0.05, 0.2)
    p = rng.uniform(0, 1)
    drops[idx, 0] += blip * (1 - p); drops[idx, 1] += blip * p
save('rain.mp3', rain * 0.8 + drops, target_rms=0.12)

# Ocean: slow swells of soft surf, each wave rising and washing out over 8 to 12 seconds.
DUR = 72.0; N = int(SR * DUR)
def band(lo, hi, tilt=1.0):
    spec = rng.standard_normal(N // 2 + 1) + 1j * rng.standard_normal(N // 2 + 1)
    f = np.fft.rfftfreq(N, 1 / SR)
    shape = 1 / np.maximum(f, 20) ** (0.5 * tilt) / (1 + (f / hi) ** 4) / (1 + (lo / np.maximum(f, 1)) ** 2)
    x = np.fft.irfft(spec * shape, N)
    return x / np.abs(x).max()
t = np.arange(N) / SR
def swell(seed_phase):
    # Wave fronts at whole-loop periods so the loop is seamless: 7 waves in 72 s, gently uneven.
    env = np.zeros(N)
    starts = np.cumsum(rng.uniform(8.5, 11.5, 7)); starts = starts / starts[-1] * DUR
    for s0 in starts:
        d = (t - s0 + seed_phase) % DUR
        rise, fall = rng.uniform(2.5, 3.5), rng.uniform(4.5, 6.5)
        env += np.where(d < rise, (d / rise) ** 2, np.exp(-(d - rise) / fall * 2.2)) * rng.uniform(0.7, 1.0)
    return 0.25 + env / env.max()
waves = np.zeros((N, 2))
for ch, ph in ((0, 0.0), (1, 0.6)):
    e = swell(ph)
    body = band(60, 900, 1.2) * e
    hiss = band(800, 5000, 0.6) * e ** 2.2 * 0.35   # the bright wash only at the crest
    waves[:, ch] = body + hiss
save('waves.mp3', waves, target_rms=0.12)

# Trees: wind moving through leafy branches. A soft low whoosh rises and falls in gusts,
# and the leaves rustle brighter at the top of each gust. Envelopes use whole cycles per
# loop and the noise is circular, so it loops without a seam.
DUR = 80.0; N = int(SR * DUR); t = np.arange(N) / SR
def smooth_env(periods, seed):
    r = np.random.default_rng(seed)
    e = np.zeros(N)
    for per in periods:
        k = max(1, round(DUR / per))
        e += r.uniform(0.5, 1.0) * np.sin(2 * np.pi * k * t / DUR + r.uniform(0, 2 * np.pi))
    e = (e - e.min()) / (e.max() - e.min())
    return e
trees = np.zeros((N, 2))
for ch in range(2):
    gust = 0.2 + 0.8 * smooth_env([16, 11, 7.5, 5], 10 + ch) ** 1.5
    flutter = 0.55 + 0.45 * smooth_env([0.31, 0.23, 0.17, 0.13, 0.11], 20 + ch)
    whoosh = band(120, 900, 1.4) * gust
    leaves = band(1400, 6500, 0.3) * (gust ** 2.2) * flutter * 0.45
    trees[:, ch] = whoosh + leaves
save('trees.mp3', trees, target_rms=0.12)

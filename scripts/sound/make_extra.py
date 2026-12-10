"""Makes two more seamless background loops for Arielle: gentle rain and sparse piano.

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
save('rain.mp3', rain * 0.8 + drops)

# Piano: sparse plucked notes from a D major pentatonic, with a soft room.
DUR = 80.0; N = int(SR * DUR)
def pluck(freq, secs=4.0):
    L = int(SR * secs); period = int(SR / freq)
    buf = rng.uniform(-1, 1, period); outp = np.zeros(L)
    for i in range(L):
        outp[i] = buf[i % period]
        buf[i % period] = 0.4985 * (buf[i % period] + buf[(i + 1) % period])
    env = np.minimum(1, np.arange(L) / (SR * 0.004))
    return outp * env
notes = [62, 64, 66, 69, 71, 74, 76, 78, 81]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
cache = {m: pluck(hz(m)) for m in notes}
piano = np.zeros((N, 2)); tpos = 0.0
while tpos < DUR - 0.5:
    m = notes[rng.integers(len(notes))]
    s = int(tpos * SR); x = cache[m] * rng.uniform(0.5, 0.9)
    idx = (s + np.arange(len(x))) % N
    p = 0.3 + 0.4 * (notes.index(m) / len(notes))
    piano[idx, 0] += x * (1 - p); piano[idx, 1] += x * p
    if rng.uniform() < 0.3:  # a soft fifth below now and then
        x2 = cache[notes[max(0, notes.index(m) - 3)]] * 0.4
        idx2 = (s + np.arange(len(x2))) % N
        piano[idx2] += x2[:, None] * 0.5
    tpos += rng.choice([1.6, 2.4, 3.2, 4.0])
ir = rng.standard_normal(int(SR * 2.5)) * np.exp(-np.arange(int(SR * 2.5)) / (SR * 0.6)) * 0.02
piano = np.stack([piano[:, 0] + circ_convolve(piano[:, 0], ir), piano[:, 1] + circ_convolve(piano[:, 1], ir)], axis=1)
k = np.hanning(9); k /= k.sum()
piano = np.stack([circ_convolve(piano[:, c], np.pad(k, (0, 0))) for c in range(2)], axis=1)
save('piano.mp3', piano)

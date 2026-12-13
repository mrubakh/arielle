"""Makes Arielle's ambient sound bed: a soft, slowly changing 96-second pad that loops seamlessly.

Usage: python make_bed.py OUT.mp3  (the app's pad.mp3 is this output turned down 6.3 dB to match the other loops)   (needs numpy, soundfile, ffmpeg)
Four chords drift into each other, with a few quiet bell notes on top. Everything wraps
around the loop point, so it repeats without a seam.
"""
import subprocess, sys, tempfile
import numpy as np
import soundfile as sf

SR, DUR = 44100, 96.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(11)

def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)

# D major 9, B minor 7, G major 7, A sus 2: warm, open, never resolving hard.
chords = [[50, 57, 62, 66, 69, 76], [47, 54, 59, 62, 66, 69], [43, 50, 55, 59, 62, 66], [45, 52, 57, 59, 64, 69]]
seg = DUR / len(chords)

def window(center):
    """A smooth bump around center, wrapping around the loop."""
    d = (t - center + DUR / 2) % DUR - DUR / 2
    return np.clip(np.cos(np.pi * d / (seg * 1.6)), 0, None) ** 2

left = np.zeros(N); right = np.zeros(N)
for i, chord in enumerate(chords):
    w = window(i * seg + seg / 2)
    for j, m in enumerate(chord):
        f = hz(m)
        amp = 0.22 / (1 + j * 0.45)
        ph = rng.uniform(0, 2 * np.pi)
        wob = 1 + 0.0015 * np.sin(2 * np.pi * rng.integers(1, 4) * t / DUR)
        left += w * amp * np.sin(2 * np.pi * f * t * wob + ph)
        right += w * amp * np.sin(2 * np.pi * f * 1.0015 * t * wob + ph + 0.7)

# Soft bell notes from the D major pentatonic, placed at random, tails wrapping around.
scale = [74, 76, 78, 81, 83, 86]
for k in range(14):
    start = rng.uniform(0, DUR)
    f = hz(scale[rng.integers(len(scale))])
    d = (t - start) % DUR
    env = (1 - np.exp(-d / 0.08)) * np.exp(-d / 2.8)
    note = 0.07 * env * (np.sin(2 * np.pi * f * d) + 0.25 * np.sin(2 * np.pi * 2 * f * d))
    pan = rng.uniform(0.25, 0.75)
    left += note * (1 - pan); right += note * pan

# A gentle low-pass so nothing is bright or buzzy.
k = np.hanning(25); k /= k.sum()
left = np.convolve(np.concatenate([left[-50:], left, left[:50]]), k, 'same')[50:-50]
right = np.convolve(np.concatenate([right[-50:], right, right[:50]]), k, 'same')[50:-50]

stereo = np.stack([left, right], axis=1)
stereo /= np.abs(stereo).max() / 0.5
with tempfile.NamedTemporaryFile(suffix='.wav') as w:
    sf.write(w.name, stereo, SR)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w.name, '-b:a', '96k', sys.argv[1]], check=True)

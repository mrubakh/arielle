"""Makes Arielle's ambient sound bed: a soft, seamless 64-second pad.

Usage: python make_bed.py OUT.mp3   (needs numpy, soundfile, ffmpeg)
Every frequency and swell completes whole cycles in 64 seconds, so it loops without a click.
"""
import subprocess, sys, tempfile
import numpy as np
import soundfile as sf

SR, DUR = 44100, 64.0
t = np.arange(int(SR * DUR)) / SR

def tone(freq, amp, swell_cycles, phase=0.0):
    f = round(freq * DUR) / DUR  # whole cycles per loop
    swell = 0.55 + 0.45 * np.sin(2 * np.pi * swell_cycles * t / DUR + phase)
    return amp * swell * np.sin(2 * np.pi * f * t)

# A warm D major add9 spread, gently swelling at different rates.
notes = [(73.42, .20, 1), (110.0, .16, 2), (146.83, .13, 3), (185.0, .09, 2), (220.0, .08, 4), (329.63, .05, 3)]
left = sum(tone(f, a, c, i) for i, (f, a, c) in enumerate(notes))
right = sum(tone(f * 1.002, a, c, i + 1.3) for i, (f, a, c) in enumerate(notes))

# A breath of air: filtered noise, looped by crossfading its own ends.
rng = np.random.default_rng(7)
noise = rng.standard_normal(len(t))
kernel = np.hanning(400); kernel /= kernel.sum()
air = np.convolve(noise, kernel, mode='same') * 0.35
fade = int(SR * 2)
air[:fade] = air[:fade] * np.linspace(0, 1, fade) + air[-fade:] * np.linspace(1, 0, fade)
air[-fade:] = air[:fade]  # make the ends match
air = np.roll(air, -fade // 2)

stereo = np.stack([left + air, right + air], axis=1)
stereo /= np.abs(stereo).max() / 0.6
with tempfile.NamedTemporaryFile(suffix='.wav') as w:
    sf.write(w.name, stereo, SR)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w.name, '-b:a', '96k', sys.argv[1]], check=True)

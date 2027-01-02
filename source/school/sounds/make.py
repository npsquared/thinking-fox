# Make the game's classroom sound loops from CC0 Freesound recordings. Usage: python3 -I make.py SRC_DIR OUT_DIR
import sys, subprocess, numpy as np, os
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True); SR = 24000
def load(i, a=0, d=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(a)] + (['-t', str(d)] if d else []) + ['-i', f'{src}/{i}.flac', '-ac', '1', '-ar', str(SR), '-af',
           'highpass=f=90,lowpass=f=6500,acompressor=threshold=-30dB:ratio=3:attack=30:release=500:makeup=1,alimiter=limit=0.5', '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
def level(x, db): return x * (10 ** (db / 20) / rms(x))
def put(bed, x, at, db):
    x = level(x, db); i = int(at * SR); n = min(len(x), len(bed) - i); f = np.minimum(1, np.arange(n) / (SR * .3)) * np.minimum(1, (n - np.arange(n)) / (SR * .6)); bed[i:i + n] += x[:n] * f
def loop(x, X=2.0):  # the last X seconds fade into the first, so the end joins the start without a seam
    n = int(X * SR); t = np.linspace(0, np.pi / 2, n); y = x[:-n].copy(); y[:n] = x[:n] * np.sin(t) + x[-n:] * np.cos(t); return y
def save(name, x, tame=True):
    if tame:  # no sudden bangs: peaks are held within 12 dB of the room's own level
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'alimiter=level_in=1:limit=0.25:attack=4:release=120:level=false', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).copy()
    x = x / max(1e-9, np.max(np.abs(x))) * .9 if np.max(np.abs(x)) > .9 else x
    raw = x.astype(np.float32).tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '32k', f'{out}/{name}.mp3'], input=raw, check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', f'{out}/{name}.wav'], input=raw, check=True)
    print(name, round(len(x) / SR, 1), 's', os.path.getsize(f'{out}/{name}.mp3') // 1024, 'KB')
# Block Corner: children murmuring at play, with toys and Lego now and then
c = level(load(188210), -24); c = np.concatenate([c, c[int(2 * SR):]])  # about 58 s
for at, i, db in ((5, 422157, -31), (21, 422146, -30), (37, 422157, -32), (48, 422146, -31)): put(c, load(i), at, db)
save('corner', loop(c))
# Classroom: a real class at work: pencils, paper, a cough, soft voices
save('class', loop(level(load(506446), -24)))
# Snack Time: a kindergarten lunchroom, with cups and plates from a cafe underneath
l = level(load(449967), -24); put(l, load(324668, 0, 41), 2, -33); save('lunch', loop(l))
# the hand bell down the hall as a lesson starts
b = load(352242); b = b[: int(3.2 * SR)] * np.minimum(1, (int(3.2 * SR) - np.arange(int(3.2 * SR))) / (SR * 1.0)); save('bell', level(b, -22), tame=False)

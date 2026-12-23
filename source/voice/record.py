"""Record the storyteller's lines with Kokoro (Apache 2.0), voice af_heart, a touch brighter.
Usage: record.py OUTDIR SHARD SHARDS   (needs kokoro-onnx, m/model.onnx and m/voices.npz in the working folder)"""
import os, re, subprocess, sys, zlib
import numpy as np, onnxruntime as rt
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lines import lines
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()
BRIGHT, SPEED, SR = 1.06, .9, 24000
SPOKEN = {'Feed Ellie!': 'Now, feed Ellie!', 'Ah... ah... ACHOO!': '/ˈɑːː/ // /ˈɑːː/ // /ɑːtʃˈuː!/', 'Ah... ah... oh no, Ellie!': '/ˈɑːː/ // /ˈɑːː/ // Oh no, Ellie!'}
def spoken(t):
    t = SPOKEN.get(t, t); t = re.sub(r'^makes (\d+)!', r'that makes \1!', t); t = re.sub(r'^makes (\d+)\?', r'equals \1?', t); t = re.sub(r'\d+', lambda m: ONES[int(m[0])], t.replace('Achoo!', 'Ah-choo!'))
    return t[0].upper() + t[1:] + ('' if t[-1] in '.!?:/' else ',')
name = lambda t: '%08x' % zlib.crc32(t.encode())
def trim(x):
    e = np.sqrt(np.convolve(x ** 2, np.ones(240) / 240, 'same')); on = np.where(e > .005)[0]
    return x[max(0, on[0] - 480):on[-1] + 1800]
if __name__ == '__main__':
    out, i, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); only = set(sys.argv[4:]); os.makedirs(out, exist_ok=True)
    o = rt.SessionOptions(); o.intra_op_num_threads = 1
    k = Kokoro.from_session(rt.InferenceSession('m/model.onnx', o, providers=['CPUExecutionProvider']), 'm/voices.npz')
    for t in lines()[i::n]:
        f = f'{out}/{name(t)}.mp3'
        if os.path.exists(f): continue
        x = np.concatenate([np.r_[trim(np.squeeze(k.create(p.strip(' /'), voice='af_heart', speed=SPEED, lang='en-us', is_phonemes=p.strip().startswith('/'))[0])), np.zeros(9000 if ' // ' in spoken(t) else 0, np.float32)] for p in spoken(t).split(' // ')]) # // is a pause
        loud = np.sqrt((x[np.abs(x) > .02] ** 2).mean()); x = x * (.16 / loud); x = np.tanh(x * 1.05) / 1.05
        fade = np.linspace(0, 1, 120); x[:120] *= fade; x[-600:] *= np.linspace(1, 0, 600)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(int(SR * BRIGHT)), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '32k', f], input=x.astype(np.float32).tobytes(), check=True)

"""Pack the recordings into ../voices.json, which build.py puts inside the page. Usage: pack.py CLIPS"""
import base64, json, os, sys, zlib
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from lines import lines
read = lambda t: open(f'{sys.argv[1]}/{zlib.crc32(t.encode()):08x}.mp3', 'rb').read()
json.dump({t: base64.b64encode(read(t)).decode() for t in lines()}, open(os.path.join(here, '..', 'voices.json'), 'w'), separators=(',', ':'))

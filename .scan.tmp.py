import sys, struct, zlib
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB"); W,H = im.size
x0,y0,x1,y1,scale = [float(v) for v in sys.argv[2:7]]
px = im.load()
def dark(c, t): return sum(c) < t
# rows inside cell 1 (x0..x1) : report ink rows (non-white) as runs
runs=[]; cur=None
for y in range(int(y0*scale), int(y1*scale)):
    ink = any(sum(px[x,y]) < 600 for x in range(int(x0*scale), int(x1*scale)))
    if ink and cur is None: cur=y
    if not ink and cur is not None: runs.append((cur/scale, y/scale)); cur=None
if cur is not None: runs.append((cur/scale, y1))
for a,b in runs: print(f"{a:.1f}-{b:.1f}")

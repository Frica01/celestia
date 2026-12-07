from pathlib import Path
import base64, hashlib, sys
p = Path(__file__).resolve().parents[1]
def read(n): return (p/n).read_bytes()
def sha(b): return hashlib.sha256(b).hexdigest()
engine = b''.join(read(f'vendor/babylonjs/parts/{i:02}.txt') for i in range(12))
assert sha(engine) == 'd7d3bb93f01d3dbdfca8a0ec8bd3baf3a8f5979ae7585535c12efc28a489686c'
asset = read('assets/CELESTIA-MINI.glb')
assert sha(asset) == '79eb007e8ec2ae8364ec26211c61b4f122c1bd88a31e652b3d818c4563774b0e'
out = read('baseline/page-shell.html') + b'<script id="asset" type="application/octet-stream">' + base64.b64encode(asset) + b'</script>'
out += b'<script id="third-party-license" type="text/plain">' + read('vendor/THIRD-PARTY.txt') + b'</script>'
for s in [engine,read('vendor/babylonjs-loaders/runtime.js'),read('rig.js'),read('baseline/mini4.js')]: out += b'<script>' + s + b'\n</script>'
out += b'</body></html>'
assert sha(out) == 'b8127bece5677d7316bca5af2a8db12bc2b2c2cecb7f0b5460150ea3b1404f20'
dst = Path(sys.argv[1] if len(sys.argv)>1 else 'CELESTIA-MINI-IV-STABLE.html')
with dst.open('xb') as f: f.write(out)
print(sha(out),dst)

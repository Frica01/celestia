from PIL import Image,ImageDraw
from pathlib import Path
import hashlib
p=Path('_source');p.mkdir(exist_ok=True)
im=Image.new('RGB',(512,512),(128,128,128));d=ImageDraw.Draw(im)
# Original isolated snow-covered scholar rock, stylized hand-authored 2D silhouette.
# Neutral background, 85% framing; no third-party photograph or renderer input.
d.polygon([(53,389),(70,315),(124,268),(148,160),(205,89),(268,55),(340,92),(384,164),(447,235),(459,363),(413,430),(316,454),(176,445),(98,428)],fill='#819eaf')
d.polygon([(53,389),(124,268),(205,89),(268,55),(220,189),(176,333),(176,445),(98,428)],fill='#a8c2ca')
d.polygon([(268,55),(340,92),(384,164),(447,235),(459,363),(413,430),(316,454),(319,327),(361,245),(291,185)],fill='#59788e')
d.polygon([(53,389),(176,333),(319,327),(459,363),(413,430),(316,454),(176,445),(98,428)],fill='#718e9f')
d.polygon([(124,268),(148,160),(205,89),(268,55),(340,92),(384,164),(351,187),(292,174),(264,202),(231,174),(198,224),(168,220)],fill='#edf5f3')
d.polygon([(124,268),(168,220),(198,224),(231,174),(220,245),(172,281)],fill='#cfdfdf')
d.polygon([(292,174),(351,187),(384,164),(411,197),(370,209),(330,196)],fill='#b6cbd6')
d.polygon([(69,356),(112,315),(151,324),(176,333),(146,356),(103,347)],fill='#e6f0ed')
d.polygon([(320,327),(361,292),(411,303),(439,340),(402,350),(369,333)],fill='#d7e7e6')
im.save(p/'snow-rock-input.png')
print(hashlib.sha256((p/'snow-rock-input.png').read_bytes()).hexdigest())

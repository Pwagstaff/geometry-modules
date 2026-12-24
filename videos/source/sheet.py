import sys,glob,re
from PIL import Image
v=sys.argv[1];F=sorted(glob.glob(f'st_{v}_*.jpg'));I=[Image.open(f) for f in F];S=Image.new('RGB',(1930,sum(i.height for i in I)));y=0
for i in I:S.paste(i,(0,y));y+=i.height
S.save(f'/tmp/{v}.jpg',quality=85)

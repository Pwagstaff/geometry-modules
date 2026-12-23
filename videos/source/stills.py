import sys;from lib import *;from PIL import Image,ImageDraw,ImageFont;import io
vid=sys.argv[1];
ts=[float(x) for x in sys.argv[2:]]
port=serve()
with sync_playwright() as p:
    b,g=page(p,vid,port);D=g.evaluate('D');C=sorted(D['cues'].items(),key=lambda k:k[1])
    if not ts:
        n=int(D['len']//2.6);ts=[1+i*(D['len']-1.6)/(n-1) for i in range(n)]
    ims=[];F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
    for t in ts:
        d=g.evaluate('t=>frames_(t*30,1,30)[0]',t);im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[-1])));im.thumbnail((640,360));cap=next((c[2] for c in D['caps'] if c[0]<=t<c[1]),'');dr=ImageDraw.Draw(im);dr.text((8,338),f'{t:.1f}s  {cap}',fill='#a00',font=F);ims.append(im)
    per=12
    for k in range(0,len(ims),per):
        s=ims[k:k+per];M=Image.new('RGB',(1930,(len(s)+2)//3*364),'grey')
        for i,im in enumerate(s):M.paste(im,(i%3*644,i//3*364))
        M.save(f'st_{vid}_{k//per}.jpg',quality=88);print(f'st_{vid}_{k//per}.jpg')
    b.close()

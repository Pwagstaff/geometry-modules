"""Makes videos/rotations.mp3 and prints the start time of each part."""
import re,json,subprocess,numpy as np,soundfile as sf,kokoro_onnx,sys
V=sys.argv[1] if len(sys.argv)>1 else 'af_heart'
k=kokoro_onnx.Kokoro('kokoro-v1.0.int8.onnx','voices-v1.0.bin')
h=open('/home/claude/geometry-modules/videos/rotations.html').read()
L=re.findall(r"^ \{s:'(.*?)',d:",h,re.M);assert len(L)==10
SAY=lambda s:s.replace('’',"'").replace('6, 2 becomes 2, 6','six, two. becomes two, six').replace('at 6, 2','at six, two').replace('negative 2, 6','negative two, six').replace('gives you 2, negative 6','gives you two, negative six').replace('negative 6, negative 2','negative six, negative two').replace('at 3, 5','at three, five').replace('get 5, 3','get five, three').replace('at 5, negative 3','at five, negative three').replace('six, two. becomes','six, two, becomes')
out=[];at=[];n=0;talk=[]
for i,s in enumerate(L):
    a,r=k.create(SAY(s),voice=V,speed=.95,lang='en-us');nz=np.where(np.abs(a)>.01)[0];a=a[max(0,nz[0]-800):nz[-1]+2400]
    at.append(round(n/r,2));talk.append(round(len(a)/r,2));gap=5.0 if i==7 else .55
    out+=[a,np.zeros(int(gap*r),dtype=a.dtype)];n+=len(a)+int(gap*r)
    if '-v' in sys.argv:print(k.tokenizer.phonemize(SAY(s),'en-us'))
x=np.concatenate(out);x=x/np.abs(x).max()*.89;sf.write('r.wav',x,r)
o=sys.argv[2] if len(sys.argv)>2 and sys.argv[2][0]!='-' else '/home/claude/geometry-modules/videos/rotations.mp3'
subprocess.run(['ffmpeg','-v','error','-y','-i','r.wav','-ac','1','-b:a','48k',o],check=True)
print(json.dumps({'at':at,'talk':talk,'len':round(len(x)/r,2)}))

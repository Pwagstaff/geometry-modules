import sys,json,subprocess,re,soundfile as sf,numpy as np,difflib
from asr import hear
W='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
n=lambda s:re.sub(r'[^a-z0-9 ]',' ',s.lower().replace('’',"'").replace("'",'')).split()
for v in sys.argv[1:]:
    f=f'out/{v}.mp4';d=json.load(open(f'audio/{v}.json'));L=d['len']
    subprocess.run(f"ffmpeg -v error -y -i {f} -vf fps=1/3,scale=480:-1,tile=6x6 -frames:v 1 w_{v}.jpg",shell=True)
    subprocess.run(f'ffmpeg -v error -y -i {f} -ac 1 -ar 16000 /tmp/w.wav',shell=True);a,r=sf.read('/tmp/w.wav')
    print('##',v,'len',round(len(a)/r,1),'script',round(L,1),'peak',round(float(abs(a).max()),2))
    c=d['cues']
    for i,p in enumerate(d['tr']):
        s,e=c[f'B{i}'],c[f'E{i}'];h=''
        t=s
        while t<e:h+=' '+hear(a[int(t*r):int(min(e+.15,t+28)*r)],r);t+=28
        x,y=n(p['say']),n(h);m=difflib.SequenceMatcher(None,x,y,autojunk=False)
        o=[(' '.join(x[a1:a2]),' '.join(y[b1:b2])) for g,a1,a2,b1,b2 in m.get_opcodes() if g!='equal']
        if o:print(i,o)

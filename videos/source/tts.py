"""Voice: Kokoro (af_heart). Reads scripts/<id>.json, writes audio/<id>.wav and audio/<id>.json (cue times, caption times)."""
import kokoro_onnx,soundfile as sf,numpy as np,json,re,hashlib,os,sys,phonemizer
from misaki.espeak import EspeakFallback
SR=24000
L=dict(A='ˈA',B='bˈi',C='sˈi',D='dˈi',E='ˈi',F='ˈɛf',G='ʤˈi',H='ˈAʧ',I='ˈI',J='ʤˈA',K='kˈA',L='ˈɛl',M='ˈɛm',N='ˈɛn',O='ˈO',P='pˈi',Q='kjˈu',R='ˈɑɹ',S='ˈɛs',T='tˈi',U='jˈu',V='vˈi',W='dˈʌbᵊlju',X='ˈɛks',Y='wˈI',Z='zˈi')
FIX={'similar':'sˈɪmələɹ','congruent':'kənɡɹˈuənt','vertex':'vˈɜɹtˌɛks','vertices':'vˈɜɹtəsˌiz','hypotenuse':'hIpˈɑtᵊnˌus','bisector':'bˈIsˌɛktəɹ','leg':'lˈɛɡ','straightedge':'stɹˈAtˌɛʤ','perpendicular':'pˌɜɹpᵊndˈɪkjələɹ'}
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path());EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
B=None;KK=None
def ph(t):
    global B
    if B is None:B=phonemizer.backend.EspeakBackend(language='en-us',preserve_punctuation=True,with_stress=True,tie='^')
    out='';t=re.sub(r'(?<=\w)-(?=\w)',' ',t)
    for part in re.split(r'(\{[A-Z]+\}|\b(?:'+'|'.join(FIX)+r')\b)',t,flags=re.I):
        if not part:continue
        if part[0]=='{':out+=' '+' '.join(L[c] for c in part[1:-1])+' ';continue
        if part.lower() in FIX:out+=' '+FIX[part.lower()]+' ';continue
        if not re.search(r'[A-Za-z0-9]',part):out+=part;continue
        lead=re.match(r'^[\s.,!?;:]*',part).group();trail=re.search(r'[\s.,!?;:—]*$',part).group()
        p=B.phonemize([part.strip(' .,!?;:').replace('-',' ')])[0].strip()
        for a,b in EspeakFallback.E2M:p=p.replace(a,b)
        p=re.sub(r'(\S)\u0329',r'ᵊ\1',p).replace(chr(809),'')
        for a,b in(('o^ʊ','O'),('ɜːɹ','ɜɹ'),('ɜː','ɜɹ'),('ɪə','iə'),('ː',''),('o','ɔ'),('^',''),('ɹɹ','ɹ')):p=p.replace(a,b)
        out+=lead+p+trail
    return re.sub(r'\s+([.,!?;:])',r'\1',re.sub(r'\s+',' ',out)).strip()
def synth(text,voice,speed):
    global KK
    p=ph(text);h=hashlib.md5(f'{p}|{voice}|{speed}|2'.encode()).hexdigest()[:16];f=f'cache/{h}.npy'
    if os.path.exists(f):return np.load(f),p
    if KK is None:KK=kokoro_onnx.Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
    bad=[c for c in p if c not in KK.tokenizer.vocab]
    if bad:print('  not in voice alphabet:',bad,p)
    a,r=KK.create(p,voice=voice,speed=speed,is_phonemes=True);assert r==SR
    z=np.where(np.abs(a)>.008)[0];a=a[max(0,z[0]-600):z[-1]+1800].astype('float32')
    a[:120]*=np.linspace(0,1,120);a[-600:]*=np.linspace(1,0,600);np.save(f,a);return a,p
clean=lambda t:re.sub(r'\s+',' ',re.sub(r'\^\w+|<[\d.]+>|\*','',t).replace('{','').replace('}','')).strip()
def chunks(t,mx=78):
    """captions: at most two lines of 39 letters, broken at natural spots"""
    if len(t)<=mx:return[t]
    best=None
    for m in re.finditer(r'[.,?!:;] | (?=and |so |to |of |is |the |that |with |because |but |or )',t):
        k=m.end();sc=abs(k-len(t)/2)+(0 if t[m.start()] in '.,?!:;' else 14)
        if k>12 and len(t)-k>12 and(best is None or sc<best[0]):best=(sc,k)
    k=best[1] if best else t.rfind(' ',0,mx)
    return chunks(t[:k].strip(),mx)+chunks(t[k:].strip(),mx)
def build(vid,voice='af_heart',speed=.94):
    S=json.load(open(f'scripts/{vid}.json'));voice=S.get('voice',voice);speed=S.get('speed',speed);out=[];n=0;cues={};caps=[];tr=[]
    lead=S.get('lead',.6);out.append(np.zeros(int(lead*SR),'float32'));n+=len(out[0])
    for bi,b in enumerate(S['beats']):
        cues[f'B{bi}']=n/SR;said=[]
        for sent in [x for x in b['say'].split('|') if x.strip()]:
            pause=0;m=re.search(r'<([\d.]+)>\s*$',sent)
            if m:pause=float(m.group(1));sent=sent[:m.start()]
            tx=clean(sent);
            if tx:
                raw=re.sub(r'\^\w+','',sent).strip();a,p=synth(raw,voice,speed);d=len(a)/SR;t0=n/SR
                for m in re.finditer(r'\^(\w+)',sent):
                    pre=re.sub(r'\^\w+','',sent[:m.start()]);fr=len(ph(pre))/max(1,len(p)) if clean(pre) else 0
                    if m.group(1) in cues:raise SystemExit(f'{vid}: cue {m.group(1)} used twice')
                    cues[m.group(1)]=round(t0+max(0,fr*(d-.1)-.04),3)
                cs=chunks(tx);tot=sum(map(len,cs));x=t0
                for c in cs:e=x+d*len(c)/tot;caps.append([round(x,3),round(e,3),c]);x=e
                out.append(a);n+=len(a);said.append(tx)
            if pause:cues[f'P{bi}']=round(n/SR,3)
            g=int((.30+pause)*SR);out.append(np.zeros(g,'float32'));n+=g
        cues[f'E{bi}']=n/SR-.3;tr.append({'say':' '.join(said),'see':b.get('see','')})
        g=int(b.get('gap',.35)*SR);out.append(np.zeros(g,'float32'));n+=g
    g=int(S.get('tail',1.6)*SR);out.append(np.zeros(g,'float32'));n+=g
    x=np.concatenate(out);x=x/np.abs(x).max()*.8
    for i in range(len(caps)-1):caps[i][1]=min(caps[i+1][0],caps[i][1]+.6)
    os.makedirs('audio',exist_ok=True);sf.write(f'audio/{vid}.wav',x,SR);json.dump({'id':vid,'title':S['title'],'len':round(n/SR,3),'cues':cues,'caps':caps,'tr':tr,'voice':voice,'amp':([round(float(np.sqrt((x[i:i+800]**2).mean())),3) for i in range(0,len(x),800)] if S.get('amp') else [])},open(f'audio/{vid}.json','w'))
    print(vid,S['title'],round(n/SR,1),'s',sum(len(t['say'].split()) for t in tr),'words',voice);return n/SR
if __name__=='__main__':
    os.makedirs('cache',exist_ok=True)
    for v in sys.argv[1:]:build(v)

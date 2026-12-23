import numpy as np
SR=24000
def env(n,a,d):t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-t/d)
def tone(f,d,dec,a=.004,h=(1,.25,.08)):
    n=int(d*SR);t=np.arange(n)/SR;return sum(k*np.sin(2*np.pi*f*(i+1)*t) for i,k in enumerate(h))*env(n,a,dec)
rng=np.random.default_rng(3)
def noise(d,lo,hi,shape):
    n=int(d*SR);x=rng.standard_normal(n);F=np.fft.rfft(x);f=np.fft.rfftfreq(n,1/SR);F*=np.exp(-((f-lo)/(hi))**2);y=np.fft.irfft(F,n);y/=np.abs(y).max();return y*shape(np.linspace(0,1,n))
def pop():
    n=int(.12*SR);t=np.arange(n)/SR;f=420+500*np.exp(-t/.02);return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.003,.035)
S={'pop':.10*pop(),'tap':.09*tone(210,.12,.025,.002)+0,'whoosh':.05*noise(.5,900,700,lambda u:np.sin(np.pi*u)**2),'draw':.035*noise(1.3,2600,1300,lambda u:np.sin(np.pi*u)**.5*(.7+.3*np.sin(60*u)))}
def seq(l):
    n=int(max(t for t,_ in l)*SR)+max(len(x) for _,x in l);o=np.zeros(n)
    for t,x in l:i=int(t*SR);o[i:i+len(x)]+=x
    return o
S['ding']=.07*seq([(0,tone(784,.7,.18)),(.09,tone(1175,.8,.22))]);S['no']=.07*seq([(0,tone(330,.35,.09)),(.13,tone(262,.45,.12))])
S['intro']=.075*seq([(0,tone(523,.8,.2)),(.11,tone(659,.8,.2)),(.22,tone(784,1.1,.3))])
def mix(voice,cues,ev,intro=True):
    x=voice.astype('float64').copy()
    def add(k,t):
        y=S[k];i=int(max(0,t)*SR);m=min(len(y),len(x)-i)
        if m>0:x[i:i+m]+=y[:m]
    if intro:add('intro',.02)
    for e in ev:add(e[1],cues[e[0]]+(e[2] if len(e)>2 else 0))
    return x/max(1,np.abs(x).max()/.95)

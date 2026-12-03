import json, numpy as np, soundfile as sf
sr=44100;TL=json.load(open('timeline.json'));total=TL['total']+.4;N=int(total*sr)
segs=TL['segments'];first=lambda n,i=0:[s for s in segs if s['scene']==n][i]
mtof=lambda m:440*2**((m-69)/12)
def add(b,x,at):
    i=int(at*sr);j=min(len(b),i+len(x))
    if 0<=i<len(b):b[i:j]+=x[:j-i]
def env(n,a,d):t=np.arange(n)/sr;return np.minimum(1,t/a)*np.exp(-t*d)
def pluck(f,a,d=.6):n=int(d*sr);t=np.arange(n)/sr;w=np.sign(np.sin(2*np.pi*f*t))*.3+np.sin(2*np.pi*f*t);w=np.convolve(w,np.ones(8)/8,'same');return (w*env(n,.003,6)*a).astype(np.float32)
def pad(f,d,a):n=int(d*sr);t=np.arange(n)/sr;w=sum(np.sin(2*np.pi*f*(1+k)*t) for k in (0,.004,-.004))/3;return (w*np.minimum(1,t/.3)*np.minimum(1,(d-t)/.3)*a).astype(np.float32)
def kick(a):n=int(.35*sr);t=np.arange(n)/sr;f=50*(1+3*np.exp(-t*30));return (np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*8)*a).astype(np.float32)
def hat(a):n=int(.05*sr);return (np.random.randn(n)*env(n,.001,80)*a).astype(np.float32)
def snare(a):n=int(.2*sr);t=np.arange(n)/sr;return ((np.random.randn(n)*.7+np.sin(2*np.pi*190*t)*.5)*np.exp(-t*18)*a).astype(np.float32)
mus=np.zeros(N,np.float32);bpm=104;b=60/bpm;bar=4*b
prog=[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,67]]
x=0;k=0
while x<total-.5:
    ch=prog[k%4]
    for m in ch:add(mus,pad(mtof(m),bar+.2,.018),x)
    add(mus,pad(mtof(ch[0]-24),bar,.06),x)
    for i in range(8):
        tt=x+i*b/2;add(mus,pluck(mtof(ch[[0,2,1,3,2,1,3,2][i]]+12),.03),tt);add(mus,hat(.05 if i%2 else .03),tt)
    for i in range(4):
        tt=x+i*b
        if x>=first('hook',1)['start']-.1: add(mus,kick(.32),tt) if i%2==0 else add(mus,snare(.12),tt)
    x+=bar;k+=1
fo=int(1*sr);mus[-fo:]*=np.linspace(1,0,fo)
sfx=np.zeros(N,np.float32)
def whoosh(at):n=int(.3*sr);y=np.convolve(np.random.randn(n),np.ones(8)/8,'same')*np.sin(np.linspace(0,np.pi,n))**2*.09;add(sfx,y.astype(np.float32),at)
def pop(at,f0=600):n=int(.1*sr);t=np.arange(n)/sr;f=f0+1500*t/.1;add(sfx,(np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*35)*.25).astype(np.float32),at)
for sc in ['n1','n2','n3','cta']:whoosh(first(sc)['start']-.3);pop(first(sc)['start']-.05)
for i in range(3):pop(first('n1',1)['start']+i*.45+.6,500+i*120)
for i in range(6):add(sfx,hat(.08),first('hook')['start']+.4+i*.07)
nar,nsr=sf.read('narration.wav',dtype='float32');idx=(np.arange(int(len(nar)*sr/nsr))*nsr/sr).astype(int);nar=nar[idx]
vo=np.zeros(N,np.float32);vo[:min(N,len(nar))]=nar[:N]
e=np.convolve(np.abs(vo),np.ones(int(.15*sr))/int(.15*sr),'same');duck=1-.45*np.clip(e/(e.max()*.25),0,1)
mix=vo+mus*duck+sfx;mix=np.tanh(mix*1.1)/np.tanh(1.1);mix=mix/np.abs(mix).max()*.93
sf.write('mix.wav',np.stack([mix,mix],1),sr);print('ok',total)

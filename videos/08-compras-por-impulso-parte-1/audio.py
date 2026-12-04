import json, numpy as np, soundfile as sf, os
P=os.environ.get('PART','1');sr=44100;TL=json.load(open(f'timeline{P}.json'));total=TL['total']+.4;N=int(total*sr)
segs=TL['segments'];first=lambda n,i=0:[s for s in segs if s['scene']==n][i]
scenes=list(dict.fromkeys(s['scene'] for s in segs))
mtof=lambda m:440*2**((m-69)/12)
rng=np.random.default_rng(3)
def add(b,x,at):
    i=int(at*sr);j=min(len(b),i+len(x))
    if 0<=i<len(b):b[i:j]+=x[:j-i]
def env(n,a,d):t=np.arange(n)/sr;return np.minimum(1,t/a)*np.exp(-t*d)
def pluck(f,a,d=.5):n=int(d*sr);t=np.arange(n)/sr;w=np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*8);return (w*env(n,.003,7)*a).astype(np.float32)
def pad(f,d,a):n=int(d*sr);t=np.arange(n)/sr;w=sum(np.sin(2*np.pi*f*(1+k)*t) for k in (0,.004,-.004))/3;return (w*np.minimum(1,t/.3)*np.minimum(1,np.maximum(0,(d-t))/.3)*a).astype(np.float32)
def kick(a):n=int(.3*sr);t=np.arange(n)/sr;f=48*(1+3*np.exp(-t*30));return (np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*9)*a).astype(np.float32)
def hat(a):n=int(.04*sr);return (rng.standard_normal(n)*env(n,.001,90)*a).astype(np.float32)
def clap(a):n=int(.18*sr);t=np.arange(n)/sr;return (rng.standard_normal(n)*np.exp(-t*22)*a).astype(np.float32)
mus=np.zeros(N,np.float32);bpm=112 if P=='1' else 118;b=60/bpm;bar=4*b
prog=[[57,60,64,67],[53,57,60,64],[60,64,67,71],[55,59,62,67]] if P=='1' else [[60,64,67,71],[57,60,64,69],[53,57,60,65],[55,59,62,67]]
x=0;k=0
while x<total-.5:
    ch=prog[k%4]
    for m in ch:add(mus,pad(mtof(m),bar+.2,.016),x)
    add(mus,pad(mtof(ch[0]-24),bar,.055),x)
    for i in range(8):
        tt=x+i*b/2;add(mus,pluck(mtof(ch[[0,2,1,3,2,1,3,2][i]]+12),.028),tt);add(mus,hat(.045 if i%2 else .025),tt)
    for i in range(4):
        tt=x+i*b;add(mus,kick(.3),tt) if i%2==0 else add(mus,clap(.07),tt)
    x+=bar;k+=1
fo=int(1.2*sr);mus[-fo:]*=np.linspace(1,0,fo)
sfx=np.zeros(N,np.float32)
def whoosh(at):n=int(.35*sr);y=np.convolve(rng.standard_normal(n),np.ones(10)/10,'same')*np.sin(np.linspace(0,np.pi,n))**2*.1;add(sfx,y.astype(np.float32),at)
def pop(at,f0=600):n=int(.09*sr);t=np.arange(n)/sr;f=f0+1400*t/.09;add(sfx,(np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*35)*.2).astype(np.float32),at)
def tick(at):n=int(.05*sr);t=np.arange(n)/sr;add(sfx,(np.sin(2*np.pi*1900*t)*np.exp(-t*100)*.16).astype(np.float32),at)
def ding(at):
    for k,f in enumerate([1046.5,1568]):n=int(.6*sr);t=np.arange(n)/sr;add(sfx,(np.sin(2*np.pi*f*t)*np.exp(-t*6)*.14).astype(np.float32),at+k*.08)
def buzz(at):n=int(.35*sr);t=np.arange(n)/sr;w=np.sign(np.sin(2*np.pi*100*t));add(sfx,(w*np.minimum(1,(.35-t)/.08)*.07).astype(np.float32),at)
for sc in scenes[1:]:whoosh(first(sc)['start']-.35)
for s in segs:pop(s['start']-.02,500+(hash(s['text'])%5)*90)
if P=='1':
    a=first('a1',1)['start'];[tick(a+i*.5) for i in range(int((first('a1',3)['start']-a)/.5))]
    for i in range(3):pop(first('hook')['start']+.15+i*.6+.05,700)
    ding(first('a2',2)['start']+1.4);buzz(first('a2',3)['start']+.1);buzz(first('end')['start']+.6)
    for i in range(3):ding(first('a4',2)['start']+i*.35)
else:
    for i in range(4):pop(first('d2')['start']+.7+i*.35,400)
    ding(first('d5',1)['start']+.9);ding(first('end',1)['start']);ding(first('end',1)['start']+.3)
nar,nsr=sf.read(f'narration{P}.wav',dtype='float32');idx=(np.arange(int(len(nar)*sr/nsr))*nsr/sr).astype(int);nar=nar[idx]
vo=np.zeros(N,np.float32);vo[:min(N,len(nar))]=nar[:N]
e=np.convolve(np.abs(vo),np.ones(int(.15*sr))/int(.15*sr),'same');duck=1-.5*np.clip(e/(e.max()*.25),0,1)
mix=vo*1.05+mus*duck+sfx;mix=np.tanh(mix*1.1)/np.tanh(1.1);mix=mix/np.abs(mix).max()*.93
sf.write(f'mix{P}.wav',np.stack([mix,mix],1),sr);print('ok',total)

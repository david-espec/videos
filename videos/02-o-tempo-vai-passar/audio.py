import json, numpy as np, soundfile as sf
sr=44100
TL=json.load(open('timeline.json')); total=TL['total']+0.5
N=int(total*sr)
segs=TL['segments']
first=lambda n,i=0:[s for s in segs if s['scene']==n][i]
order=['hook','coder','gym','phone','clock','faith','music','group','final']
A={k:(first(k)['start']-.15 if k!='hook' else 0) for k in order}
mtof=lambda m:440*2**((m-69)/12)
def add(b,x,at):
    i=int(at*sr);j=min(len(b),i+len(x))
    if 0<=i<len(b): b[i:j]+=x[:j-i]
def pad(f,d,a):
    n=int(d*sr);t=np.arange(n)/sr
    w=sum(np.sin(2*np.pi*f*(1+dt)*t+ph) for dt,ph in [(0,0),(.004,1.3),(-.004,2.1),(.002,.5)])/4
    w+= .3*np.sin(2*np.pi*f*2*t)
    env=np.minimum(1,t/1.2)*np.minimum(1,(d-t)/1.0); return (w*env*a).astype(np.float32)
def piano(f,a,d=2.5):
    n=int(d*sr);t=np.arange(n)/sr
    w=np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2*f*t)*np.exp(-t*2)+.2*np.sin(2*np.pi*3*f*t)*np.exp(-t*4)
    return (w*np.minimum(1,t/.005)*np.exp(-t*1.6)*a).astype(np.float32)
def drum(a,f0=55,d=.9):
    n=int(d*sr);t=np.arange(n)/sr;f=f0*(1+2.5*np.exp(-t*25))
    w=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*4.5)+np.random.randn(n)*np.exp(-t*40)*.25
    return (w*a).astype(np.float32)
def riser(d,a):
    n=int(d*sr);t=np.arange(n)/sr;noise=np.random.randn(n)
    k=np.linspace(40,4,n).astype(int);y=np.zeros(n)
    c=np.cumsum(noise);
    for i in range(0,n,2000):
        w=max(2,k[i]);y[i:i+2000]=(np.convolve(noise[i:i+2000+w],np.ones(w)/w,'same'))[:len(y[i:i+2000])]
    return (y*(t/d)**2*a).astype(np.float32)
mus=np.zeros(N,np.float32)
bpm=72;beat=60/bpm;bar=4*beat
prog=[[57,64,69,72],[53,60,65,69],[48,55,64,67],[55,62,67,71]]
x=0;k=0;end=A['final']
while x<end:
    ch=prog[k%4];L=min(bar,end-x)
    inten=min(1,.35+x/end*.9)
    for m in ch: add(mus,pad(mtof(m-12),L+1.0,.022*inten),x)
    add(mus,pad(mtof(ch[0]-24),L+1,.05*inten),x)
    # piano arpeggio from coder scene, denser later
    if x>=A['coder']-.1:
        steps=4 if x<A['clock'] else 8
        for i in range(steps):
            tt=x+i*bar/steps
            if tt<end: add(mus,piano(mtof(ch[(i*2)%4]+12),.05*inten),tt)
    # drums from clock scene
    if x>=A['clock']-.1:
        for i in range(4):
            tt=x+i*beat
            if tt<end: add(mus,drum(.35*inten if i%2==0 else .18*inten),tt)
    x+=bar;k+=1
# riser into final, then boom
add(mus,riser(2.0,.25),end-2.0)
boom=drum(.9,40,3.0)+pad(mtof(33),3.0,.12); add(mus,boom,end)
add(mus,piano(mtof(69),.12,4),end+.05);add(mus,piano(mtof(76),.08,4),end+.05);add(mus,piano(mtof(81),.06,4),end+.05)
# clock ticks during clock scene (fast)
sfx=np.zeros(N,np.float32)
tt=A['clock']
while tt<A['faith']:
    n=int(.02*sr);add(sfx,(np.random.randn(n)*np.exp(-np.arange(n)/sr*250)*.2).astype(np.float32),tt);tt+=.12
# laptop close thud
add(sfx,drum(.15,120,.2),A['coder']+1.5)
# whooshes on cuts
for kk in order[1:-1]:
    n=int(.3*sr);y=np.convolve(np.random.randn(n),np.ones(10)/10,'same')*np.sin(np.linspace(0,np.pi,n))**2*.06;add(sfx,y.astype(np.float32),A[kk]-.15)
nar,nsr=sf.read('narration.wav',dtype='float32');idx=(np.arange(int(len(nar)*sr/nsr))*nsr/sr).astype(int);nar=nar[idx]
vo=np.zeros(N,np.float32);vo[:min(N,len(nar))]=nar[:N]
env=np.convolve(np.abs(vo),np.ones(int(.15*sr))/int(.15*sr),'same');duck=1-.4*np.clip(env/(env.max()*.25),0,1)
mix=vo*1.0+mus*duck*1.0+sfx
mix=np.tanh(mix*1.1)/np.tanh(1.1);mix=mix/np.abs(mix).max()*.93
sf.write('mix.wav',np.stack([mix,mix],1),sr)
print('rms mus',np.sqrt(np.mean(mus**2)),'vo',np.sqrt(np.mean(vo**2)))

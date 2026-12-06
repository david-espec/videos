import json, numpy as np, soundfile as sf
from tl import *
sr=44100;N=int(TOTAL*sr);rng=np.random.default_rng(7);tt=np.arange(N)/sr
def bandnoise(n,lo,hi,seed=0):
    x=np.random.default_rng(seed).standard_normal(n);X=np.fft.rfft(x);f=np.fft.rfftfreq(n,1/sr)
    X*=((f>=lo)&(f<=hi));y=np.fft.irfft(X,n);return (y/np.abs(y).max()).astype(np.float32)
def lp(x,fc):X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);X/= (1+(f/fc)**4);return np.fft.irfft(X,len(x)).astype(np.float32)
def pan_t(t):return .9*np.sin(2*np.pi*t/4.0)   # shared with the visuals: period 4 s
L=np.zeros(N,np.float32);R=np.zeros(N,np.float32)
def addst(x,at,pan=None,g=1.):
    i=int(at*sr);j=min(N,i+len(x));x=x[:j-i]*g
    p=pan_t(tt[i:j]) if pan is None else np.full(j-i,pan)
    L[i:j]+=x*np.cos((p+1)*np.pi/4)*1.414*1.15;R[i:j]+=x*np.sin((p+1)*np.pi/4)*1.414*1.15
def win(n,f=.35):e=np.ones(n,np.float32);k=int(f*sr);e[:k]=np.linspace(0,1,k);e[-k:]=np.linspace(1,0,k);return e
def seg(i):a=T0+i*DUR-.3;return a,(int((DUR+.6)*sr) if i<9 else int((TOTAL-a)*sr))
def dur_n(n):return np.arange(n)/sr
# 0 space: drone + shimmer
a,n=seg(0);t=dur_n(n);x=(np.sin(2*np.pi*55*t)+.6*np.sin(2*np.pi*82.4*t)+.25*np.sin(2*np.pi*659*t)*(.5+.5*np.sin(2*np.pi*.7*t)))*.11;addst(x*win(n),a)
# 1 rain on window
a,n=seg(1);x=bandnoise(n,800,9000,1)*.18;dr=np.zeros(n,np.float32)
for k in rng.integers(0,n-2000,180):m=1000;dr[k:k+m]+=np.sin(2*np.pi*rng.uniform(2000,4000)*np.arange(m)/sr)*np.exp(-np.arange(m)/sr*120)*.15
addst((x+dr)*win(n),a)
# 2 beach waves
a,n=seg(2);t=dur_n(n);x=lp(bandnoise(n,60,6000,2),900)*(.25+.75*np.sin(np.pi*t/1.6)**4)*.6;addst(x*win(n),a)
# 3 forest night: crickets + low wind
a,n=seg(3);t=dur_n(n);ch=np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*28*t)>.3)*(np.sin(2*np.pi*1.6*t)>0)*.09;x=ch+lp(bandnoise(n,40,3000,3),400)*.12;addst(x*win(n),a)
# 4 underwater: muffled + bubbles
a,n=seg(4);x=lp(bandnoise(n,30,2000,4),250)*.4
for k in rng.integers(0,n-6000,22):m=4000;u=np.arange(m)/sr;x[k:k+m]+=np.sin(2*np.pi*np.cumsum(300+9000*u)/sr)*np.exp(-u*40)*.18
addst(x*win(n),a)
# 5 storm: rain + thunder
a,n=seg(5);x=bandnoise(n,500,8000,5)*.16;m=int(2.2*sr);u=np.arange(m)/sr;th=lp(bandnoise(m,20,800,9),120)*np.minimum(1,u/.05)*np.exp(-u*1.6)*1.1;x[int(.9*sr):int(.9*sr)+m]+=th;addst(x*win(n),a)
# 6 campfire crackle
a,n=seg(6);x=lp(bandnoise(n,40,2000,6),300)*.2
for k in rng.integers(0,n-500,160):x[k:k+300]+=rng.standard_normal(300)*np.exp(-np.arange(300)/30)*rng.uniform(.1,.4)
addst(x*win(n),a)
# 7 desert wind (moving band)
a,n=seg(7);t=dur_n(n);x=bandnoise(n,200,2500,7)*(.3+.7*(.5+.5*np.sin(2*np.pi*.45*t)))*.35;x=x+.15*np.sin(2*np.pi*(220+40*np.sin(2*np.pi*.3*t))*t)*.4;addst(x*win(n),a)
# 8 city night: hum + car passing L->R
a,n=seg(8);x=lp(bandnoise(n,30,1500,8),200)*.25;addst(x*win(n),a)
m=int(2.6*sr);u=np.arange(m)/sr;car=lp(bandnoise(m,40,4000,10),700)*np.sin(np.pi*u/2.6)**2*.6
for q in range(4):sl=slice(q*m//4,(q+1)*m//4);addst(car[sl],a+.5+q*.65,pan=-.9+q*.6)
# 9 room: clock ticks, then cat meow
a,n=seg(9)
for q in np.arange(a+.5,TOTAL-.5,1.0):m=1500;u=np.arange(m)/sr;addst(np.sin(2*np.pi*2500*u)*np.exp(-u*300)*.25,q,pan=.6)
m=int(.75*sr);u=np.arange(m)/sr;f0=520+260*np.sin(np.pi*u/.75)*np.exp(-u*.5);ph=2*np.pi*np.cumsum(f0)/sr
meow=sum(np.sin(k*ph)/k for k in range(1,7))*np.sin(np.pi*u/.75)**.6*.13;addst(meow,CAT+.15,pan=-.85)
# soft pad bed (center) + transition whooshes + countdown ticks
mtof=lambda m:440*2**((m-69)/12);bed=np.zeros(N,np.float32)
for c,ch in enumerate([[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59]]*4):
    at=c*4.0
    if at>TOTAL:break
    m=int(4.4*sr);u=np.arange(m)/sr;s=sum(np.sin(2*np.pi*mtof(p)*u*(1+d)) for p in ch for d in (0,.003))/8
    s=s*np.minimum(1,u/.8)*np.minimum(1,(4.4-u)/.8)*.11;i=int(at*sr);j=min(N,i+m);bed[i:j]+=s[:j-i]
k=int(2*sr);bed[-k:]*=np.linspace(1,0,k);L+=bed;R+=bed
for i in range(1,10):
    m=int(.45*sr);u=np.arange(m)/sr;w=bandnoise(m,300,6000,20+i)*np.sin(np.pi*u/.45)**2*.22;addst(w,T0+i*DUR-.25)
for q in range(5):m=int(.08*sr);u=np.arange(m)/sr;addst(np.sin(2*np.pi*1500*u)*np.exp(-u*60)*.3,T0+27+q*1.0-5+5,pan=0) if False else None
for q in range(5):m=int(.1*sr);u=np.arange(m)/sr;addst(np.sin(2*np.pi*(900+q*120)*u)*np.exp(-u*40)*.3,T0+22+q,pan=0)
# voice
vo=np.zeros(N,np.float32);vj=json.load(open('vo.json'))
for kk,at in VO.items():
    s,vsr=sf.read(f'segs/{kk}.wav',dtype='float32');s=s[(np.arange(int(len(s)*sr/vsr))*vsr/sr).astype(int)]
    if kk=='w':
        s=lp(s,3500)*1.7;i=int(at*sr);L[i:i+len(s)]+=s*1.0;R[i:i+len(s)]+=s*.12;vo[i:i+len(s)]+=s*.5
    else:i=int(at*sr);vo[i:i+len(s)]+=s
e=np.convolve(np.abs(vo),np.ones(int(.15*sr))/int(.15*sr),'same');duck=1-.55*np.clip(e/(e.max()*.25),0,1)
L=L*duck+np.where(np.arange(N)>=int(VO['w']*sr),0,vo)*1.0;R=R*duck+np.where(np.arange(N)>=int(VO['w']*sr),0,vo)*1.0
i=int(VO['cta']*sr);c=vo.copy();c[:i]=0;L+=c;R+=c
mix=np.stack([L,R],1);mix=np.tanh(mix*1.1)/np.tanh(1.1);mix=mix/np.abs(mix).max()*.93
sf.write('mix.wav',mix,sr);print('ok',TOTAL)

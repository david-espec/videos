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

def place_n(i):return seg(i)
# 0 dinosaurs: low rumble + heavy footsteps + distant roar
a,n=seg(0);t=dur_n(n);x=lp(bandnoise(n,20,600,11),90)*.35
for q in [.5,1.3,2.1,2.9]:
    m=int(.5*sr);u=np.arange(m)/sr;i=int(q*sr);x[i:i+m]+=lp(bandnoise(m,20,300,30+int(q*10)),60)*np.exp(-u*9)*1.6
m=int(1.3*sr);u=np.arange(m)/sr;f=110-40*u;ph=2*np.pi*np.cumsum(f)/sr;roar=(np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph))*(1+.6*bandnoise(m,50,800,40))*np.sin(np.pi*u/1.3)*.12;x[int(1.4*sr):int(1.4*sr)+m]+=roar
addst(x*win(n),a)
# 1 egypt: desert wind + hand drum
a,n=seg(1);t=dur_n(n);x=bandnoise(n,300,2500,12)*(.4+.6*(.5+.5*np.sin(2*np.pi*.5*t)))*.22
for q in np.arange(.3,3.4,.5):
    m=int(.25*sr);u=np.arange(m)/sr;i=int(q*sr);x[i:i+m]+=np.sin(2*np.pi*(140+60*np.exp(-u*30))*u)*np.exp(-u*14)*.35
addst(x*win(n),a)
# 2 medieval: horse hooves + bell
a,n=seg(2);x=lp(bandnoise(n,40,2000,13),300)*.1
for k,q in enumerate(np.arange(.2,3.4,.22)):
    m=int(.06*sr);u=np.arange(m)/sr;i=int(q*sr);x[i:i+m]+=np.sin(2*np.pi*(900 if k%2 else 700)*u)*np.exp(-u*90)*.35
m=int(2.4*sr);u=np.arange(m)/sr;bell=sum(np.sin(2*np.pi*f*u)*w for f,w in [(392,1),(784,.5),(1046,.3),(1568,.15)])*np.exp(-u*1.8)*.12;x[int(.6*sr):int(.6*sr)+m]+=bell
addst(x*win(n),a)
# 3 pirates: waves + wood creak
a,n=seg(3);t=dur_n(n);x=lp(bandnoise(n,60,5000,14),800)*(.3+.7*np.sin(np.pi*t/1.8)**4)*.5
for q in [.7,2.0]:
    m=int(.6*sr);u=np.arange(m)/sr;i=int(q*sr);x[i:i+m]+=np.sign(np.sin(2*np.pi*(90+30*u)*u))*(np.sin(2*np.pi*23*u)>0)*np.sin(np.pi*u/.6)*.04
addst(x*win(n),a)
# 4 wild west: wind + spur jingle + harmonica-ish note
a,n=seg(4);t=dur_n(n);x=bandnoise(n,400,3000,15)*(.5+.5*np.sin(2*np.pi*.4*t))*.15
for q in [.4,1.2,2.0,2.8]:
    m=int(.3*sr);u=np.arange(m)/sr;i=int(q*sr);x[i:i+m]+=(np.sin(2*np.pi*3200*u)+np.sin(2*np.pi*4100*u))*np.exp(-u*18)*.06
m=int(1.6*sr);u=np.arange(m)/sr;h=sum(np.sin(2*np.pi*k*392*u)/k for k in range(1,6))*np.sin(np.pi*u/1.6)*(1+.1*np.sin(2*np.pi*5*u))*.05;x[int(1.0*sr):int(1.0*sr)+m]+=h
addst(x*win(n),a)
# 5 steam train: chugs + whistle
a,n=seg(5);t=dur_n(n);x=np.zeros(n,np.float32)
for k,q in enumerate(np.arange(0,3.6,.2)):
    m=int(.15*sr);u=np.arange(m)/sr;i=int(q*sr);x[i:i+m]+=bandnoise(m,200,3000,50+k)*np.exp(-u*25)*(.35 if k%2==0 else .2)
m=int(1.2*sr);u=np.arange(m)/sr;wh=(np.sin(2*np.pi*740*u)+np.sin(2*np.pi*880*u))*np.minimum(1,u/.1)*np.minimum(1,(1.2-u)/.2)*.07;x[int(1.6*sr):int(1.6*sr)+m]+=wh
addst(x*win(n),a)
# 6 80s arcade: chiptune arpeggio (square)
a,n=seg(6);t=dur_n(n);mt=lambda m:440*2**((m-69)/12);x=np.zeros(n,np.float32)
notes=[60,64,67,72,67,64]*6
for k,m_ in enumerate(notes):
    m=int(.12*sr);u=np.arange(m)/sr;i=int(k*.12*sr)
    if i+m<n:x[i:i+m]+=np.sign(np.sin(2*np.pi*mt(m_+12)*u))*np.exp(-u*10)*.06
addst(x*win(n),a)
# 7 moon 1969: radio beeps + static
a,n=seg(7);x=bandnoise(n,1000,6000,16)*.05
for q in [.4,1.9]:
    m=int(.22*sr);u=np.arange(m)/sr;i=int(q*sr);x[i:i+m]+=np.sin(2*np.pi*2500*u)*.12
addst(x*win(n),a)
# 8 year 3000: synth hum + flying car whoosh L->R
a,n=seg(8);t=dur_n(n);x=(np.sin(2*np.pi*110*t)+.5*np.sin(2*np.pi*165*t)+.2*np.sin(2*np.pi*440*t*(1+.002*np.sin(t*3))))*.06;addst(x*win(n),a)
m=int(1.6*sr);u=np.arange(m)/sr;car=bandnoise(m,300,5000,17)*np.sin(np.pi*u/1.6)**2*.3
for q in range(4):sl=slice(q*m//4,(q+1)*m//4);addst(car[sl],a+.9+q*.4,pan=-.9+q*.6)
# 9 today: room ticks, then phone vibration on the LEFT
a,n=seg(9)
for q in np.arange(a+.5,TOTAL-.5,1.0):m=1500;u=np.arange(m)/sr;addst(np.sin(2*np.pi*2500*u)*np.exp(-u*300)*.2,q,pan=.6)
for q in [CAT,CAT+.9,CAT+1.8]:
    m=int(.5*sr);u=np.arange(m)/sr;bz=np.sign(np.sin(2*np.pi*170*u))*lp(np.ones(m,np.float32),2000)*(np.sin(np.pi*u/.5)**.3)*.12;addst(lp(bz,900),q,pan=-.9)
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

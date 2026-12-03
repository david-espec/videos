import json, numpy as np, soundfile as sf
sr=44100
TL=json.load(open('timeline.json')); total=TL['total']+0.6
N=int(total*sr); t=np.arange(N)/sr
segs=TL['segments']
def first(scene,n=0): return [s for s in segs if s['scene']==scene][n]
twistA=first('twist')['start']-0.12; trustA=first('trust')['start']-0.12
def note(f,dur,amp=.2,kind='keys'):
    n=int(dur*sr); tt=np.arange(n)/sr
    if kind=='keys':
        w=np.sin(2*np.pi*f*tt)+.35*np.sin(2*np.pi*2*f*tt)*np.exp(-tt*3)+.15*np.sin(2*np.pi*3*f*tt)*np.exp(-tt*5)
        env=np.minimum(1,tt/0.008)*np.exp(-tt*2.2)
    elif kind=='pad':
        w=sum(np.sin(2*np.pi*f*(1+d)*tt+p) for d,p in [(0,0),(.003,1),(-.003,2)])/3
        env=np.minimum(1,tt/0.6)*np.minimum(1,(dur-tt)/0.6)
    elif kind=='bass':
        w=np.sin(2*np.pi*f*tt)+.2*np.sin(2*np.pi*2*f*tt); env=np.minimum(1,tt/0.01)*np.exp(-tt*1.5)
    return (w*env*amp).astype(np.float32)
def add(buf,x,at):
    i=int(at*sr); j=min(len(buf),i+len(x)); 
    if i<len(buf): buf[i:j]+=x[:j-i]
mtof=lambda m:440*2**((m-69)/12)
music=np.zeros(N,np.float32)
bpm=82; beat=60/bpm; bar=4*beat
prog=[[57,60,64,67],[53,57,60,64],[48,52,55,59],[55,59,62,65]]  # Am7 Fmaj7 Cmaj7 G7
prog2=[[53,57,60,64],[55,59,62,67],[57,60,64,67],[48,52,55,64]]  # warmer for ending
def section(a,b,pr,amp=1.0,arp=True):
    k=0; x=a
    while x<b-0.05:
        ch=pr[k%4]; L=min(bar,b-x)
        add(music,note(mtof(ch[0]-12),L,.10*amp,'bass'),x)
        for m in ch: add(music,note(mtof(m),L+.4,.028*amp,'pad'),x)
        if arp:
            pat=[0,2,1,3,2,1,3,2]
            for i in range(8):
                tt=x+i*beat/2
                if tt<b: add(music,note(mtof(ch[pat[i]]+12),1.2,.045*amp*(1 if i%2==0 else .7),'keys'),tt)
        x+=bar; k+=1
section(0,twistA,prog,1.0)
# tension drone in twist/bars
L=trustA-twistA
dr=note(mtof(45),L,.09,'pad')+note(mtof(52),L,.05,'pad')+note(mtof(46),L,.03,'pad')
add(music,dr,twistA)
for i in range(int(L/beat)):  # heartbeat-like pulse
    add(music,note(mtof(33),.4,.18,'bass'),twistA+i*beat*2) if i*beat*2<L else None
section(trustA,total,prog2,1.0)
# fade end
fo=int(1.2*sr); music[-fo:]*=np.linspace(1,0,fo)
# SFX
sfx=np.zeros(N,np.float32)
def pop(at,f0=500):
    n=int(.12*sr); tt=np.arange(n)/sr; f=f0+1400*tt/.12
    x=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-tt*35)*.35; add(sfx,x.astype(np.float32),at)
def whoosh(at,d=.35,a=.12):
    n=int(d*sr); noise=np.random.randn(n).astype(np.float32)
    # simple lowpass sweep via moving average of varying width
    env=np.sin(np.linspace(0,np.pi,n))**2
    y=np.convolve(noise,np.ones(12)/12,'same')*env*a; add(sfx,y,at)
def ding(at,f=1318.5):
    n=int(1.4*sr); tt=np.arange(n)/sr
    x=(np.sin(2*np.pi*f*tt)+.4*np.sin(2*np.pi*f*2.76*tt)*np.exp(-tt*4))*np.exp(-tt*3)*.18; add(sfx,x.astype(np.float32),at)
def scratch(at):
    n=int(.45*sr); tt=np.arange(n)/sr
    f=900*np.exp(-tt*6)+120; ph=np.cumsum(f)/sr
    x=(np.sign(np.sin(2*np.pi*ph))*.5+np.random.randn(n)*.3)*np.exp(-tt*5)*.22
    x=np.convolve(x,np.ones(6)/6,'same'); add(sfx,x.astype(np.float32),at)
order=['hook','lab','kids','grow','twist','bars','trust','end','cta']
for sc in order[1:]:
    a=first(sc)['start']-0.12
    if sc=='twist': scratch(a-0.05)
    else: whoosh(a-0.2)
pop(first('lab',2)['start']); pop(first('kids',2)['start'],600); pop(first('kids',2)['start']+.08,700)
pop(first('grow',1)['start'],450); ding(first('grow',1)['start']+.1)
ding(first('bars',1)['start']+.3,1568)
pop(first('trust')['start']-0.12+1.45,520)
# hook clock ticks
for i in range(int(first('lab')['start'])): 
    n=int(.03*sr); x=(np.random.randn(n)*np.exp(-np.arange(n)/sr*200)*.12).astype(np.float32); add(sfx,x,i+0.3)
# narration
nar,nsr=sf.read('narration.wav',dtype='float32')
idx=(np.arange(int(len(nar)*sr/nsr))*nsr/sr).astype(int); nar=nar[idx]
vo=np.zeros(N,np.float32); vo[:min(N,len(nar))]=nar[:N]
# ducking: music lower under voice
env=np.abs(vo); win=int(.15*sr); env=np.convolve(env,np.ones(win)/win,'same')
duck=1-0.45*np.clip(env/ (env.max()*.25),0,1)
mix=vo*1.0+music*duck*0.9+sfx*0.8
mix=np.tanh(mix*1.1)/np.tanh(1.1)
peak=np.abs(mix).max(); mix=mix/peak*0.93
sf.write('mix.wav',np.stack([mix,mix],1),sr)
print('ok',total, 'rms music',np.sqrt(np.mean(music**2)),'vo',np.sqrt(np.mean(vo**2)))

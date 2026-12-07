# Voice + real music bed (ducked). Optional 8D: music pans L/R with the same 4 s period as the visuals.
import argparse, json, subprocess, numpy as np, soundfile as sf
ap=argparse.ArgumentParser();ap.add_argument('--music');ap.add_argument('--start',type=float,default=0);ap.add_argument('--dur',type=float)
ap.add_argument('--voice');ap.add_argument('--vo-json');ap.add_argument('--segdir');ap.add_argument('--whisper',default='')
ap.add_argument('--pan8d',action='store_true');ap.add_argument('--pan-from',type=float,default=7.5);ap.add_argument('--pan-to',type=float,default=1e9)
ap.add_argument('--mvol',type=float,default=0.5);ap.add_argument('--out')
a=ap.parse_args();sr=44100;N=int(a.dur*sr);t=np.arange(N)/sr
raw=subprocess.run(['ffmpeg','-v','error','-ss',str(a.start),'-t',str(a.dur+1),'-i',a.music,'-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True).stdout
m=np.frombuffer(raw,np.float32).reshape(-1,2).copy();m=np.pad(m,((0,max(0,N-len(m))),(0,0)))[:N]
m/=np.abs(m).max()+1e-9
fi=int(.25*sr);m[:fi]*=np.linspace(0,1,fi)[:,None];fo=int(2.0*sr);m[-fo:]*=np.linspace(1,0,fo)[:,None]
def rs(x,s):return x[(np.arange(int(len(x)*sr/s))*s/sr).astype(int)]
vo=np.zeros(N,np.float32);wl=np.zeros(N,np.float32)
if a.voice:
    v,vs=sf.read(a.voice,dtype='float32');v=rs(v if v.ndim==1 else v.mean(1),vs);vo[:min(N,len(v))]=v[:N]
if a.vo_json:
    for k,at in json.load(open(a.vo_json)).items():
        v,vs=sf.read(f'{a.segdir}/{k}.wav',dtype='float32');v=rs(v,vs);i=int(at*sr);j=min(N,i+len(v))
        (wl if k==a.whisper else vo)[i:j]+=v[:j-i]
vo=vo/ (np.abs(vo).max()+1e-9)*.9 if np.abs(vo).max()>0 else vo
mono=m.mean(1)
if a.pan8d:
    p=np.where((t>=a.pan_from)&(t<a.pan_to),.9*np.sin(2*np.pi*t/4.0),0)
    L=mono*np.cos((p+1)*np.pi/4)*1.414;R=mono*np.sin((p+1)*np.pi/4)*1.414
    m=np.stack([L,R],1)
e=np.convolve(np.abs(vo+wl),np.ones(int(.2*sr))/int(.2*sr),'same');duck=1-.6*np.clip(e/(e.max()*.2+1e-9),0,1)
mix=m*(a.mvol*duck)[:,None]+vo[:,None]
if a.whisper:mix[:,0]+=wl*1.1;mix[:,1]+=wl*.15
mix=np.tanh(mix*1.05)/np.tanh(1.05);mix=mix/np.abs(mix).max()*.93
sf.write(a.out,mix,sr);print('ok',a.out)

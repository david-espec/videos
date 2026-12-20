# Clean Piper pt_BR voice (replaces Kokoro, which had audible hiss). Same outputs as tts.py.
import json, os, sys, wave, io, numpy as np, soundfile as sf
sys.path.insert(0,'.')
from script import SEG
from piper import PiperVoice, SynthesisConfig
V=os.environ.get('VOICE','jeff'); LS=float(os.environ.get('LS','0.9'))
d=f'/home/user/videos-work/tts2/vits-piper-pt_BR-{V}-medium'
vo=PiperVoice.load(f'{d}/pt_BR-{V}-medium.onnx',config_path=f'{d}/pt_BR-{V}-medium.onnx.json')
def synth(txt):
    b=io.BytesIO()
    with wave.open(b,'wb') as w: vo.synthesize_wav(txt,w,syn_config=SynthesisConfig(length_scale=LS))
    b.seek(0); a,sr=sf.read(b,dtype='float32'); return a,sr
out=[];t=.08;tl=[];os.makedirs('segs',exist_ok=True);sr=22050
out.append(np.zeros(int(.08*sr),np.float32))
for n,(scene,cap,say,pause) in enumerate(SEG):
    s,sr=synth(say)
    a=np.convolve(np.abs(s),np.ones(220)/220,'same');idx=np.where(a>0.004)[0]
    if len(idx):s=s[max(0,idx[0]-int(.03*sr)):min(len(s),idx[-1]+int(.08*sr))]
    f=int(.01*sr);s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f)
    sf.write(f'segs/{n:02d}.wav',s,sr)
    dd=len(s)/sr;tl.append(dict(scene=scene,text=cap,start=round(t,3),dur=round(dd,3),pause=pause))
    out+=[s,np.zeros(int(pause*sr),np.float32)];t+=dd+pause
audio=np.concatenate(out);audio=audio/np.abs(audio).max()*.89
sf.write('narration1.wav',audio,sr)
json.dump(dict(total=round(len(audio)/sr,3),segments=tl),open('timeline1.json','w'),ensure_ascii=False)
print('total',len(audio)/sr)

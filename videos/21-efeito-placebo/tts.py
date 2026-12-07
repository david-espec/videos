# Kokoro pm_alex at a calm speed, with generous trim padding so no word is clipped.
import json, numpy as np, soundfile as sf, sys, os
sys.path.insert(0,'.')
from script import SEG
from kokoro_onnx import Kokoro
k=Kokoro("/home/user/videos-work/tts/kokoro-v1.0.onnx","/home/user/videos-work/tts/voices-v1.0.bin")
SP=float(os.environ.get('SP','0.95'));V=os.environ.get('VOICE','pm_alex')
sr=24000;out=[np.zeros(int(.08*sr),np.float32)];t=.08;tl=[]
os.makedirs('segs',exist_ok=True)
for n,(scene,cap,say,pause) in enumerate(SEG):
    s,sr=k.create(say,voice=V,speed=SP,lang='pt-br');s=s.astype(np.float32)
    a=np.convolve(np.abs(s),np.ones(240)/240,'same');idx=np.where(a>0.004)[0]
    if len(idx):s=s[max(0,idx[0]-int(.06*sr)):min(len(s),idx[-1]+int(.15*sr))]
    f=int(.012*sr);s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f)
    sf.write(f'segs/{n:02d}.wav',s,sr)
    d=len(s)/sr;tl.append(dict(scene=scene,text=cap,start=round(t,3),dur=round(d,3),pause=pause))
    out+=[s,np.zeros(int((pause+.15)*sr),np.float32)];t+=d+pause+.15
audio=np.concatenate(out);audio=audio/np.abs(audio).max()*.89
sf.write('narration1.wav',audio,sr)
json.dump(dict(total=round(len(audio)/sr,3),segments=tl),open('timeline1.json','w'),ensure_ascii=False)
print('total',len(audio)/sr);[print(x['scene'],x['start'],x['dur']) for x in tl]

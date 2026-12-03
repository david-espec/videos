import json, numpy as np, soundfile as sf, sys
sys.path.insert(0,'.')
from script import SEG
from kokoro_onnx import Kokoro
VOICE = sys.argv[1] if len(sys.argv)>1 else 'pm_alex'
k = Kokoro("../tts/kokoro-v1.0.onnx", "../tts/voices-v1.0.bin")
sr=24000; out=[]; t=0.6; tl=[]
out.append(np.zeros(int(0.6*sr),dtype=np.float32))
for scene,cap,say,pause in SEG:
    if not say:
        tl.append(dict(scene=scene,text='',start=round(t,3),dur=pause)); out.append(np.zeros(int(pause*sr),dtype=np.float32)); t+=pause; continue
    s,sr = k.create(say, voice=VOICE, speed=1.14, lang="pt-br")
    s=s.astype(np.float32)
    # trim silence edges
    a=np.abs(s); idx=np.where(a>0.01)[0]
    if len(idx): s=s[max(0,idx[0]-240):idx[-1]+480]
    d=len(s)/sr
    tl.append(dict(scene=scene,text=cap,start=round(t,3),dur=round(d,3)))
    out.append(s); out.append(np.zeros(int(pause*sr),dtype=np.float32)); t+=d+pause
audio=np.concatenate(out); audio=audio/ max(1e-6,np.abs(audio).max())*0.89
sf.write("narration.wav",audio,sr)
# mouth envelope at 30fps
fps=30; hop=sr//fps; env=[]
for i in range(int(len(audio)/hop)+1):
    seg=audio[i*hop:(i+1)*hop]; env.append(float(np.sqrt(np.mean(seg**2))) if len(seg) else 0.0)
env=np.array(env); env=np.clip(env/ (np.percentile(env,95)+1e-6),0,1)
json.dump(dict(total=round(len(audio)/sr,3),segments=tl,mouth=[round(x,3) for x in env]),open("timeline.json","w"),ensure_ascii=False)
print("total", len(audio)/sr); [print(x['scene'],x['start'],x['dur'],x['text']) for x in tl]

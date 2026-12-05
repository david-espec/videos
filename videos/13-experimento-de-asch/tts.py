import json, wave, io, numpy as np, soundfile as sf, sys
sys.path.insert(0,'.')
from script import SEG
from piper import PiperVoice, SynthesisConfig
D='../tts2/vits-piper-pt_BR-faber-medium/'
vo=PiperVoice.load(D+'pt_BR-faber-medium.onnx',config_path=D+'pt_BR-faber-medium.onnx.json')
cfg=SynthesisConfig(length_scale=0.92,noise_scale=0.72,noise_w_scale=0.85)
sr=vo.config.sample_rate;out=[np.zeros(int(.08*sr),np.float32)];t=.08;tl=[]
for scene,cap,say,pause in SEG:
    b=io.BytesIO()
    with wave.open(b,'wb') as w: vo.synthesize_wav(say,w,syn_config=cfg)
    b.seek(0);s,_=sf.read(b,dtype='float32')
    a=np.abs(s);idx=np.where(a>0.012)[0]
    if len(idx):s=s[max(0,idx[0]-200):idx[-1]+400]
    d=len(s)/sr;tl.append(dict(scene=scene,text=cap,start=round(t,3),dur=round(d,3),pause=pause))
    out+= [s,np.zeros(int(pause*sr),np.float32)];t+=d+pause
audio=np.concatenate(out);audio=audio/np.abs(audio).max()*.89
sf.write(f'narration{__import__("os").environ.get("PART","1")}.wav',audio,sr)
json.dump(dict(total=round(len(audio)/sr,3),segments=tl),open(f'timeline{__import__("os").environ.get("PART","1")}.json','w'),ensure_ascii=False)
print('total',len(audio)/sr);[print(x['scene'],x['start'],x['dur'],x['text']) for x in tl]

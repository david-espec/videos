import numpy as np, soundfile as sf, json
from kokoro_onnx import Kokoro
k=Kokoro("/home/user/videos-work/tts/kokoro-v1.0.onnx","/home/user/videos-work/tts/voices-v1.0.bin")
L=[("c1","Coloque o fone."),("c2","Aumente o volume."),("c3","Feche os olhos."),("c4","Não tira o fone. Vamos dar a volta ao mundo."),("w","Senhor, acorda. O avião já pousou."),("cta","Era tudo um sonho. Qual país você quer conhecer? Comenta o número.")]
d={}
for n,say in L:
    s,sr=k.create(say,voice='pm_alex',speed=0.95,lang='pt-br');s=s.astype(np.float32)
    a=np.convolve(np.abs(s),np.ones(240)/240,'same');idx=np.where(a>0.004)[0]
    s=s[max(0,idx[0]-int(.06*sr)):min(len(s),idx[-1]+int(.15*sr))]
    f=int(.012*sr);s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f)
    sf.write(f'segs/{n}.wav',s,sr);d[n]=round(len(s)/sr,3);print(n,d[n])
json.dump(d,open('vo.json','w'))

import sherpa_onnx, soundfile as sf, numpy as np, sys, glob, json
D='/home/user/videos-work/asr/sherpa-onnx-whisper-small/'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'small-encoder.int8.onnx',decoder=D+'small-decoder.int8.onnx',tokens=D+'small-tokens.txt',language='pt',task='transcribe',num_threads=4)
sys.path.insert(0,'.');from script import SEG
for n,f in enumerate(sorted(glob.glob('segs/*.wav'))):
    a,sr=sf.read(f,dtype='float32');st=rec.create_stream();st.accept_waveform(sr,a);rec.decode_stream(st)
    print(f'{n:02d} SAID: {SEG[n][2]}\n   HEARD: {st.result.text.strip()}')

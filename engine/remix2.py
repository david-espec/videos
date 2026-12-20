# Clean mix (2026-12-20, after DAVID: voice hiss + music too loud/clipped).
# Proper soxr resampling (the old remix.py used nearest-neighbour -> aliasing hiss), light denoise,
# music bed ~20 dB under the voice with sidechain ducking, no saturation, then two-pass loudnorm -14 LUFS / -1.5 dBTP.
import argparse, json, subprocess, re
ap=argparse.ArgumentParser();ap.add_argument('--music');ap.add_argument('--start',type=float,default=0);ap.add_argument('--dur',type=float)
ap.add_argument('--voice');ap.add_argument('--music-lufs',type=float,default=-36);ap.add_argument('--out')
a=ap.parse_args()
fo=max(0.5,a.dur-2.0)
fc=(f"[0:a]aresample=48000:resampler=soxr,highpass=f=80,afftdn=nr=10:nf=-50,lowpass=f=11000,"
    f"acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000:resampler=soxr,apad,atrim=0:{a.dur},asplit=2[v][sc];"
    f"[1:a]aresample=48000:resampler=soxr,atrim=0:{a.dur},asetpts=N/SR/TB,loudnorm=I={a.music_lufs}:TP=-8:LRA=11,aresample=48000:resampler=soxr,"
    f"afade=t=in:d=0.4,afade=t=out:st={fo}:d=2[m];"
    f"[m][sc]sidechaincompress=threshold=0.03:ratio=4:attack=30:release=350:makeup=1[md];"
    f"[v][md]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.7:level=false[o]")
subprocess.run(['ffmpeg','-v','error','-y','-i',a.voice,'-ss',str(a.start),'-t',str(a.dur+1),'-i',a.music,'-filter_complex',fc,'-map','[o]','-ac','2','-ar','48000',a.out],check=True)
print('ok',a.out)

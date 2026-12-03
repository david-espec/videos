# Vídeos TikTok @shyne.plamb

Linha de produção de vídeos 3D (three.js) com narração (Kokoro TTS, voz pm_alex), música e SFX procedurais.

- `engine/render.js`: renderiza `scene.html` quadro a quadro (Playwright + ffmpeg), 1080x1920 30 fps.
- `videos/NN-nome/`: roteiro (`script.py`), narração e timeline (`tts.py`), cena (`scene.html`), áudio (`audio.py`), legenda do post.

Passos: `python3 tts.py` → `python3 audio.py` → `node render.js out.mp4 <dur> 30` → mux com ffmpeg.
Modelos TTS: github.com/thewh1teagle/kokoro-onnx releases (model-files-v1.0).

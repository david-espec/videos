# 25 – O violinista no metrô (first video made with Remotion)
Built following the remotion-motion-graphics skill (github.com/haidrrrry/claude-remotion-skill).
1. `python tts.py` (Kokoro pm_alex 0.95) -> narration1.wav + timeline1.json; copy timeline1.json to remotion/src/timeline.json
2. `python engine/remix_music.py --music fireflies_and_stardust.m4a --start 0 --dur 44.4 --voice narration1.wav --out remotion/public/mix_music.wav`
3. In remotion/: `npm i`, then
   `npx remotion render src/index.ts Violinista out/v25.mp4 --codec h264 --crf 17 --browser-executable=/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell`
Fonts are local woff2 (Google Fonts download fails behind the proxy). ~5 min render on 4 cores.

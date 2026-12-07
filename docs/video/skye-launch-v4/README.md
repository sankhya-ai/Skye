# Skye launch v4

SCRIPT.md, LESSONS.md, CHARACTERS.md, CHARACTER-SHEET.png, skye-launch-v4.mp4 (31.6 s, 1080p, share-size encode).

Rebuild: in render/, `npm i three puppeteer-core @fontsource/archivo-black @fontsource/inter`, then `node capture.mjs OUT 30 0 948` (software WebGL in headless Chrome, about 1 frame per second on 2 CPUs), encode with ffmpeg, and mux the score from `python3 audio-synth.py`. Fonts are Archivo Black and Inter (OFL). three.js is MIT.

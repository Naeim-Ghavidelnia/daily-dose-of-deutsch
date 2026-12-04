# Third-party software used for the natural German voices

`d3-voice.js` is a browser bundle (built with esbuild) of our own engine (`d3-voice.src.js`) plus:

- **@mintplex-labs/piper-tts-web 1.0.4** — MIT License — https://github.com/Mintplex-Labs/piper-tts-web
  (fork of @diffusionstudio/vits-web, MIT — https://github.com/diffusionstudio/vits-web)
- **onnxruntime-web 1.18.0** (JavaScript part) — MIT License, © Microsoft — https://github.com/microsoft/onnxruntime
- **@diffusionstudio/piper-wasm 1.0.0** (JavaScript loader) — https://github.com/diffusionstudio/piper-wasm

Loaded at run time from public CDNs (not stored in this repository):

- ONNX Runtime WebAssembly files from cdnjs.cloudflare.com (MIT)
- `piper_phonemize.wasm` / `.data` from cdn.jsdelivr.net — built from rhasspy/piper-phonemize (MIT) with
  **espeak-ng** (GPL-3.0, source: https://github.com/espeak-ng/espeak-ng)

The Thorsten voice model is downloaded by the learner's browser from Hugging Face (diffusionstudio/piper-voices,
originally rhasspy/piper-voices). Each voice has its own license, stated in the MODEL_CARD next to it.
Check those before any commercial use of this site.

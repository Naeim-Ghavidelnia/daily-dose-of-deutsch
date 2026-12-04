// D³ natural German voice engine: Piper (VITS) models running in the browser with ONNX Runtime.
// Loads the pronunciation module and the voice once, caches downloads in Cache Storage,
// and keeps a warm phonemizer instance so each sentence starts quickly.
import * as ort from 'onnxruntime-web';
import { createPiperPhonemize } from './node_modules/@mintplex-labs/piper-tts-web/dist/piper-o91UDS6e.js';

const ORT_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.18.0/';
const PH_BASE = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
const HF = 'https://huggingface.co/diffusionstudio/piper-voices/resolve/main/';
export const VOICE_PATHS = {
  'de_DE-thorsten-medium': 'de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx',
  'de_DE-kerstin-low': 'de/de_DE/kerstin/low/de_DE-kerstin-low.onnx',
  'de_DE-ramona-low': 'de/de_DE/ramona/low/de_DE-ramona-low.onnx',
  'de_DE-karlsson-low': 'de/de_DE/karlsson/low/de_DE-karlsson-low.onnx',
  'de_DE-eva_k-x_low': 'de/de_DE/eva_k/x_low/de_DE-eva_k-x_low.onnx',
  'de_DE-thorsten-high': 'de/de_DE/thorsten/high/de_DE-thorsten-high.onnx',
};
ort.env.wasm.wasmPaths = ORT_BASE;
ort.env.wasm.numThreads = (self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1);

const CACHE = 'd3-voice-v1';
async function cached(url, onProgress) {
  let cache = null;
  try { cache = await caches.open(CACHE); const hit = await cache.match(url); if (hit) return await hit.arrayBuffer(); } catch (e) { cache = null; }
  const res = await fetch(url);
  if (!res.ok) throw new Error('Download failed (' + res.status + ')');
  const total = +(res.headers.get('Content-Length') || 0);
  let blob;
  if (res.body && onProgress) {
    const reader = res.body.getReader(), chunks = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; onProgress({ url, loaded: got, total }); }
    blob = new Blob(chunks);
  } else blob = await res.blob();
  if (cache) { try { await cache.put(url, new Response(blob, { headers: { 'Content-Type': 'application/octet-stream' } })); } catch (e) {} }
  return await blob.arrayBuffer();
}

let phAssets = null;
function phonemizerAssets(onProgress) {
  phAssets = phAssets || Promise.all([cached(PH_BASE + '.wasm'), cached(PH_BASE + '.data', onProgress)]).catch(e => { phAssets = null; throw e; });
  return phAssets;
}
// Emscripten module that runs main() once per sentence; we always keep the next one warming up.
let nextPh = null;
async function freshPhonemizer() {
  const [wasm, data] = await phonemizerAssets();
  const box = { out: null, err: null };
  const mod = await createPiperPhonemize({
    wasmBinary: wasm,
    getPreloadedPackage: () => data.slice(0),
    noInitialRun: true,
    print: line => { try { box.out = JSON.parse(line).phoneme_ids; } catch (e) {} },
    printErr: msg => { box.err = msg; },
  });
  return { mod, box };
}
function warm() { nextPh = freshPhonemizer(); nextPh.catch(() => { nextPh = null; }); }
async function phonemeIds(text, espeakVoice) {
  const p = nextPh || freshPhonemizer(); nextPh = null;
  const { mod, box } = await p;
  warm();
  mod.callMain(['-l', espeakVoice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']);
  if (!box.out) throw new Error('Could not pronounce: ' + (box.err || text));
  return box.out;
}

let current = null;
export async function unload() { const v = current; current = null; if (v) { try { await v.session.release(); } catch (e) {} } }
let queue = Promise.resolve();
export class Voice {
  // loads run one after another, so only one voice is ever held in memory
  static load(id, onProgress) { const p = queue.then(() => Voice._load(id, onProgress)); queue = p.catch(() => {}); return p; }
  static async _load(id, onProgress) {
    if (current && current.id === id) return current;
    await unload();
    const path = VOICE_PATHS[id]; if (!path) throw new Error('Unknown voice ' + id);
    const report = part => pr => onProgress && onProgress({ part, ...pr });
    const [config, model] = await Promise.all([
      cached(HF + path + '.json').then(b => JSON.parse(new TextDecoder().decode(b))),
      cached(HF + path, report('voice')),
      phonemizerAssets(report('engine')),
    ]);
    const session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] });
    warm();
    current = new Voice(id, config, session);
    return current;
  }
  constructor(id, config, session) { this.id = id; this.config = config; this.session = session; this.sampleRate = config.audio.sample_rate; }
  // returns mono Float32Array PCM at this.sampleRate; rate > 1 speaks faster
  async synth(text, rate = 1) {
    const ids = await phonemeIds(text.trim(), this.config.espeak.voice);
    const inf = this.config.inference || {};
    const feeds = {
      input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
      scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale ?? 0.667, (inf.length_scale ?? 1) / rate, inf.noise_w ?? 0.8]), [3]),
    };
    if (this.config.num_speakers > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([0n]), [1]);
    const { output } = await this.session.run(feeds);
    return output.data;
  }
}
export async function clearDownloads() { try { await caches.delete(CACHE); } catch (e) {} }

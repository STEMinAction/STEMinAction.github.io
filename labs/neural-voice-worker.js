// STEMinAction — Kokoro-82M Neural Human Voice Web Worker (100% Client-Side, Free on GitHub Pages)
// Runs StyleTTS-2 neural voice synthesis off the main UI thread via WebGPU (with automatic WASM fallback).

const KOKORO_CDN = "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.min.js";
const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";

let tts = null;
let loadingPromise = null;
let activeDevice = "wasm";

// Fallback PCM Float32Array -> standard 16-bit WAV ArrayBuffer encoder (in case audio.toBlob is absent)
function float32ToWavBuffer(samples, sampleRate = 24000) {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return buffer;
}

async function detectWebGPU() {
  try {
    if (typeof navigator !== "undefined" && navigator.gpu && navigator.gpu.requestAdapter) {
      const adapter = await navigator.gpu.requestAdapter();
      return Boolean(adapter);
    }
  } catch {}
  return false;
}

async function ensureModelLoaded() {
  if (tts) return tts;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    self.postMessage({ type: "status", stage: "importing", pct: 3, text: "Connecting to HD Human Voice engine..." });
    const mod = await import(KOKORO_CDN);
    const KokoroTTS = mod.KokoroTTS;
    if (!KokoroTTS) throw new Error("KokoroTTS export not found");

    const hasGPU = await detectWebGPU();
    const candidates = hasGPU
      ? [
          { dtype: "q8", device: "webgpu" },
          { dtype: "q8", device: "wasm" },
        ]
      : [{ dtype: "q8", device: "wasm" }];

    let lastErr = null;
    for (const cfg of candidates) {
      try {
        activeDevice = cfg.device;
        tts = await KokoroTTS.from_pretrained(MODEL_ID, {
          dtype: cfg.dtype,
          device: cfg.device,
          progress_callback: (info) => {
            if (!info) return;
            const rawPct = typeof info.progress === "number"
              ? info.progress
              : info.total > 0
              ? (info.loaded / info.total) * 100
              : null;
            if (rawPct !== null && Number.isFinite(rawPct)) {
              const pct = Math.max(5, Math.min(99, Math.round(rawPct)));
              self.postMessage({
                type: "status",
                stage: "downloading",
                pct,
                text: `Downloading HD Human Voice (cached once): ${pct}%`,
              });
            }
          },
        });
        self.postMessage({ type: "ready", device: activeDevice });
        return tts;
      } catch (err) {
        lastErr = err;
        tts = null;
      }
    }
    throw lastErr || new Error("Failed to load Kokoro-82M");
  })();

  try {
    return await loadingPromise;
  } catch (err) {
    loadingPromise = null;
    throw err;
  }
}

// Serialize synthesis jobs so ONNX session never runs concurrent calls
let jobChain = Promise.resolve();

self.onmessage = (e) => {
  const msg = e.data || {};
  if (msg.type === "init") {
    ensureModelLoaded().catch((err) => {
      self.postMessage({ type: "error", id: null, message: String(err && err.message ? err.message : err) });
    });
    return;
  }

  if (msg.type === "synth") {
    const { id, text, voice, speed } = msg;
    jobChain = jobChain.then(async () => {
      try {
        const model = await ensureModelLoaded();
        const audio = await model.generate(text, {
          voice: voice || "af_heart",
          speed: typeof speed === "number" ? speed : 1.0,
        });
        let wavBuffer;
        if (audio && typeof audio.toBlob === "function") {
          const blob = audio.toBlob();
          wavBuffer = await blob.arrayBuffer();
        } else if (audio && audio.audio) {
          wavBuffer = float32ToWavBuffer(audio.audio, audio.sampling_rate || 24000);
        } else {
          throw new Error("Unexpected audio output from Kokoro");
        }
        self.postMessage({ type: "audio", id, wavBuffer }, [wavBuffer]);
      } catch (err) {
        self.postMessage({ type: "error", id, message: String(err && err.message ? err.message : err) });
      }
    });
  }
};

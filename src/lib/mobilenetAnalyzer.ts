/**
 * MobileNet-based deep embedding extractor.
 *
 * We use @tensorflow-models/mobilenet's `infer(img, embedding=true)` to get
 * the penultimate-layer 1024-d embedding. Cosine similarity between two
 * normalized embeddings serves as our DINOv2-style deep-feature signal.
 */
import * as tf from "@tensorflow/tfjs";
import type { MobileNet } from "@tensorflow-models/mobilenet";

let modelPromise: Promise<MobileNet> | null = null;

export async function loadModel(
  onProgress?: (msg: string) => void
): Promise<MobileNet> {
  if (modelPromise) return modelPromise;
  modelPromise = (async () => {
    onProgress?.("Initializing TensorFlow.js backend…");
    await tf.ready();
    onProgress?.("Downloading MobileNet v2 weights…");
    const { load } = await import("@tensorflow-models/mobilenet");
    const model = await load({ version: 2, alpha: 1.0 });
    onProgress?.("Model ready");
    return model;
  })();
  return modelPromise;
}

/**
 * Extract a deep embedding for the given image.
 * Returns a Float32Array (1024-d) that is L2-normalized.
 */
export async function extractEmbedding(
  img: HTMLImageElement
): Promise<Float32Array> {
  const model = await loadModel();
  // infer(img, true) returns the penultimate-layer embedding.
  const tensor = model.infer(img, true) as tf.Tensor;
  const arr = (await tensor.data()) as Float32Array;
  tensor.dispose();
  // L2-normalize
  let norm = 0;
  for (let i = 0; i < arr.length; i++) norm += arr[i] * arr[i];
  norm = Math.sqrt(norm) || 1;
  const out = new Float32Array(arr.length);
  for (let i = 0; i < arr.length; i++) out[i] = arr[i] / norm;
  return out;
}

/**
 * Cosine similarity between two L2-normalized embeddings.
 * Maps [-1, 1] → [0, 1] so 1 means identical and 0 means opposite.
 */
export function embeddingSimilarity(
  a: Float32Array,
  b: Float32Array
): number {
  if (a.length !== b.length) return 0;
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return Math.max(0, Math.min(1, (s + 1) / 2));
}

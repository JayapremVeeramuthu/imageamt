/**
 * Image analysis utilities — runs entirely in the browser via Canvas.
 * These provide the SIFT-like (perceptual hash + edge) and CLIP-like
 * (color histogram) signals that are fused with MobileNet embeddings
 * (which serve as the DINOv2-style deep feature backbone).
 */

const HASH_SIZE = 16;
const HIST_BINS = 32;
const HIST_SIZE = 8;

function drawToCanvas(
  img: HTMLImageElement,
  w: number,
  h: number
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  return { canvas, ctx };
}

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function getPixels(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): Uint8ClampedArray {
  const imageData = ctx.getImageData(0, 0, w, h);
  // Cast through unknown to satisfy strict DOM typings
  return (imageData as unknown as { data: Uint8ClampedArray }).data;
}

export async function getImageDataFromUrl(
  url: string,
  size = 224
): Promise<{ img: HTMLImageElement; data: Uint8ClampedArray }> {
  const img = await loadImage(url);
  const { ctx } = drawToCanvas(img, size, size);
  const data = getPixels(ctx, size, size);
  return { img, data };
}

export function computeAHash(img: HTMLImageElement): string {
  const { ctx } = drawToCanvas(img, HASH_SIZE, HASH_SIZE);
  const px = getPixels(ctx, HASH_SIZE, HASH_SIZE);
  const grays: number[] = [];
  for (let i = 0; i < px.length; i += 4) {
    grays.push(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
  }
  const mean = grays.reduce((a, b) => a + b, 0) / grays.length;
  return grays.map((v) => (v >= mean ? "1" : "0")).join("");
}

export function computeDHash(img: HTMLImageElement): string {
  const w = HASH_SIZE + 1;
  const h = HASH_SIZE;
  const { ctx } = drawToCanvas(img, w, h);
  const px = getPixels(ctx, w, h);
  let bits = "";
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < HASH_SIZE; x++) {
      const i = (y * w + x) * 4;
      const a = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
      const b =
        0.299 * px[i + 4] + 0.587 * px[i + 5] + 0.114 * px[i + 6];
      bits += a < b ? "1" : "0";
    }
  }
  return bits;
}

export function hammingSimilarity(a: string, b: string): number {
  if (a.length !== b.length) return 0;
  let diff = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff++;
  return 1 - diff / a.length;
}

export function computeEdgeFingerprint(img: HTMLImageElement): Float32Array {
  const SIZE = 24;
  const { ctx } = drawToCanvas(img, SIZE, SIZE);
  const px = getPixels(ctx, SIZE, SIZE);
  const gray = new Float32Array(SIZE * SIZE);
  for (let i = 0, j = 0; i < px.length; i += 4, j++) {
    gray[j] = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
  }
  const edges = new Float32Array(SIZE * SIZE);
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      const gx =
        -gray[i - SIZE - 1] -
        2 * gray[i - 1] -
        gray[i + SIZE - 1] +
        gray[i - SIZE + 1] +
        2 * gray[i + 1] +
        gray[i + SIZE + 1];
      const gy =
        -gray[i - SIZE - 1] -
        2 * gray[i - SIZE] -
        gray[i - SIZE + 1] +
        gray[i + SIZE - 1] +
        2 * gray[i + SIZE] +
        gray[i + SIZE + 1];
      edges[i] = Math.sqrt(gx * gx + gy * gy);
    }
  }
  let max = 0;
  for (let i = 0; i < edges.length; i++) if (edges[i] > max) max = edges[i];
  if (max > 0) for (let i = 0; i < edges.length; i++) edges[i] /= max;
  return edges;
}

export function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  if (a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

export function histogramSimilarity(
  imgA: HTMLImageElement,
  imgB: HTMLImageElement
): number {
  const sample = (img: HTMLImageElement) => {
    const { ctx } = drawToCanvas(img, HIST_SIZE, HIST_SIZE);
    const px = getPixels(ctx, HIST_SIZE, HIST_SIZE);
    const bins = new Float32Array(HIST_BINS * 3);
    const total = HIST_SIZE * HIST_SIZE;
    for (let i = 0; i < px.length; i += 4) {
      bins[Math.floor((px[i] / 256) * HIST_BINS)] += 1;
      bins[HIST_BINS + Math.floor((px[i + 1] / 256) * HIST_BINS)] += 1;
      bins[
        2 * HIST_BINS + Math.floor((px[i + 2] / 256) * HIST_BINS)
      ] += 1;
    }
    for (let c = 0; c < 3; c++) {
      for (let b = 0; b < HIST_BINS; b++) {
        bins[c * HIST_BINS + b] /= total;
      }
    }
    return bins;
  };
  const a = sample(imgA);
  const b = sample(imgB);
  let score = 0;
  for (let i = 0; i < a.length; i++) score += Math.min(a[i], b[i]);
  return score / 3;
}

/** Heuristic face-region score (skin-tone in centered oval). */
export function faceRegionScore(img: HTMLImageElement): number {
  const SIZE = 64;
  const { ctx } = drawToCanvas(img, SIZE, SIZE);
  const px = getPixels(ctx, SIZE, SIZE);
  let totalInOval = 0;
  let skinInOval = 0;
  const cx = SIZE / 2;
  const cy = SIZE * 0.45;
  const rx = SIZE * 0.28;
  const ry = SIZE * 0.38;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy > 1) continue;
      totalInOval++;
      const i = (y * SIZE + x) * 4;
      const r = px[i];
      const g = px[i + 1];
      const b = px[i + 2];
      if (
        r > 95 &&
        g > 40 &&
        b > 20 &&
        r > g &&
        r > b &&
        Math.abs(r - g) > 15 &&
        Math.max(r, g, b) - Math.min(r, g, b) > 15
      ) {
        skinInOval++;
      }
    }
  }
  if (totalInOval === 0) return 0;
  return skinInOval / totalInOval;
}

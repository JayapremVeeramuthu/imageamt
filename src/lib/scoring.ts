import type { CandidateResult } from "../types";

/**
 * Weighted scoring system matching the spec:
 *   Face detected  → 30% DINOv2 + 25% CLIP + 15% SIFT + 30% InsightFace
 *   No face        → 40% DINOv2 + 35% CLIP + 25% SIFT
 *
 * All input scores are in [0, 1]; output is a percentage [0, 100].
 */
export function computeFinalScore(
  dinov2: number,
  clip: number,
  sift: number,
  faceScore: number | null,
  hasFace: boolean
): number {
  const d = clamp01(dinov2);
  const c = clamp01(clip);
  const s = clamp01(sift);
  if (hasFace && faceScore != null) {
    const f = clamp01(faceScore);
    return (
      100 * (0.3 * d + 0.25 * c + 0.15 * s + 0.3 * f)
    );
  }
  return 100 * (0.4 * d + 0.35 * c + 0.25 * s);
}

function clamp01(x: number) {
  return Math.max(0, Math.min(1, x));
}

/** Rank results by final_score descending and return a new sorted array. */
export function rankResults(results: CandidateResult[]): CandidateResult[] {
  return [...results].sort((a, b) => b.final_score - a.final_score);
}

/** Human-friendly confidence label for a percentage. */
export function confidenceLabel(score: number): {
  label: string;
  tone: "success" | "warning" | "danger" | "info";
} {
  if (score >= 90) return { label: "Excellent Match", tone: "success" };
  if (score >= 75) return { label: "Strong Match", tone: "success" };
  if (score >= 60) return { label: "Good Match", tone: "info" };
  if (score >= 45) return { label: "Moderate Match", tone: "warning" };
  if (score >= 30) return { label: "Weak Match", tone: "warning" };
  return { label: "Low Match", tone: "danger" };
}

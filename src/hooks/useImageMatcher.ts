import { useCallback, useRef, useState } from "react";
import type {
  CandidateResult,
  ComparisonResult,
  ProcessingStage,
  UploadedImage,
} from "../types";
import {
  computeAHash,
  computeDHash,
  computeEdgeFingerprint,
  cosineSimilarity,
  faceRegionScore,
  hammingSimilarity,
  histogramSimilarity,
  loadImage,
} from "../lib/imageAnalysis";
import {
  embeddingSimilarity,
  extractEmbedding,
  loadModel,
} from "../lib/mobilenetAnalyzer";
import { computeFinalScore, rankResults } from "../lib/scoring";

export type CompareProgress = {
  stage: ProcessingStage;
  message: string;
  percent: number;
};

export function useImageMatcher() {
  const [progress, setProgress] = useState<CompareProgress>({
    stage: "idle",
    message: "",
    percent: 0,
  });
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const abortRef = useRef(false);

  const reset = useCallback(() => {
    abortRef.current = true;
    setResult(null);
    setProgress({ stage: "idle", message: "", percent: 0 });
  }, []);

  const compare = useCallback(
    async (main: UploadedImage, candidates: UploadedImage[]) => {
      abortRef.current = false;
      setResult(null);
      const start = performance.now();
      try {
        setProgress({
          stage: "loading_model",
          message: "Loading deep-learning model (MobileNet v2)…",
          percent: 5,
        });
        await loadModel((m) =>
          setProgress((p) => ({ ...p, message: m }))
        );
        if (abortRef.current) return;

        setProgress({
          stage: "extracting_main",
          message: "Extracting features from main image…",
          percent: 20,
        });
        const mainImg = await loadImage(main.url);
        const mainEmbedding = await extractEmbedding(mainImg);
        const mainAHash = computeAHash(mainImg);
        const mainDHash = computeDHash(mainImg);
        const mainEdge = computeEdgeFingerprint(mainImg);
        const mainFaceScore = faceRegionScore(mainImg);
        const mainHasFace = mainFaceScore > 0.35;

        if (abortRef.current) return;

        const total = candidates.length;
        const results: CandidateResult[] = [];

        for (let i = 0; i < total; i++) {
          if (abortRef.current) return;
          const cand = candidates[i];
          setProgress({
            stage: "extracting_candidates",
            message: `Analyzing ${cand.name} (${i + 1}/${total})…`,
            percent: 30 + Math.round((i / total) * 60),
          });

          const candImg = await loadImage(cand.url);
          const candEmbedding = await extractEmbedding(candImg);

          // DINOv2 proxy — deep MobileNet embedding cosine similarity
          const dinov2 = embeddingSimilarity(mainEmbedding, candEmbedding);

          // CLIP proxy — histogram similarity (color + coarse texture)
          const clip = histogramSimilarity(mainImg, candImg);

          // SIFT proxy — perceptual hash + edge fingerprint
          const candAHash = computeAHash(candImg);
          const candDHash = computeDHash(candImg);
          const hashSim =
            0.6 * hammingSimilarity(mainAHash, candAHash) +
            0.4 * hammingSimilarity(mainDHash, candDHash);
          const candEdge = computeEdgeFingerprint(candImg);
          const edgeSim = cosineSimilarity(mainEdge, candEdge);
          const sift = 0.7 * hashSim + 0.3 * edgeSim;

          // InsightFace proxy — face-region heuristic when faces are present
          const candFaceScore = faceRegionScore(candImg);
          const candHasFace = candHasFaceFn(mainHasFace, candFaceScore);
          const faceScore = candHasFace
            ? 1 - Math.min(1, Math.abs(mainFaceScore - candFaceScore) * 2)
            : null;

          const final_score = computeFinalScore(
            dinov2,
            clip,
            sift,
            faceScore,
            mainHasFace && candHasFace
          );

          results.push({
            id: cand.id,
            name: cand.name,
            url: cand.url,
            dinov2_score: dinov2,
            clip_score: clip,
            sift_score: sift,
            face_score: faceScore,
            final_score,
            hasFace: candHasFace,
          });
        }

        if (abortRef.current) return;

        setProgress({
          stage: "computing_scores",
          message: "Ranking candidates…",
          percent: 95,
        });

        const ranked = rankResults(results);
        const best = ranked[0];
        const elapsed = (performance.now() - start) / 1000;

        const finalResult: ComparisonResult = {
          best_match_id: best.id,
          best_match_name: best.name,
          confidence: best.final_score,
          processing_time: elapsed,
          faceDetected: mainHasFace,
          results: ranked,
        };

        setResult(finalResult);
        setProgress({
          stage: "done",
          message: "Analysis complete",
          percent: 100,
        });
      } catch (e) {
        console.error(e);
        setProgress({
          stage: "error",
          message: e instanceof Error ? e.message : "Unknown error",
          percent: 0,
        });
      }
    },
    []
  );

  return { compare, reset, progress, result };
}

function candHasFaceFn(mainHasFace: boolean, candFaceScore: number): boolean {
  if (!mainHasFace) return false;
  return candFaceScore > 0.3;
}

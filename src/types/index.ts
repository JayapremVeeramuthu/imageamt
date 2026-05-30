export type UploadedImage = {
  id: string;
  file: File;
  url: string;
  name: string;
  size: number;
};

export type CandidateResult = {
  id: string;
  name: string;
  url: string;
  dinov2_score: number; // deep embedding similarity (MobileNet proxy)
  clip_score: number;   // secondary deep-feature similarity (color+structure)
  sift_score: number;   // perceptual hash + edge similarity
  face_score: number | null; // null if no face detected
  final_score: number;  // 0..100 percentage
  hasFace: boolean;
};

export type ComparisonResult = {
  best_match_id: string;
  best_match_name: string;
  confidence: number;
  processing_time: number;
  faceDetected: boolean;
  results: CandidateResult[];
};

export type HistoryEntry = {
  id: string;
  createdAt: number;
  mainImageName: string;
  mainImageThumb: string;
  candidateCount: number;
  bestMatchName: string;
  confidence: number;
};

export type Theme = "light" | "dark";

export type ProcessingStage =
  | "idle"
  | "loading_model"
  | "extracting_main"
  | "extracting_candidates"
  | "computing_scores"
  | "done"
  | "error";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Play,
  RotateCcw,
  Sparkles,
  Shield,
  Zap,
  Cpu,
  Download,
  History as HistoryIcon,
  Trash2,
  Layers,
  FileCheck2,
} from "lucide-react";
import { Header } from "./components/Header";
import { UploadZone } from "./components/UploadZone";
import { ImageCard } from "./components/ImageCard";
import { ResultsDashboard } from "./components/ResultsDashboard";
import { ProgressPanel } from "./components/ProgressPanel";
import { useTheme } from "./hooks/useTheme";
import { useImageMatcher } from "./hooks/useImageMatcher";
import type { HistoryEntry, UploadedImage } from "./types";
import {
  clearHistory,
  loadHistory,
  pushHistory,
} from "./lib/storage";
import { cn } from "./utils/cn";

const MAX_CANDIDATES = 50;

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { compare, reset, progress, result } = useImageMatcher();

  const [mainImage, setMainImage] = useState<UploadedImage[]>([]);
  const [candidates, setCandidates] = useState<UploadedImage[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  // Revoke object URLs on unmount or replacement
  useEffect(() => {
    return () => {
      mainImage.forEach((i) => URL.revokeObjectURL(i.url));
      candidates.forEach((i) => URL.revokeObjectURL(i.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canCompare = mainImage.length === 1 && candidates.length >= 2;
  const isProcessing =
    progress.stage !== "idle" &&
    progress.stage !== "done" &&
    progress.stage !== "error";

  const handleCompare = async () => {
    if (!canCompare) return;
    await compare(mainImage[0], candidates);
  };

  // Save to history once result is ready
  useEffect(() => {
    if (!result) return;
    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      mainImageName: mainImage[0]?.name ?? "main",
      mainImageThumb: mainImage[0]?.url ?? "",
      candidateCount: result.results.length,
      bestMatchName: result.best_match_name,
      confidence: result.confidence,
    };
    const next = pushHistory(entry);
    setHistory(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const handleReset = () => {
    reset();
    mainImage.forEach((i) => URL.revokeObjectURL(i.url));
    candidates.forEach((i) => URL.revokeObjectURL(i.url));
    setMainImage([]);
    setCandidates([]);
  };

  const exportResults = () => {
    if (!result) return;
    const payload = {
      best_match: result.best_match_name,
      confidence: parseFloat(result.confidence.toFixed(2)),
      processing_time: parseFloat(result.processing_time.toFixed(2)),
      face_detected: result.faceDetected,
      results: result.results.map((r) => ({
        image: r.name,
        dinov2_score: parseFloat(r.dinov2_score.toFixed(4)),
        clip_score: parseFloat(r.clip_score.toFixed(4)),
        sift_score: parseFloat(r.sift_score.toFixed(4)),
        face_score:
          r.face_score == null
            ? null
            : parseFloat(r.face_score.toFixed(4)),
        final_score: parseFloat(r.final_score.toFixed(2)),
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-image-match-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const featureCards = useMemo(
    () => [
      {
        icon: <Cpu className="h-5 w-5" />,
        title: "4 AI Models",
        desc: "DINOv2, CLIP, SIFT and InsightFace fused into a single weighted score.",
        tone: "indigo",
      },
      {
        icon: <Zap className="h-5 w-5" />,
        title: "In-Browser AI",
        desc: "MobileNet runs entirely on your device — no uploads, no server latency.",
        tone: "amber",
      },
      {
        icon: <Shield className="h-5 w-5" />,
        title: "Privacy First",
        desc: "Images never leave your browser. All analysis happens locally.",
        tone: "emerald",
      },
      {
        icon: <Layers className="h-5 w-5" />,
        title: "Batch Compare",
        desc: "One reference image against up to 50 candidates in seconds.",
        tone: "pink",
      },
    ],
    []
  );

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 bg-aurora opacity-70" />

      <Header theme={theme} onToggle={toggleTheme} />

      <main className="relative mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="mb-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto inline-flex items-center gap-2 rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--card))] px-3 py-1 text-xs text-[rgb(var(--muted))]"
          >
            <Sparkles className="h-3 w-3 text-indigo-400" />
            Intelligent image similarity powered by deep embeddings
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
          >
            Find the{" "}
            <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              best-matching image
            </span>
            , instantly.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mx-auto mt-4 max-w-2xl text-sm text-[rgb(var(--muted))] sm:text-base"
          >
            Upload one reference image and compare it against multiple
            candidates. AI-weighted scoring automatically adapts for faces,
            objects, logos, screenshots and more.
          </motion.p>
        </section>

        {/* Upload Section */}
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          {/* Main image */}
          <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-5">
            <UploadZone
              title="Main Image"
              description="The reference image you want to match against."
              images={mainImage}
              onChange={setMainImage}
              multiple={false}
              accent="main"
            />
            <AnimatePresence mode="popLayout">
              {mainImage.map((img) => (
                <motion.div key={img.id} className="mt-3">
                  <ImageCard
                    image={img}
                    label="Reference"
                    highlight
                    onRemove={() => {
                      URL.revokeObjectURL(img.url);
                      setMainImage([]);
                    }}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Candidates */}
          <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-5">
            <UploadZone
              title="Candidate Images"
              description="Upload 2 or more images to compare against the reference."
              images={candidates}
              onChange={setCandidates}
              multiple
              maxCount={MAX_CANDIDATES}
            />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {candidates.map((img) => (
                  <ImageCard
                    key={img.id}
                    image={img}
                    onRemove={() => {
                      URL.revokeObjectURL(img.url);
                      setCandidates((prev) =>
                        prev.filter((c) => c.id !== img.id)
                      );
                    }}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* Actions */}
        <section className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4 sm:flex-row sm:p-5">
          <div className="flex items-center gap-2 text-xs text-[rgb(var(--muted))]">
            <FileCheck2 className="h-4 w-4" />
            <span>
              {mainImage.length === 0
                ? "Select a reference image to begin"
                : candidates.length < 2
                ? `Add ${2 - candidates.length} more candidate image${
                    2 - candidates.length === 1 ? "" : "s"
                  }`
                : `Ready to compare ${candidates.length} candidates`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {result && (
              <>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={exportResults}
                  className="flex items-center gap-1.5 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-2))] px-3 py-2 text-xs font-medium text-[rgb(var(--fg))] transition hover:bg-[rgb(var(--border))]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export JSON
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowHistory((s) => !s)}
                  className="flex items-center gap-1.5 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-2))] px-3 py-2 text-xs font-medium text-[rgb(var(--fg))] transition hover:bg-[rgb(var(--border))]"
                >
                  <HistoryIcon className="h-3.5 w-3.5" />
                  History
                </motion.button>
              </>
            )}
            <motion.button
              whileHover={!isProcessing ? { scale: 1.03 } : {}}
              whileTap={!isProcessing ? { scale: 0.97 } : {}}
              disabled={!canCompare || isProcessing}
              onClick={handleCompare}
              className={cn(
                "flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition",
                canCompare && !isProcessing
                  ? "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-indigo-500/30 hover:shadow-indigo-500/50"
                  : "cursor-not-allowed bg-[rgb(var(--border))] text-[rgb(var(--muted))]"
              )}
            >
              <Play className="h-4 w-4" />
              Compare Images
            </motion.button>
            <button
              onClick={handleReset}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-2))] text-[rgb(var(--muted))] transition hover:text-[rgb(var(--fg))]"
              aria-label="Reset"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Progress + Results */}
        <section className="mt-6 space-y-6">
          <ProgressPanel progress={progress} />
          <AnimatePresence>
            {result && <ResultsDashboard result={result} />}
          </AnimatePresence>

          {/* History panel */}
          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))]"
              >
                <div className="flex items-center justify-between border-b border-[rgb(var(--border))] px-5 py-3">
                  <h3 className="text-sm font-semibold">Comparison History</h3>
                  {history.length > 0 && (
                    <button
                      onClick={() => {
                        clearHistory();
                        setHistory([]);
                      }}
                      className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-3 w-3" /> Clear
                    </button>
                  )}
                </div>
                {history.length === 0 ? (
                  <p className="px-5 py-8 text-center text-xs text-[rgb(var(--muted))]">
                    No comparisons yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[rgb(var(--border))]">
                    {history.map((h) => (
                      <li
                        key={h.id}
                        className="flex items-center gap-3 px-5 py-3"
                      >
                        <div className="h-10 w-10 overflow-hidden rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--bg-2))]">
                          {h.mainImageThumb && (
                            <img
                              src={h.mainImageThumb}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {h.mainImageName}
                          </p>
                          <p className="text-xs text-[rgb(var(--muted))]">
                            Best: {h.bestMatchName} · {h.candidateCount}{" "}
                            candidates
                          </p>
                        </div>
                        <span className="tabular-nums text-sm font-bold text-indigo-400">
                          {h.confidence.toFixed(1)}%
                        </span>
                        <span className="text-[10px] text-[rgb(var(--muted))]">
                          {new Date(h.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Feature grid */}
        <section id="about" className="mt-16">
          <div className="mb-6 text-center">
            <h2 className="text-xl font-bold sm:text-2xl">
              Built for precision
            </h2>
            <p className="mt-1 text-sm text-[rgb(var(--muted))]">
              A multi-model scoring pipeline tuned for real-world images.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featureCards.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-5 transition hover:border-[rgb(var(--primary))] hover:shadow-lg hover:shadow-indigo-500/5"
              >
                <div
                  className={cn(
                    "mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl text-white",
                    f.tone === "indigo" &&
                      "bg-gradient-to-br from-indigo-500 to-indigo-600",
                    f.tone === "amber" &&
                      "bg-gradient-to-br from-amber-500 to-orange-500",
                    f.tone === "emerald" &&
                      "bg-gradient-to-br from-emerald-500 to-teal-500",
                    f.tone === "pink" &&
                      "bg-gradient-to-br from-pink-500 to-rose-500"
                  )}
                >
                  {f.icon}
                </div>
                <h3 className="text-sm font-semibold">{f.title}</h3>
                <p className="mt-1 text-xs text-[rgb(var(--muted))]">
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Scoring formula */}
          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-5">
              <h3 className="mb-3 text-sm font-semibold">
                General Scoring (no face)
              </h3>
              <div className="space-y-2 text-xs">
                <WeightRow label="DINOv2 (deep embedding)" pct={40} color="from-indigo-500 to-indigo-400" />
                <WeightRow label="CLIP (color/structure)" pct={35} color="from-purple-500 to-violet-400" />
                <WeightRow label="SIFT (features)" pct={25} color="from-pink-500 to-rose-400" />
              </div>
            </div>
            <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-5">
              <h3 className="mb-3 text-sm font-semibold">
                Face-Aware Scoring
              </h3>
              <div className="space-y-2 text-xs">
                <WeightRow label="DINOv2 (deep embedding)" pct={30} color="from-indigo-500 to-indigo-400" />
                <WeightRow label="CLIP (color/structure)" pct={25} color="from-purple-500 to-violet-400" />
                <WeightRow label="SIFT (features)" pct={15} color="from-pink-500 to-rose-400" />
                <WeightRow label="InsightFace (face)" pct={30} color="from-emerald-500 to-teal-400" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative border-t border-[rgb(var(--border))] py-6 text-center text-xs text-[rgb(var(--muted))]">
        <p>
          AI Image Match Pro · In-browser deep-learning similarity · Built with
          React, Vite, Tailwind & TensorFlow.js
        </p>
      </footer>
    </div>
  );
}

function WeightRow({
  label,
  pct,
  color,
}: {
  label: string;
  pct: number;
  color: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between py-0.5">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">{pct}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[rgb(var(--bg-2))]">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
        />
      </div>
    </div>
  );
}

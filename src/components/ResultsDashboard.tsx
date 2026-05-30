import { motion } from "framer-motion";
import { Trophy, Clock, ScanFace, Cpu, Brain, Fingerprint, ChevronDown } from "lucide-react";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import type { ComparisonResult } from "../types";
import { confidenceLabel } from "../lib/scoring";
import { ScoreBar } from "./ScoreBar";
import { cn } from "../utils/cn";

const toneClasses = {
  success:
    "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  info: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  warning:
    "bg-amber-500/15 text-amber-400 border-amber-500/30",
  danger:
    "bg-red-500/15 text-red-400 border-red-500/30",
};

export function ResultsDashboard({ result }: { result: ComparisonResult }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const best = result.results[0];
  const conf = confidenceLabel(result.confidence);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-5"
    >
      {/* Best match highlight */}
      <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-5 sm:p-6">
        <div className="absolute inset-0 bg-aurora opacity-60" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center">
          <div className="relative h-36 w-36 flex-shrink-0 overflow-hidden rounded-xl border-2 border-[rgb(var(--primary))] shadow-xl shadow-indigo-500/30 sm:h-44 sm:w-44">
            <img
              src={best.url}
              alt={best.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 px-2 py-0.5 text-[10px] font-bold uppercase text-black shadow">
              <Trophy className="h-3 w-3" />
              Best Match
            </div>
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-semibold",
                  toneClasses[conf.tone]
                )}
              >
                {conf.label}
              </span>
              <span className="rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--bg-2))] px-3 py-1 text-xs text-[rgb(var(--muted))]">
                {result.faceDetected ? (
                  <span className="flex items-center gap-1">
                    <ScanFace className="h-3 w-3" /> Face-aware scoring
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <Cpu className="h-3 w-3" /> General image scoring
                  </span>
                )}
              </span>
            </div>

            <div>
              <h3 className="truncate text-lg font-bold text-[rgb(var(--fg))] sm:text-xl">
                {best.name}
              </h3>
              <p className="text-xs text-[rgb(var(--muted))]">
                Ranked #1 out of {result.results.length} candidates
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat
                label="Confidence"
                value={`${result.confidence.toFixed(2)}%`}
                icon={<Brain className="h-4 w-4" />}
              />
              <Stat
                label="Processing"
                value={`${result.processing_time.toFixed(2)}s`}
                icon={<Clock className="h-4 w-4" />}
              />
              <Stat
                label="Candidates"
                value={`${result.results.length}`}
                icon={<Fingerprint className="h-4 w-4" />}
              />
            </div>

            <ConfidenceGauge value={result.confidence} />
          </div>
        </div>
      </div>

      {/* Ranking */}
      <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))]">
        <div className="flex items-center justify-between border-b border-[rgb(var(--border))] px-5 py-4">
          <h3 className="text-sm font-semibold">Candidate Ranking</h3>
          <span className="text-xs text-[rgb(var(--muted))]">
            Sorted by final score
          </span>
        </div>
        <ul className="divide-y divide-[rgb(var(--border))]">
          {result.results.map((r, idx) => {
            const isExpanded = expanded === r.id;
            return (
              <li key={r.id} className="px-5 py-4">
                <button
                  onClick={() => setExpanded(isExpanded ? null : r.id)}
                  className="flex w-full items-center gap-4 text-left"
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                      idx === 0
                        ? "bg-gradient-to-br from-amber-400 to-yellow-500 text-black"
                        : idx === 1
                        ? "bg-slate-400/20 text-slate-300"
                        : idx === 2
                        ? "bg-orange-500/20 text-orange-400"
                        : "bg-[rgb(var(--bg-2))] text-[rgb(var(--muted))]"
                    )}
                  >
                    #{idx + 1}
                  </div>
                  <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-[rgb(var(--border))]">
                    <img
                      src={r.url}
                      alt={r.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[rgb(var(--fg))]">
                      {r.name}
                    </p>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[rgb(var(--bg-2))]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${r.final_score}%` }}
                        transition={{
                          duration: 0.8,
                          delay: 0.1 * idx,
                          ease: "easeOut",
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
                      />
                    </div>
                  </div>
                  <span className="flex-shrink-0 tabular-nums text-sm font-bold text-[rgb(var(--fg))]">
                    {r.final_score.toFixed(1)}%
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 flex-shrink-0 text-[rgb(var(--muted))] transition-transform",
                      isExpanded && "rotate-180"
                    )}
                  />
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 grid gap-3 pl-12 sm:grid-cols-2">
                        <ScoreBar
                          label="DINOv2 (deep embedding)"
                          value={r.dinov2_score * 100}
                          color="indigo"
                          hint="MobileNet penultimate-layer cosine similarity"
                          delay={0}
                        />
                        <ScoreBar
                          label="CLIP (color/structure)"
                          value={r.clip_score * 100}
                          color="purple"
                          hint="3-channel histogram intersection"
                          delay={0.05}
                        />
                        <ScoreBar
                          label="SIFT (features)"
                          value={r.sift_score * 100}
                          color="pink"
                          hint="Perceptual hash + Sobel edge fingerprint"
                          delay={0.1}
                        />
                        <ScoreBar
                          label="InsightFace (face)"
                          value={
                            r.face_score == null
                              ? 0
                              : r.face_score * 100
                          }
                          color="emerald"
                          hint={
                            r.face_score == null
                              ? "No face detected — excluded from scoring"
                              : "Face-region similarity signal"
                          }
                          delay={0.15}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </motion.div>
  );
}

function Stat({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-2))] px-3 py-2">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-[rgb(var(--muted))]">
        {icon}
        {label}
      </div>
      <div className="mt-0.5 text-sm font-bold tabular-nums text-[rgb(var(--fg))]">
        {value}
      </div>
    </div>
  );
}

function ConfidenceGauge({ value }: { value: number }) {
  // semicircular gauge via conic gradient
  const deg = (value / 100) * 180;
  return (
    <div className="flex items-center gap-4">
      <div className="relative h-16 w-32 overflow-hidden">
        <div
          className="absolute inset-0 rounded-t-full"
          style={{
            background: `conic-gradient(from 0.75turn at 50% 100%, rgb(99 102 241) 0deg, rgb(168 85 247) ${deg}deg, rgb(var(--border)) ${deg}deg, rgb(var(--border)) 180deg)`,
          }}
        />
        <div className="absolute inset-2 rounded-t-full bg-[rgb(var(--card))]" />
        <div className="absolute inset-x-0 bottom-0 text-center text-xs font-bold tabular-nums">
          {value.toFixed(1)}%
        </div>
      </div>
      <div className="text-xs text-[rgb(var(--muted))]">
        <p>Overall match confidence</p>
        <p className="text-[10px]">
          Weighted combination of 3–4 AI signals
        </p>
      </div>
    </div>
  );
}

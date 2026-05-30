import { motion } from "framer-motion";
import { Brain, Loader2 } from "lucide-react";
import type { CompareProgress } from "../hooks/useImageMatcher";

export function ProgressPanel({ progress }: { progress: CompareProgress }) {
  if (progress.stage === "idle") return null;

  const isError = progress.stage === "error";
  const isDone = progress.stage === "done";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-5"
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
            isError
              ? "bg-red-500/15 text-red-400"
              : isDone
              ? "bg-emerald-500/15 text-emerald-400"
              : "bg-indigo-500/15 text-indigo-400"
          }`}
        >
          {isDone ? (
            <Brain className="h-5 w-5" />
          ) : isError ? (
            <Brain className="h-5 w-5" />
          ) : (
            <Loader2 className="h-5 w-5 animate-spin" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-[rgb(var(--fg))]">
            {isError
              ? "Processing failed"
              : isDone
              ? "Complete"
              : "Processing…"}
          </p>
          <p className="truncate text-xs text-[rgb(var(--muted))]">
            {progress.message}
          </p>
        </div>
        {!isError && !isDone && (
          <span className="tabular-nums text-sm font-semibold text-[rgb(var(--fg))]">
            {progress.percent}%
          </span>
        )}
      </div>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[rgb(var(--bg-2))]">
        <motion.div
          initial={{ width: 0 }}
          animate={{
            width: `${progress.percent}%`,
          }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className={`h-full rounded-full ${
            isError
              ? "bg-red-500"
              : isDone
              ? "bg-emerald-500"
              : "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
          }`}
        />
      </div>
    </motion.div>
  );
}

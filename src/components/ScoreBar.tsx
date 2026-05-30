import { motion } from "framer-motion";
import { cn } from "../utils/cn";

type Props = {
  label: string;
  value: number; // 0..100
  color?: "indigo" | "purple" | "pink" | "emerald" | "amber";
  hint?: string;
  delay?: number;
};

const colorMap = {
  indigo: "from-indigo-500 to-indigo-400",
  purple: "from-purple-500 to-violet-400",
  pink: "from-pink-500 to-rose-400",
  emerald: "from-emerald-500 to-teal-400",
  amber: "from-amber-500 to-orange-400",
};

export function ScoreBar({
  label,
  value,
  color = "indigo",
  hint,
  delay = 0,
}: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[rgb(var(--fg))]">{label}</span>
        <span className="tabular-nums text-[rgb(var(--muted))]">
          {clamped.toFixed(1)}%
        </span>
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-[rgb(var(--bg-2))]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.9, delay, ease: "easeOut" }}
          className={cn(
            "h-full rounded-full bg-gradient-to-r shadow-sm",
            colorMap[color]
          )}
        />
      </div>
      {hint && (
        <span className="text-[10px] text-[rgb(var(--muted))]">{hint}</span>
      )}
    </div>
  );
}

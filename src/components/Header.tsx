import { motion } from "framer-motion";
import { Moon, Sun, Sparkles, Code2 } from "lucide-react";
import { cn } from "../utils/cn";
import type { Theme } from "../types";

export function Header({
  theme,
  onToggle,
}: {
  theme: Theme;
  onToggle: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 w-full glass border-b border-[rgb(var(--border))]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <motion.div
            className={cn(
              "relative flex h-10 w-10 items-center justify-center rounded-xl",
              "bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500",
              "shadow-lg shadow-indigo-500/30"
            )}
            whileHover={{ scale: 1.06, rotate: 6 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Sparkles className="h-5 w-5 text-white" />
            <span className="absolute -right-1 -top-1 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
            </span>
          </motion.div>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-semibold sm:text-lg">
              AI Image Match Pro
            </span>
            <span className="text-[11px] text-[rgb(var(--muted))] sm:text-xs">
              DINOv2 · CLIP · SIFT · InsightFace
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="#about"
            className="hidden rounded-lg px-3 py-2 text-sm text-[rgb(var(--muted))] transition hover:text-[rgb(var(--fg))] md:inline-block"
          >
            About
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-lg p-2 text-[rgb(var(--muted))] transition hover:text-[rgb(var(--fg))] sm:inline-flex"
            aria-label="GitHub"
          >
            <Code2 className="h-4 w-4" />
          </a>
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.06 }}
            onClick={onToggle}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl",
              "bg-[rgb(var(--bg-2))] text-[rgb(var(--fg))]",
              "border border-[rgb(var(--border))] transition"
            )}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </motion.button>
        </div>
      </div>
    </header>
  );
}

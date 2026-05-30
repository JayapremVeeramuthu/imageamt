import { motion } from "framer-motion";
import { X, FileImage } from "lucide-react";
import type { UploadedImage } from "../types";
import { formatBytes } from "./UploadZone";

type Props = {
  image: UploadedImage;
  onRemove: () => void;
  label?: string;
  highlight?: boolean;
};

export function ImageCard({ image, onRemove, label, highlight }: Props) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className={`group relative overflow-hidden rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-sm ${
        highlight
          ? "ring-2 ring-[rgb(var(--primary))]"
          : ""
      }`}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-[rgb(var(--bg-2))]">
        <img
          src={image.url}
          alt={image.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <button
          onClick={onRemove}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition hover:bg-red-500"
          aria-label="Remove image"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        {label && (
          <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
            {label}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 px-3 py-2">
        <FileImage className="h-3.5 w-3.5 flex-shrink-0 text-[rgb(var(--muted))]" />
        <span
          className="flex-1 truncate text-xs text-[rgb(var(--fg))]"
          title={image.name}
        >
          {image.name}
        </span>
        <span className="text-[10px] text-[rgb(var(--muted))]">
          {formatBytes(image.size)}
        </span>
      </div>
    </motion.div>
  );
}

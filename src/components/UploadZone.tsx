import { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, Image as ImageIcon, Plus, AlertCircle } from "lucide-react";
import { cn } from "../utils/cn";
import type { UploadedImage } from "../types";

const MAX_SIZE_MB = 10;
const MAX_CANDIDATES = 50;
const ACCEPT = ["image/png", "image/jpeg", "image/webp", "image/gif"];

type Props = {
  title: string;
  description: string;
  images: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  multiple?: boolean;
  maxCount?: number;
  accent?: "main" | "candidate";
};

export function UploadZone({
  title,
  description,
  images,
  onChange,
  multiple = false,
  maxCount = 1,
  accent = "candidate",
}: Props) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      setError(null);
      if (!fileList || fileList.length === 0) return;
      const incoming: UploadedImage[] = [];
      for (const f of Array.from(fileList)) {
        if (!ACCEPT.includes(f.type)) {
          setError(`"${f.name}" is not a supported image format.`);
          continue;
        }
        if (f.size > MAX_SIZE_MB * 1024 * 1024) {
          setError(`"${f.name}" exceeds ${MAX_SIZE_MB}MB.`);
          continue;
        }
        if (!multiple && incoming.length >= maxCount) break;
        incoming.push({
          id: crypto.randomUUID(),
          file: f,
          url: URL.createObjectURL(f),
          name: f.name,
          size: f.size,
        });
      }
      const next = multiple
        ? [...images, ...incoming].slice(0, maxCount)
        : incoming.slice(0, maxCount);
      if (multiple && incoming.length + images.length > MAX_CANDIDATES) {
        setError(`Max ${MAX_CANDIDATES} candidate images allowed.`);
      }
      onChange(next);
    },
    [images, maxCount, multiple, onChange]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const isMain = accent === "main";
  const canAddMore = multiple ? images.length < maxCount : images.length === 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[rgb(var(--fg))]">
            {title}
          </h3>
          <p className="text-xs text-[rgb(var(--muted))]">{description}</p>
        </div>
        {multiple && (
          <span className="rounded-full bg-[rgb(var(--bg-2))] px-2 py-0.5 text-[11px] text-[rgb(var(--muted))] border border-[rgb(var(--border))]">
            {images.length}/{maxCount}
          </span>
        )}
      </div>

      <AnimatePresence mode="wait">
        {images.length === 0 ? (
          <motion.label
            key="empty"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              "relative flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition",
              dragging
                ? "border-[rgb(var(--primary))] bg-[rgb(var(--primary))] / 5"
                : "border-[rgb(var(--border))] bg-[rgb(var(--card))] hover:border-[rgb(var(--primary))]",
              isMain ? "min-h-[220px]" : "min-h-[180px]"
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT.join(",")}
              multiple={multiple}
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <div
              className={cn(
                "flex h-14 w-14 items-center justify-center rounded-2xl",
                "bg-gradient-to-br shadow-lg",
                isMain
                  ? "from-indigo-500 to-purple-500 shadow-indigo-500/30"
                  : "from-pink-500 to-rose-500 shadow-pink-500/30"
              )}
            >
              {isMain ? (
                <ImageIcon className="h-6 w-6 text-white" />
              ) : (
                <Plus className="h-6 w-6 text-white" />
              )}
            </div>
            <div className="flex flex-col items-center gap-1">
              <p className="flex items-center gap-2 text-sm font-medium text-[rgb(var(--fg))]">
                <UploadCloud className="h-4 w-4" />
                Drop image{multiple ? "s" : ""} here or click to browse
              </p>
              <p className="text-xs text-[rgb(var(--muted))]">
                PNG, JPG, WEBP, GIF · up to {MAX_SIZE_MB}MB each
              </p>
            </div>
          </motion.label>
        ) : (
          <motion.div
            key="filled"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col gap-2"
          >
            {canAddMore && (
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[rgb(var(--border))] py-3 text-xs text-[rgb(var(--muted))] transition",
                  dragging && "border-[rgb(var(--primary))]"
                )}
              >
                <input
                  type="file"
                  accept={ACCEPT.join(",")}
                  multiple={multiple}
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <Plus className="h-3.5 w-3.5" /> Add more
              </label>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400"
        >
          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
          {error}
        </motion.div>
      )}
    </div>
  );
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

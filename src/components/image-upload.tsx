"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";

// Reusable image upload: pick or drag a file, it uploads to imgbb
// and gives back a public URL through onChange. The URL is what we
// save in MongoDB — the image itself lives on imgbb.
// Manual URL paste stays available as a fallback toggle.
interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  aspect?: "video" | "square";
}

export async function uploadToImgbb(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) throw new Error("Image upload is not configured yet.");
  const formData = new FormData();
  formData.append("image", file);
  const response = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
    method: "POST",
    body: formData,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.data?.url) {
    throw new Error(data?.error?.message || "Image upload failed. Please try again.");
  }
  return data.data.url as string;
}

export default function ImageUpload({
  value,
  onChange,
  label = "Image",
  aspect = "video",
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [showUrl, setShowUrl] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be smaller than 10 MB.");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadToImgbb(file);
      onChange(url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`relative flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition ${
          aspect === "video" ? "aspect-video" : "aspect-square max-w-44"
        } ${
          dragging
            ? "border-[rgb(67,56,202)] bg-[rgb(238,242,255)]"
            : "border-[rgb(231,229,228)] bg-[rgb(250,247,242)] hover:border-[rgb(67,56,202)]/50"
        }`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={label} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 px-4 text-center">
            <UploadCloud className="h-8 w-8 text-[rgb(67,56,202)]" />
            <span className="text-sm font-medium text-[rgb(28,25,23)]">
              Click or drop an image here
            </span>
            <span className="text-xs text-[rgb(120,113,108)]">PNG, JPG up to 10 MB</span>
          </span>
        )}
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70">
            <Loader2 className="h-8 w-8 animate-spin text-[rgb(67,56,202)]" />
          </span>
        )}
        {value && !uploading && (
          <span className="absolute bottom-2 left-2 rounded-full bg-[rgb(28,25,23)]/70 px-3 py-1 text-xs font-medium text-white">
            Click to change
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setShowUrl((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-medium text-[rgb(67,56,202)] hover:underline"
        >
          <Link2 className="h-3.5 w-3.5" />
          {showUrl ? "Hide URL field" : "Or paste an image URL"}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-xs font-medium text-[rgb(220,38,38)] hover:underline"
          >
            <X className="h-3.5 w-3.5" /> Remove
          </button>
        )}
      </div>

      {showUrl && (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://example.com/image.jpg"
          className="mt-2 w-full rounded-xl border border-[rgb(231,229,228)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-2 focus:ring-[rgb(238,242,255)]"
        />
      )}
    </div>
  );
}

// Multiple preview images: upload one by one, URLs append to the
// newline-separated string the product form already uses.
export function PreviewImagesUpload({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const urls = value.split("\n").map((u) => u.trim()).filter(Boolean);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        if (file.type.startsWith("image/")) uploaded.push(await uploadToImgbb(file));
      }
      onChange([...urls, ...uploaded].join("\n"));
      toast.success(`${uploaded.length} image(s) uploaded`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {urls.map((url) => (
          <div key={url} className="group relative aspect-video overflow-hidden rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="Preview" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(urls.filter((u) => u !== url).join("\n"))}
              className="absolute right-1 top-1 rounded-full bg-[rgb(28,25,23)]/70 p-1 text-white opacity-0 transition group-hover:opacity-100"
              aria-label="Remove preview image"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex aspect-video items-center justify-center rounded-xl border-2 border-dashed border-[rgb(231,229,228)] bg-[rgb(250,247,242)] text-[rgb(67,56,202)] transition hover:border-[rgb(67,56,202)]/50"
        >
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <span className="flex flex-col items-center gap-1 text-xs font-medium">
              <ImagePlus className="h-6 w-6" /> Add images
            </span>
          )}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <p className="mt-2 text-xs text-[rgb(120,113,108)]">
        You can select several images at once.
      </p>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Or paste image URLs, one per line"
        rows={3}
        className="mt-2 w-full rounded-xl border border-[rgb(231,229,228)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-2 focus:ring-[rgb(238,242,255)]"
      />
    </div>
  );
}

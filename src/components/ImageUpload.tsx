"use client";

import { useState, useRef } from "react";
import { Upload, X, RefreshCw, AlertCircle } from "lucide-react";
import { cleanErrorMessage } from "@/lib/error-formatter";

interface ImageUploadProps {
  value?: string | null;
  onChange: (url: string | null) => void;
  folder: "profiles" | "menu" | "events" | "books";
  aspectRatio?: "9/16" | "1/1" | "avatar";
  label?: string;
  helperText?: string;
  className?: string;
}

export default function ImageUpload({
  value,
  onChange,
  folder,
  aspectRatio = "1/1",
  label = "Upload Image",
  helperText = "Drag & drop an image or click to select from your computer (JPEG, PNG, WebP up to 5MB)",
  className = "",
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setError(null);

    // Validate type
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif", "image/avif"];
    if (!validTypes.includes(file.type)) {
      setError("Please select a valid image file (JPEG, PNG, WebP, GIF, or AVIF).");
      return;
    }

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("The selected image is larger than 5MB. Please choose a smaller image.");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok && data.url) {
        onChange(data.url);
      } else {
        setError(cleanErrorMessage(data.error || "Failed to upload image. Please try again."));
      }
    } catch (err: any) {
      setError(cleanErrorMessage(err.message || "Network error while uploading."));
    } finally {
      setUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleUpload(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      handleUpload(file);
    }
  };

  // Preview container styling based on aspect ratio
  const getPreviewClasses = () => {
    switch (aspectRatio) {
      case "9/16":
        return "w-36 sm:w-44 aspect-[9/16] rounded-[8px]";
      case "avatar":
        return "w-24 h-24 sm:w-28 sm:h-28 rounded-full";
      case "1/1":
      default:
        return "w-36 sm:w-44 aspect-square rounded-[8px]";
    }
  };

  return (
    <div className={`space-y-2.5 ${className}`}>
      {label && (
        <label className="block text-sm font-semibold text-primary-dark">
          {label}
        </label>
      )}

      {error && (
        <div className="flex items-center gap-2 p-2.5 bg-red-50 border border-red-200 rounded-[8px] text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="flex-1">{error}</span>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        /* Image Preview State with Replace & Remove */
        <div className="p-3 bg-stone-50 border border-border-color rounded-[12px] flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div
            className={`relative overflow-hidden bg-stone-100 border border-border-color shrink-0 shadow-soft flex items-center justify-center ${getPreviewClasses()}`}
          >
            <img
              src={value}
              alt="Uploaded preview"
              className="w-full h-full object-cover"
            />
            {uploading && (
              <div className="absolute inset-0 bg-primary-dark/60 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center sm:items-start items-center text-center sm:text-left flex-1 min-w-0">
            <span className="badge-available text-[11px] mb-2 font-medium">Image Uploaded</span>
            <p className="text-xs text-text-muted mb-3 break-all line-clamp-1">{value}</p>

            <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-semibold border border-border-color bg-white text-primary-dark hover:bg-stone-100 transition-colors min-h-[36px]"
              >
                <RefreshCw className="w-3.5 h-3.5 text-accent-gold" />
                <span>Replace</span>
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-semibold border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition-colors min-h-[36px]"
              >
                <X className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty Dropzone State */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-[12px] p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
            isDragging
              ? "border-accent-gold bg-accent-gold/10"
              : "border-border-color hover:border-accent-gold hover:bg-stone-50/60 bg-white"
          }`}
        >
          <div className="w-12 h-12 rounded-full bg-accent-gold/15 flex items-center justify-center text-accent-gold mb-1">
            {uploading ? (
              <div className="w-5 h-5 border-2 border-accent-gold border-t-transparent rounded-full animate-spin" />
            ) : (
              <Upload className="w-6 h-6" />
            )}
          </div>

          <p className="text-sm font-semibold text-primary-dark">
            {uploading ? "Uploading image..." : "Click or drag & drop to upload"}
          </p>
          <p className="text-xs text-text-muted max-w-sm leading-relaxed">
            {helperText}
          </p>
        </div>
      )}
    </div>
  );
}

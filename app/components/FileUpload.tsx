"use client";

import React, { useRef, useState } from "react";

interface FileUploadProps {
  id: string;
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
  loading?: boolean;
}

export default function FileUpload({
  id,
  label,
  file,
  onChange,
  loading = false,
}: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!loading) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (loading) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const droppedFile = files[0];
      if (droppedFile.name.match(/\.(xlsx|xls)$/i)) {
        onChange(droppedFile);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onChange(files[0]);
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="flex flex-col w-full gap-2">
      <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
        {label}
      </label>
      <div
        onClick={() => !loading && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center w-full min-h-[160px] px-6 py-8 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 backdrop-blur-md
          ${
            file
              ? "border-emerald-500/50 bg-emerald-50/5 dark:bg-emerald-950/5 hover:border-emerald-500/70"
              : isDragOver
              ? "border-indigo-500 bg-indigo-50/10 dark:bg-indigo-950/10 scale-[1.02]"
              : "border-zinc-300 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 hover:bg-zinc-50/5 dark:hover:bg-zinc-900/5"
          }
          ${loading ? "opacity-60 cursor-not-allowed" : ""}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          id={id}
          accept=".xlsx, .xls"
          onChange={handleFileChange}
          className="hidden"
          disabled={loading}
        />

        {file ? (
          <div className="flex flex-col items-center text-center animate-fade-in">
            {/* Excel Sheet Visual Icon */}
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 mb-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                />
              </svg>
            </div>
            <p className="max-w-[220px] truncate text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              {file.name}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {formatFileSize(file.size)}
            </p>
            <button
              onClick={clearFile}
              className="mt-4 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 rounded-full transition-all duration-200"
            >
              Remove file
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            {/* Upload Arrow Visual Icon */}
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 mb-3 group-hover:scale-110 transition-transform">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Drag & drop Excel file or{" "}
              <span className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                browse
              </span>
            </p>
            <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
              Supports .xlsx or .xls format
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

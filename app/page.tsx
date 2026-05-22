"use client";

import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import FileUpload from "./components/FileUpload";
import ColumnSelector from "./components/ColumnSelector";
import SummaryStats from "./components/SummaryStats";
import DiffTable from "./components/DiffTable";
import { DiffResult } from "./lib/types";

export default function Home() {
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [sheets, setSheets] = useState<string[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  
  const [selectedSheet, setSelectedSheet] = useState<string>("");
  const [selectedKey, setSelectedKey] = useState<string>("");
  
  const [loading, setLoading] = useState(false);
  const [metadataLoading, setMetadataLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [diffResult, setDiffResult] = useState<DiffResult | null>(null);

  // Client-side extraction of sheets and columns when file1 changes
  useEffect(() => {
    if (!file1) {
      setSheets([]);
      setColumns([]);
      setSelectedSheet("");
      setSelectedKey("");
      setDiffResult(null);
      return;
    }

    const loadMetadata = async () => {
      setMetadataLoading(true);
      setError(null);
      try {
        const arrayBuffer = await file1.arrayBuffer();
        const data = new Uint8Array(arrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        
        const sheetNames = workbook.SheetNames;
        setSheets(sheetNames);
        
        if (sheetNames.length > 0) {
          const defaultSheet = sheetNames[0];
          setSelectedSheet(defaultSheet);
          
          // Load columns for default sheet
          const ws = workbook.Sheets[defaultSheet];
          if (ws) {
            const rows = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1 });
            if (rows.length > 0) {
              const headers = rows[0].map(c => String(c ?? "").trim()).filter(Boolean);
              setColumns(headers);
            }
          }
        }
      } catch (err: any) {
        console.error("Failed to parse metadata from File 1:", err);
        setError("Could not parse File 1. Please ensure it is a valid Excel spreadsheet.");
        setFile1(null);
      } finally {
        setMetadataLoading(false);
      }
    };

    loadMetadata();
  }, [file1]);

  // Update columns when selected worksheet changes
  const handleSheetChange = async (sheetName: string) => {
    setSelectedSheet(sheetName);
    setSelectedKey("");
    if (!file1) return;

    try {
      const arrayBuffer = await file1.arrayBuffer();
      const data = new Uint8Array(arrayBuffer);
      const workbook = XLSX.read(data, { type: "array" });
      const ws = workbook.Sheets[sheetName];
      if (ws) {
        const rows = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1 });
        if (rows.length > 0) {
          const headers = rows[0].map(c => String(c ?? "").trim()).filter(Boolean);
          setColumns(headers);
        } else {
          setColumns([]);
        }
      }
    } catch (err) {
      console.error("Failed to extract headers for sheet:", sheetName, err);
      setColumns([]);
    }
  };

  const handleCompare = async () => {
    if (!file1 || !file2) return;
    setLoading(true);
    setError(null);
    setDiffResult(null);

    const formData = new FormData();
    formData.append("file1", file1);
    formData.append("file2", file2);
    if (selectedSheet) formData.append("sheet", selectedSheet);
    if (selectedKey) formData.append("keyColumn", selectedKey);

    try {
      const response = await fetch("/api/compare", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong during comparison.");
      }

      setDiffResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "An unexpected error occurred during comparison.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile1(null);
    setFile2(null);
    setDiffResult(null);
    setError(null);
  };

  const hasChanges = diffResult && (diffResult.summary.added > 0 || diffResult.summary.removed > 0 || diffResult.summary.modified > 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-zinc-950 transition-colors duration-300 font-sans">
      {/* Premium Navigation Header */}
      <header className="sticky top-0 z-50 w-full border-b border-zinc-200/50 dark:border-zinc-800/50 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 select-none">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white shadow-md shadow-indigo-500/25">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 4.5v15m6-15v15m-10.5-3h15m-15-9h15"
                />
              </svg>
            </div>
            <span className="text-base font-extrabold tracking-tight bg-gradient-to-r from-zinc-950 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
              Excel Diff Engine
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full">
              v1.0
            </span>
          </div>

          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
          >
            Documentation
          </a>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-10 flex flex-col gap-8">
        {/* Intro Hero Section */}
        <div className="flex flex-col gap-3 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Compare Excel spreadsheets instantly.
          </h1>
          <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Upload two Excel sheets, select an optional identifier key, and see cell-level modifications, row insertions, and deletions mapped in real-time.
          </p>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="flex items-start gap-3 p-4 border border-rose-100 dark:border-rose-950 bg-rose-500/5 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 rounded-2xl animate-shake">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-5 h-5 flex-shrink-0 mt-0.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 7.5h.008v.008H12v-.008Z"
              />
            </svg>
            <div className="flex flex-col gap-1">
              <span className="text-sm font-bold">Error encountered</span>
              <span className="text-xs leading-5">{error}</span>
            </div>
          </div>
        )}

        {/* Comparison Dashboard Row */}
        {!diffResult ? (
          <div className="flex flex-col gap-6">
            {/* 1. Files Upload Block */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FileUpload
                id="file1-uploader"
                label="Select original spreadsheet (File 1)"
                file={file1}
                onChange={setFile1}
                loading={loading || metadataLoading}
              />
              <FileUpload
                id="file2-uploader"
                label="Select modified spreadsheet (File 2)"
                file={file2}
                onChange={setFile2}
                loading={loading}
              />
            </div>

            {/* 2. Configure selector Block */}
            {file1 && file2 && (
              <div className="flex flex-col gap-6 animate-fade-in">
                <ColumnSelector
                  sheets={sheets}
                  columns={columns}
                  selectedSheet={selectedSheet}
                  selectedKey={selectedKey}
                  onSheetChange={handleSheetChange}
                  onKeyChange={setSelectedKey}
                  disabled={loading}
                />

                {/* Submit Action */}
                <div className="flex justify-end mt-2">
                  <button
                    onClick={handleCompare}
                    disabled={loading || metadataLoading}
                    className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/25 hover:shadow-indigo-500/35 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <svg
                          className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Comparing datasets...
                      </>
                    ) : (
                      <>
                        Compare files
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                          className="w-4 h-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                          />
                        </svg>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-8 animate-fade-in">
            {/* Comparison Overview Banner */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/40 backdrop-blur-md shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                    />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-extrabold text-zinc-900 dark:text-zinc-50">
                    Comparison complete
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Analyzed sheet <strong className="font-semibold">{selectedSheet}</strong> matching with key <strong className="font-semibold">{selectedKey || "Sequential"}</strong>
                  </span>
                </div>
              </div>

              <button
                onClick={handleReset}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-colors"
              >
                Compare other files
              </button>
            </div>

            {/* Metrics Dashboard */}
            <SummaryStats summary={diffResult.summary} />

            {/* Diff Grid Table */}
            {hasChanges ? (
              <div className="flex flex-col gap-3">
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-zinc-50 pl-1">
                  Detailed Change Map
                </h3>
                <DiffTable
                  columns={diffResult.columns}
                  differences={diffResult.differences}
                  keyColumn={selectedKey || undefined}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-950/40 text-center gap-3">
                <div className="p-3 bg-zinc-100 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500 rounded-full">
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
                      d="M6 18 18 6M6 6l12 12"
                    />
                  </svg>
                </div>
                <h3 className="text-sm font-extrabold text-zinc-800 dark:text-zinc-200">
                  No changes detected
                </h3>
                <p className="max-w-sm text-xs text-zinc-400 dark:text-zinc-500 leading-5">
                  Both worksheets are completely identical at every matched cell position.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modern Compact Footer */}
      <footer className="w-full border-t border-zinc-200/50 dark:border-zinc-800/50 bg-white/40 dark:bg-zinc-950/40 py-6 select-none mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-zinc-400">
          <span>&copy; {new Date().getFullYear()} Excel Diff Engine. Open Source MIT License.</span>
          <div className="flex items-center gap-6">
            <span>Powered by Next.js Standalone</span>
            <span>Created with Antigravity</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

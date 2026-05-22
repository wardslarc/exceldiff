"use client";

import React from "react";

interface ColumnSelectorProps {
  sheets: string[];
  columns: string[];
  selectedSheet: string;
  selectedKey: string;
  onSheetChange: (sheet: string) => void;
  onKeyChange: (key: string) => void;
  disabled?: boolean;
}

export default function ColumnSelector({
  sheets,
  columns,
  selectedSheet,
  selectedKey,
  onSheetChange,
  onKeyChange,
  disabled = false,
}: ColumnSelectorProps) {
  return (
    <div className="w-full p-6 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white/50 dark:bg-zinc-950/50 backdrop-blur-md shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sheet Selector */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="sheet-select"
            className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
          >
            Worksheet Name
          </label>
          <div className="relative">
            <select
              id="sheet-select"
              value={selectedSheet}
              onChange={(e) => onSheetChange(e.target.value)}
              disabled={disabled || sheets.length === 0}
              className="w-full px-4 py-3 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sheets.length === 0 ? (
                <option value="">No sheets loaded</option>
              ) : (
                sheets.map((sheet) => (
                  <option key={sheet} value={sheet}>
                    {sheet}
                  </option>
                ))
              )}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-zinc-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m19.5 8.25-7.5 7.5-7.5-7.5"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Key Column Selector */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="key-select"
            className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
          >
            Unique Key Column <span className="text-zinc-400 dark:text-zinc-500 font-normal">(Optional)</span>
          </label>
          <div className="relative">
            <select
              id="key-select"
              value={selectedKey}
              onChange={(e) => onKeyChange(e.target.value)}
              disabled={disabled || columns.length === 0}
              className="w-full px-4 py-3 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">Sequential Match (By Row Number)</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col} (Key)
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-zinc-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m19.5 8.25-7.5 7.5-7.5-7.5"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2.5 p-3 rounded-xl bg-indigo-500/5 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 text-xs leading-5">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-4 h-4 mt-0.5 flex-shrink-0"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m11.25 11.25.041-.02a.75.75 0 1 1 1.083.692L12.5 13.51a.75.75 0 0 1-1.5-1.59l.25-1.15a.25.25 0 0 0-.25-.27L11.25 11.25Zm.012-3.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
          />
        </svg>
        <span>
          <strong>Pro tip:</strong> Selecting a **Unique Key Column** (like <em>ID</em> or <em>SKU</em>) allows the comparator to identify rows that were moved or updated, regardless of their ordering. Without a key, differences are identified by comparing rows strictly at matching index positions.
        </span>
      </div>
    </div>
  );
}

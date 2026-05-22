"use client";

import React from "react";
import { DiffSummary } from "../lib/types";

interface SummaryStatsProps {
  summary: DiffSummary;
}

export default function SummaryStats({ summary }: SummaryStatsProps) {
  const totalDiffs = summary.added + summary.removed + summary.modified;

  const stats = [
    {
      label: "Total Changes",
      value: totalDiffs,
      colorClass: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
      borderClass: "border-indigo-100 dark:border-indigo-950",
      gradient: "from-indigo-500/5 to-transparent",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-5 h-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5"
          />
        </svg>
      ),
    },
    {
      label: "Rows Added",
      value: summary.added,
      colorClass: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
      borderClass: "border-emerald-100 dark:border-emerald-950",
      gradient: "from-emerald-500/5 to-transparent",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-5 h-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4.5v15m7.5-7.5h-15"
          />
        </svg>
      ),
    },
    {
      label: "Rows Removed",
      value: summary.removed,
      colorClass: "text-rose-600 dark:text-rose-400 bg-rose-500/10",
      borderClass: "border-rose-100 dark:border-rose-950",
      gradient: "from-rose-500/5 to-transparent",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-5 h-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 12h14"
          />
        </svg>
      ),
    },
    {
      label: "Rows Modified",
      value: summary.modified,
      colorClass: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
      borderClass: "border-amber-100 dark:border-amber-950",
      gradient: "from-amber-500/5 to-transparent",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-5 h-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      {stats.map((stat, i) => (
        <div
          key={i}
          className={`relative overflow-hidden flex flex-col justify-between p-5 border rounded-2xl bg-white dark:bg-zinc-950/40 backdrop-blur-md shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.01] ${stat.borderClass}`}
        >
          {/* Subtle gradient overlay */}
          <div
            className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} pointer-events-none`}
          />

          <div className="relative z-10 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {stat.label}
            </span>
            <div className={`p-2 rounded-lg ${stat.colorClass}`}>{stat.icon}</div>
          </div>

          <div className="relative z-10 mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
              {stat.value}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

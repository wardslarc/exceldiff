"use client";

import React, { useState, useMemo } from "react";
import { DiffItem, DiffType } from "../lib/types";

interface DiffTableProps {
  columns: string[];
  differences: DiffItem[];
  keyColumn?: string;
}

export default function DiffTable({
  columns,
  differences,
  keyColumn,
}: DiffTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | DiffType>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Reset pagination on filter or search changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleFilterChange = (filter: "all" | DiffType) => {
    setTypeFilter(filter);
    setCurrentPage(1);
  };

  // Filtered and Searched data
  const filteredData = useMemo(() => {
    return differences.filter((item) => {
      // 1. Filter by Type
      if (typeFilter !== "all" && item.type !== typeFilter) {
        return false;
      }

      // 2. Filter by Search Term
      if (!searchTerm.trim()) {
        return true;
      }

      const term = searchTerm.toLowerCase();

      // Helper to search in a row object
      const searchInRow = (row: Record<string, any>) => {
        return Object.values(row).some((val) =>
          String(val ?? "").toLowerCase().includes(term)
        );
      };

      if (item.type === "modified") {
        const modRow = item.row as { old: Record<string, any>; new: Record<string, any> };
        return searchInRow(modRow.old) || searchInRow(modRow.new);
      } else {
        const singleRow = item.row as Record<string, any>;
        return searchInRow(singleRow);
      }
    });
  }, [differences, typeFilter, searchTerm]);

  // Paginated data
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredData.slice(startIndex, startIndex + pageSize);
  }, [filteredData, currentPage, pageSize]);

  // Quick statistics helper
  const filteredCounts = useMemo(() => {
    return {
      all: differences.length,
      added: differences.filter((d) => d.type === "added").length,
      removed: differences.filter((d) => d.type === "removed").length,
      modified: differences.filter((d) => d.type === "modified").length,
    };
  }, [differences]);

  const renderCellContent = (item: DiffItem, colName: string) => {
    if (item.type === "added") {
      const row = item.row as Record<string, any>;
      return (
        <span className="text-zinc-800 dark:text-zinc-200">
          {String(row[colName] ?? "")}
        </span>
      );
    }

    if (item.type === "removed") {
      const row = item.row as Record<string, any>;
      return (
        <span className="text-zinc-500 dark:text-zinc-400 line-through">
          {String(row[colName] ?? "")}
        </span>
      );
    }

    if (item.type === "modified") {
      const row = item.row as { old: Record<string, any>; new: Record<string, any> };
      const hasChanged = item.changedColumns?.includes(colName);

      const oldVal = row.old[colName];
      const newVal = row.new[colName];

      if (hasChanged) {
        return (
          <div className="flex flex-col gap-1 py-1">
            <span className="text-xs text-rose-500/80 line-through truncate max-w-[180px]" title={`Old: ${oldVal}`}>
              {oldVal === "" ? <em className="text-rose-400/50 italic">(empty)</em> : String(oldVal)}
            </span>
            <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 truncate max-w-[180px]" title={`New: ${newVal}`}>
              {newVal === "" ? <em className="text-emerald-500/50 italic">(empty)</em> : String(newVal)}
            </span>
          </div>
        );
      }

      return (
        <span className="text-zinc-800 dark:text-zinc-300">
          {String(newVal ?? "")}
        </span>
      );
    }

    return null;
  };

  const getRowClass = (type: DiffType) => {
    switch (type) {
      case "added":
        return "bg-emerald-500/5 hover:bg-emerald-500/10 border-l-4 border-l-emerald-500 transition-colors";
      case "removed":
        return "bg-rose-500/5 hover:bg-rose-500/10 border-l-4 border-l-rose-500 transition-colors";
      case "modified":
        return "bg-amber-500/5 hover:bg-amber-500/10 border-l-4 border-l-amber-500 transition-colors";
      default:
        return "";
    }
  };

  const getTypeBadge = (type: DiffType) => {
    switch (type) {
      case "added":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Added
          </span>
        );
      case "removed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Removed
          </span>
        );
      case "modified":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-50" />
            Modified
          </span>
        );
    }
  };

  return (
    <div className="w-full flex flex-col gap-5 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-950/20 shadow-sm p-6 overflow-hidden">
      {/* Header and Filters Bar */}
      <div className="flex flex-col xl:flex-row gap-4 items-stretch xl:items-center justify-between pb-2">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search within differences..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all shadow-inner"
          />
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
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
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.604 10.604Z"
              />
            </svg>
          </div>
        </div>

        {/* Filters Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-xl max-w-fit">
          <button
            onClick={() => handleFilterChange("all")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              typeFilter === "all"
                ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 shadow-sm"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            }`}
          >
            All Changes ({filteredCounts.all})
          </button>
          <button
            onClick={() => handleFilterChange("added")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              typeFilter === "added"
                ? "bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            }`}
          >
            Added ({filteredCounts.added})
          </button>
          <button
            onClick={() => handleFilterChange("removed")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              typeFilter === "removed"
                ? "bg-white dark:bg-zinc-800 text-rose-600 dark:text-rose-400 shadow-sm"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            }`}
          >
            Removed ({filteredCounts.removed})
          </button>
          <button
            onClick={() => handleFilterChange("modified")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              typeFilter === "modified"
                ? "bg-white dark:bg-zinc-800 text-amber-600 dark:text-amber-400 shadow-sm"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            }`}
          >
            Modified ({filteredCounts.modified})
          </button>
        </div>
      </div>

      {/* Responsive Grid Container */}
      <div className="overflow-x-auto w-full border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/50 dark:bg-zinc-950/20 shadow-inner">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold select-none">
              <th className="px-5 py-3.5 w-[80px]">Row No.</th>
              <th className="px-5 py-3.5 w-[140px]">Change Type</th>
              {columns.map((col) => {
                const isKey = col === keyColumn;
                return (
                  <th
                    key={col}
                    className={`px-5 py-3.5 min-w-[150px] font-semibold ${
                      isKey
                        ? "text-indigo-600 dark:text-indigo-400 font-bold border-x border-indigo-100/30 bg-indigo-500/5"
                        : ""
                    }`}
                  >
                    {col}
                    {isKey && (
                      <span className="ml-1.5 inline-block text-[10px] uppercase font-extrabold tracking-wider bg-indigo-500 text-white px-1.5 py-0.5 rounded-md">
                        Key
                      </span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-850">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 2}
                  className="px-6 py-12 text-center text-zinc-400 dark:text-zinc-500"
                >
                  <div className="flex flex-col items-center gap-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-8 h-8 opacity-40 text-zinc-500"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.25 13.5h3.86a2.25 2.25 0 0 1 2.008 1.24l.885 1.77a2.25 2.25 0 0 0 2.007 1.241h1.98a2.25 2.25 0 0 0 2.007-1.24l.885-1.77a2.25 2.25 0 0 1 2.007-1.241h3.86m-18 0h18M2.25 9l.34-1.57A2.25 2.25 0 0 1 4.793 5.82h14.414a2.25 2.25 0 0 1 2.203 1.61l.34 1.57M16.5 18.75h.008v.008h-.008v-.008Zm0-3h.008v.008h-.008v-.008Zm-3 3h.008v.008h-.008v-.008Zm0-3h.008v.008h-.008v-.008Zm-3 3h.008v.008h-.008v-.008Zm0-3h.008v.008h-.008v-.008Zm-3 3h.008v.008h-.008v-.008Zm0-3h.008v.008h-.008v-.008Z"
                      />
                    </svg>
                    <span>No differences found matching your filters.</span>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((item, index) => {
                const uniqueRowId = `diff-row-${item.type}-${item.index}-${index}`;
                // Index is 0-indexed from the sheet rows array, so add 2 to represent row number in Excel file (header is Row 1)
                const excelRowNumber = item.index >= 0 ? item.index + 2 : "N/A";
                
                return (
                  <tr
                    key={uniqueRowId}
                    id={uniqueRowId}
                    className={getRowClass(item.type)}
                  >
                    <td className="px-5 py-3 font-medium text-zinc-500 select-none">
                      {excelRowNumber}
                    </td>
                    <td className="px-5 py-3 select-none">
                      {getTypeBadge(item.type)}
                    </td>
                    {columns.map((col) => {
                      const isKey = col === keyColumn;
                      const hasChanged = item.type === "modified" && item.changedColumns?.includes(col);

                      return (
                        <td
                          key={col}
                          className={`px-5 py-3 ${
                            isKey
                              ? "font-semibold border-x border-indigo-100/20 bg-indigo-500/[0.02]"
                              : ""
                          } ${
                            hasChanged
                              ? "bg-amber-500/10 dark:bg-amber-500/15"
                              : ""
                          }`}
                        >
                          {renderCellContent(item, col)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          {/* Items count */}
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Showing <strong className="text-zinc-800 dark:text-zinc-200">{(currentPage - 1) * pageSize + 1}</strong> to{" "}
            <strong className="text-zinc-800 dark:text-zinc-200">
              {Math.min(currentPage * pageSize, totalItems)}
            </strong>{" "}
            of <strong className="text-zinc-800 dark:text-zinc-200">{totalItems}</strong> entries
          </span>

          {/* Controls */}
          <div className="flex items-center gap-4">
            {/* Page Size Select */}
            <div className="flex items-center gap-2 select-none">
              <span className="text-xs font-semibold text-zinc-400">Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-1 text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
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
                    d="M15.75 19.5 8.25 12l7.5-7.5"
                  />
                </svg>
              </button>

              <div className="text-xs font-bold text-zinc-700 dark:text-zinc-300 select-none px-2.5">
                Page {currentPage} of {totalPages}
              </div>

              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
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
                    d="m8.25 4.5 7.5 7.5-7.5 7.5"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

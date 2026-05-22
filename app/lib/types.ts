export type DiffType = 'added' | 'removed' | 'modified';

export interface DiffItem {
  type: DiffType;
  row: Record<string, any> | { old: Record<string, any>; new: Record<string, any> };
  changedColumns?: string[];
  index: number;
}

export interface DiffSummary {
  added: number;
  removed: number;
  modified: number;
}

export interface DiffResult {
  summary: DiffSummary;
  differences: DiffItem[];
  columns: string[];
}

export interface ComparisonConfig {
  sheet?: string;
  keyColumn?: string;
}

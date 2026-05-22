import { DiffResult, DiffItem } from './types';

/**
 * Compares two rows field-by-field and returns which columns have changes.
 */
export function getChangedColumns(
  oldRow: Record<string, any>,
  newRow: Record<string, any>
): string[] {
  const allKeys = Array.from(new Set([...Object.keys(oldRow), ...Object.keys(newRow)]));
  return allKeys.filter(key => {
    const val1 = oldRow[key];
    const val2 = newRow[key];
    
    // Normalize values to trim whitespaces and represent null/undefined consistently
    const norm1 = val1 === null || val1 === undefined ? '' : String(val1).trim();
    const norm2 = val2 === null || val2 === undefined ? '' : String(val2).trim();
    
    // Numeric tolerance check (e.g., comparing 12.0 to 12)
    const num1 = Number(norm1);
    const num2 = Number(norm2);
    if (!isNaN(num1) && !isNaN(num2) && norm1 !== '' && norm2 !== '') {
      return num1 !== num2;
    }
    
    return norm1 !== norm2;
  });
}

/**
 * Compares two arrays of objects representing sheet rows.
 * Supports index-based comparison (sequential alignment) and key-based comparison.
 */
export function compareRows(
  oldRows: Record<string, any>[],
  newRows: Record<string, any>[],
  keyColumn?: string
): DiffResult {
  const differences: DiffItem[] = [];
  
  // Create a union of all unique column headers across both datasets
  const columnsSet = new Set<string>();
  oldRows.forEach(r => Object.keys(r).forEach(k => columnsSet.add(k)));
  newRows.forEach(r => Object.keys(r).forEach(k => columnsSet.add(k)));
  const columns = Array.from(columnsSet);

  if (keyColumn && columnsSet.has(keyColumn)) {
    // Key-based comparison
    const oldMap = new Map<string, { row: Record<string, any>; index: number }>();
    oldRows.forEach((row, i) => {
      const keyVal = String(row[keyColumn] ?? '').trim();
      if (keyVal) {
        oldMap.set(keyVal, { row, index: i });
      }
    });

    const newMap = new Map<string, { row: Record<string, any>; index: number }>();
    newRows.forEach((row, i) => {
      const keyVal = String(row[keyColumn] ?? '').trim();
      if (keyVal) {
        newMap.set(keyVal, { row, index: i });
      }
    });

    // 1. Identify removed rows: exists in old, missing in new
    oldRows.forEach((oldRow, i) => {
      const keyVal = String(oldRow[keyColumn] ?? '').trim();
      if (!keyVal || !newMap.has(keyVal)) {
        differences.push({
          type: 'removed',
          row: oldRow,
          index: i
        });
      }
    });

    // 2. Identify added and modified rows: key in new
    newRows.forEach((newRow, i) => {
      const keyVal = String(newRow[keyColumn] ?? '').trim();
      if (!keyVal || !oldMap.has(keyVal)) {
        differences.push({
          type: 'added',
          row: newRow,
          index: i
        });
      } else {
        const oldEntry = oldMap.get(keyVal)!;
        const changedCols = getChangedColumns(oldEntry.row, newRow);
        if (changedCols.length > 0) {
          differences.push({
            type: 'modified',
            row: { old: oldEntry.row, new: newRow },
            changedColumns: changedCols,
            index: i
          });
        }
      }
    });
  } else {
    // Index-based comparison (row position matching)
    const maxLen = Math.max(oldRows.length, newRows.length);
    for (let i = 0; i < maxLen; i++) {
      const oldRow = oldRows[i];
      const newRow = newRows[i];

      if (oldRow && !newRow) {
        differences.push({
          type: 'removed',
          row: oldRow,
          index: i
        });
      } else if (!oldRow && newRow) {
        differences.push({
          type: 'added',
          row: newRow,
          index: i
        });
      } else if (oldRow && newRow) {
        const changedCols = getChangedColumns(oldRow, newRow);
        if (changedCols.length > 0) {
          differences.push({
            type: 'modified',
            row: { old: oldRow, new: newRow },
            changedColumns: changedCols,
            index: i
          });
        }
      }
    }
  }

  // Sort differences by index so that visual presentation reflects original row order
  differences.sort((a, b) => a.index - b.index);

  const summary = {
    added: differences.filter(d => d.type === 'added').length,
    removed: differences.filter(d => d.type === 'removed').length,
    modified: differences.filter(d => d.type === 'modified').length,
  };

  return { summary, differences, columns };
}

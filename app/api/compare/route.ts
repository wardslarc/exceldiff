import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { compareRows } from '@/app/lib/compare';
import { DiffResult } from '@/app/lib/types';

// Allow parsing larger files in serverless environments (up to 30s)
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file1 = formData.get('file1') as File | null;
    const file2 = formData.get('file2') as File | null;
    const sheet = formData.get('sheet') as string | null;
    const keyColumn = formData.get('keyColumn') as string | null;

    // Validation checks
    if (!file1 || !file2) {
      return NextResponse.json(
        { error: 'Both File 1 and File 2 are required.' },
        { status: 400 }
      );
    }

    if (
      !file1.name.match(/\.(xlsx|xls)$/i) ||
      !file2.name.match(/\.(xlsx|xls)$/i)
    ) {
      return NextResponse.json(
        { error: 'Only Excel files (.xlsx or .xls) are supported.' },
        { status: 400 }
      );
    }

    // Convert Files to ArrayBuffers, then process as Buffers
    const arrayBuffer1 = await file1.arrayBuffer();
    const arrayBuffer2 = await file2.arrayBuffer();

    const buf1 = Buffer.from(arrayBuffer1);
    const buf2 = Buffer.from(arrayBuffer2);

    // Read workbooks
    const wb1 = XLSX.read(buf1, { type: 'buffer' });
    const wb2 = XLSX.read(buf2, { type: 'buffer' });

    // Determine target sheet
    const sheetName = sheet || wb1.SheetNames[0];
    if (!sheetName) {
      return NextResponse.json(
        { error: 'File 1 has no sheets available.' },
        { status: 422 }
      );
    }

    const ws1 = wb1.Sheets[sheetName];
    const ws2 = wb2.Sheets[sheetName];

    if (!ws1) {
      return NextResponse.json(
        { error: `Sheet "${sheetName}" not found in File 1.` },
        { status: 422 }
      );
    }

    if (!ws2) {
      return NextResponse.json(
        { error: `Sheet "${sheetName}" not found in File 2.` },
        { status: 422 }
      );
    }

    // Convert Sheets to JSON Arrays
    // Use raw values and set defval to '' so missing keys align correctly in comparison
    const rows1 = XLSX.utils.sheet_to_json<Record<string, any>>(ws1, { defval: '' });
    const rows2 = XLSX.utils.sheet_to_json<Record<string, any>>(ws2, { defval: '' });

    // Run sheet comparison engine
    const diffResult: DiffResult = compareRows(rows1, rows2, keyColumn || undefined);

    return NextResponse.json(diffResult);
  } catch (error: any) {
    console.error('Error comparing Excel files:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to parse and compare Excel sheets.' },
      { status: 500 }
    );
  }
}

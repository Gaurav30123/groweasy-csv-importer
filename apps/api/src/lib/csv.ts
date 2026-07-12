import { parse } from "csv-parse/sync";
import type { RawCsvRecord } from "@groweasy/shared";

export function parseCsvBuffer(buffer: Buffer): RawCsvRecord[] {
  const text = buffer.toString("utf8").replace(/^\uFEFF/, "");
  return parse(text, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
    relax_quotes: true,
    relax_column_count: true
  }) as RawCsvRecord[];
}

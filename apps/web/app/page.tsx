"use client";

import { CRM_FIELDS, type ImportResponse, type RawCsvRecord } from "@groweasy/shared";
import Papa from "papaparse";
import { CheckCircle2, Moon, Sun, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { UploadZone } from "@/components/UploadZone";
import { importCsv } from "@/lib/api";

type PreviewState = {
  file: File;
  rows: RawCsvRecord[];
  columns: string[];
};

export default function HomePage() {
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [result, setResult] = useState<ImportResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(false);

  const sampleRows = useMemo(() => preview?.rows.slice(0, 50) ?? [], [preview]);

  function handleFile(file: File) {
    setError("");
    setResult(null);
    Papa.parse<RawCsvRecord>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: ({ data, meta, errors }) => {
        if (errors.length) {
          setError(errors[0].message);
          return;
        }
        const rows = data.filter((row) => Object.values(row).some(Boolean));
        setPreview({ file, rows, columns: meta.fields ?? [] });
      },
      error: (parseError) => setError(parseError.message)
    });
  }

  async function confirmImport() {
    if (!preview) return;
    setLoading(true);
    setError("");
    try {
      setResult(await importCsv(preview.file));
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : "Import failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={dark ? "app dark" : "app"}>
      <div className="shell">
        <header className="topbar">
          <div>
            <p className="eyebrow">GrowEasy Assignment</p>
            <h1>AI CSV Importer</h1>
          </div>
          <button className="icon-button" onClick={() => setDark((value) => !value)} aria-label="Toggle dark mode">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </header>

        <UploadZone onFile={handleFile} />

        {preview && (
          <section className="import-panel">
            <div>
              <h2>{preview.file.name}</h2>
              <p>{preview.rows.length} rows detected. Review the preview, then confirm import.</p>
            </div>
            <button className="primary-button" onClick={confirmImport} disabled={loading}>
              {loading ? "AI processing..." : "Confirm Import"}
            </button>
          </section>
        )}

        {loading && (
          <div className="progress">
            <div />
            <span>Mapping fields, validating contacts, and normalizing CRM records.</span>
          </div>
        )}

        {error && (
          <div className="alert error">
            <XCircle size={18} />
            {error}
          </div>
        )}

        {preview && (
          <DataTable title="Uploaded CSV Preview" rows={sampleRows} columns={preview.columns} emptyText="No CSV rows found." />
        )}

        {result && (
          <>
            <section className="stats">
              <article>
                <span>Total imported</span>
                <strong>{result.summary.totalImported}</strong>
              </article>
              <article>
                <span>Total skipped</span>
                <strong>{result.summary.totalSkipped}</strong>
              </article>
              <article>
                <span>Rows processed</span>
                <strong>{result.summary.totalRows}</strong>
              </article>
              <article>
                <span>Provider</span>
                <strong>{result.summary.aiProvider}</strong>
              </article>
            </section>
            <div className="alert success">
              <CheckCircle2 size={18} />
              Import complete. Parsed records use the GrowEasy CRM schema.
            </div>
            <DataTable title="Parsed CRM Records" rows={result.records} columns={[...CRM_FIELDS]} emptyText="No valid CRM records extracted." />
            <DataTable title="Skipped Records" rows={result.skipped.map((item) => ({ rowNumber: String(item.rowNumber), reason: item.reason, ...item.original }))} emptyText="No skipped records." />
          </>
        )}
      </div>
    </main>
  );
}

"use client";

import { CRM_FIELDS } from "@groweasy/shared";

type DataTableProps = {
  title: string;
  rows: Array<Record<string, string>>;
  columns?: string[];
  emptyText: string;
};

export function DataTable({ title, rows, columns, emptyText }: DataTableProps) {
  const resolvedColumns = columns ?? (rows.length ? Object.keys(rows[0]) : CRM_FIELDS);

  return (
    <section className="table-section">
      <div className="section-heading">
        <h2>{title}</h2>
        <span>{rows.length} rows</span>
      </div>
      <div className="table-wrap">
        {rows.length === 0 ? (
          <div className="empty">{emptyText}</div>
        ) : (
          <table>
            <thead>
              <tr>
                {resolvedColumns.map((column) => (
                  <th key={column}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  {resolvedColumns.map((column) => (
                    <td key={column}>{String(row[column] ?? "")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

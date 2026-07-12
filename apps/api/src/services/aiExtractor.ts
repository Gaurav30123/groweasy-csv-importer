import OpenAI from "openai";
import { CRM_FIELDS, CRM_STATUSES, DATA_SOURCES, type CrmRecord, type RawCsvRecord } from "@groweasy/shared";
import { config } from "../config.js";
import { mapRowsHeuristically } from "./heuristicMapper.js";

type AiBatchResult = {
  records: CrmRecord[];
  skipped: Array<{ index: number; reason: string }>;
};

const systemPrompt = `You extract CRM leads from arbitrary CSV rows into GrowEasy CRM JSON.
Return only strict JSON with keys: records and skipped.
CRM fields: ${CRM_FIELDS.join(", ")}.
Allowed crm_status values: ${CRM_STATUSES.join(", ")}. Leave blank if uncertain.
Allowed data_source values: ${DATA_SOURCES.join(", ")}. Leave blank if uncertain.
Use the first email/mobile as primary. Put extra emails, extra phones, remarks, comments, follow-up notes, and unmatched useful details in crm_note.
created_at must be parseable by JavaScript new Date(created_at), or blank.
Skip rows with neither email nor mobile. For skipped rows, return original zero-based index in this batch and a reason.
Never add fields outside the schema. Escape line breaks as \\n.`;

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size));
  return chunks;
}

function sanitizeRecord(record: Partial<CrmRecord>): CrmRecord {
  const empty = mapRowsHeuristically([record as RawCsvRecord]).records[0];
  const sanitized = { ...empty };
  for (const field of CRM_FIELDS) {
    sanitized[field] = String(record[field] ?? sanitized[field] ?? "").replace(/\r?\n/g, "\\n").trim();
  }
  if (!CRM_STATUSES.includes(sanitized.crm_status as never)) sanitized.crm_status = "";
  if (!DATA_SOURCES.includes(sanitized.data_source as never)) sanitized.data_source = "";
  return sanitized;
}

async function extractBatch(client: OpenAI, rows: RawCsvRecord[]): Promise<AiBatchResult> {
  const completion = await client.chat.completions.create({
    model: config.openAiModel,
    temperature: 0,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: JSON.stringify({ rows }) }
    ]
  });
  const content = completion.choices[0]?.message.content ?? "{\"records\":[],\"skipped\":[]}";
  const parsed = JSON.parse(content) as AiBatchResult;
  return {
    records: (parsed.records ?? []).map(sanitizeRecord).filter((record) => record.email || record.mobile_without_country_code),
    skipped: parsed.skipped ?? []
  };
}

export async function extractCrmRecords(rows: RawCsvRecord[]) {
  if (!config.openAiApiKey) {
    return { ...mapRowsHeuristically(rows), provider: "heuristic-fallback" as const };
  }

  const client = new OpenAI({ apiKey: config.openAiApiKey });
  const records: CrmRecord[] = [];
  const skipped = [];
  let offset = 0;

  for (const batch of chunk(rows, config.batchSize)) {
    try {
      const result = await extractBatch(client, batch);
      records.push(...result.records);
      skipped.push(...result.skipped.map((item) => ({ rowNumber: offset + item.index + 2, reason: item.reason, original: rows[offset + item.index] })));
    } catch {
      const fallback = mapRowsHeuristically(batch);
      records.push(...fallback.records);
      skipped.push(...fallback.skipped.map((item) => ({ ...item, rowNumber: item.rowNumber + offset })));
    }
    offset += batch.length;
  }

  return { records, skipped, provider: "openai" as const };
}

export const CRM_FIELDS = [
  "created_at",
  "name",
  "email",
  "country_code",
  "mobile_without_country_code",
  "company",
  "city",
  "state",
  "country",
  "lead_owner",
  "crm_status",
  "crm_note",
  "data_source",
  "possession_time",
  "description"
] as const;

export const CRM_STATUSES = [
  "GOOD_LEAD_FOLLOW_UP",
  "DID_NOT_CONNECT",
  "BAD_LEAD",
  "SALE_DONE"
] as const;

export const DATA_SOURCES = [
  "leads_on_demand",
  "meridian_tower",
  "eden_park",
  "varah_swamy",
  "sarjapur_plots"
] as const;

export type CrmField = typeof CRM_FIELDS[number];
export type CrmStatus = typeof CRM_STATUSES[number];
export type DataSource = typeof DATA_SOURCES[number];

export type RawCsvRecord = Record<string, string>;

export type CrmRecord = Record<CrmField, string>;

export interface SkippedRecord {
  rowNumber: number;
  reason: string;
  original: RawCsvRecord;
}

export interface ImportSummary {
  totalRows: number;
  totalImported: number;
  totalSkipped: number;
  aiProvider: "openai" | "heuristic-fallback";
}

export interface ImportResponse {
  records: CrmRecord[];
  skipped: SkippedRecord[];
  summary: ImportSummary;
}

export const emptyCrmRecord = (): CrmRecord => ({
  created_at: "",
  name: "",
  email: "",
  country_code: "",
  mobile_without_country_code: "",
  company: "",
  city: "",
  state: "",
  country: "",
  lead_owner: "",
  crm_status: "",
  crm_note: "",
  data_source: "",
  possession_time: "",
  description: ""
});

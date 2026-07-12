import { CRM_STATUSES, DATA_SOURCES, emptyCrmRecord, type CrmRecord, type RawCsvRecord, type SkippedRecord } from "@groweasy/shared";
import { cleanCell, findEmails, findPhones, normalizeKey, splitPhone } from "../lib/text.js";

const FIELD_ALIASES: Record<keyof CrmRecord, string[]> = {
  created_at: ["createdat", "created", "date", "timestamp", "leadcreated", "submittedat", "submissiondate"],
  name: ["name", "fullname", "customername", "clientname", "leadname", "contactname"],
  email: ["email", "emailaddress", "mail", "primaryemail"],
  country_code: ["countrycode", "dialcode", "phonecode"],
  mobile_without_country_code: ["mobile", "phone", "phonenumber", "contact", "contactno", "contactnumber", "whatsapp", "mobilewithoutcountrycode"],
  company: ["company", "organization", "organisation", "business", "firm"],
  city: ["city", "locationcity"],
  state: ["state", "province", "region"],
  country: ["country", "nation"],
  lead_owner: ["leadowner", "owner", "assignedto", "agent", "salesperson"],
  crm_status: ["status", "leadstatus", "crmstatus", "stage", "disposition"],
  crm_note: ["note", "notes", "remarks", "comment", "comments", "followup", "feedback"],
  data_source: ["source", "datasource", "campaign", "project", "property", "leadsource"],
  possession_time: ["possession", "possessiontime", "movein", "timeline"],
  description: ["description", "requirement", "message", "query", "details"]
};

function pick(row: RawCsvRecord, field: keyof CrmRecord): string {
  const entries = Object.entries(row).map(([key, value]) => [normalizeKey(key), cleanCell(value)] as const);
  const aliases = FIELD_ALIASES[field];
  return entries.find(([key]) => aliases.includes(key))?.[1] ?? "";
}

function inferStatus(rowText: string): string {
  const text = rowText.toLowerCase();
  if (/(closed|sale done|won|booked|converted)/.test(text)) return "SALE_DONE";
  if (/(bad|invalid|not interested|junk|wrong)/.test(text)) return "BAD_LEAD";
  if (/(did not connect|not reachable|busy|callback|try again|no answer)/.test(text)) return "DID_NOT_CONNECT";
  if (/(follow|interested|demo|good|hot|warm)/.test(text)) return "GOOD_LEAD_FOLLOW_UP";
  return "";
}

function inferSource(rowText: string): string {
  const normalized = rowText.toLowerCase().replace(/[^a-z0-9]+/g, "_");
  return DATA_SOURCES.find((source) => normalized.includes(source)) ?? "";
}

function toValidDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toISOString();
}

export function mapRowsHeuristically(rows: RawCsvRecord[]): { records: CrmRecord[]; skipped: SkippedRecord[] } {
  const records: CrmRecord[] = [];
  const skipped: SkippedRecord[] = [];

  rows.forEach((row, index) => {
    const record = emptyCrmRecord();
    const rowText = Object.values(row).map(cleanCell).join(" | ");
    const emails = findEmails(rowText);
    const phones = findPhones(rowText);

    for (const field of Object.keys(record) as (keyof CrmRecord)[]) {
      record[field] = pick(row, field);
    }

    record.email = findEmails(record.email)[0] || emails[0] || "";
    const phone = findPhones(record.mobile_without_country_code)[0] || record.mobile_without_country_code || phones[0] || "";
    const split = splitPhone(phone);
    record.country_code = record.country_code || split.country_code;
    record.mobile_without_country_code = split.mobile_without_country_code;
    record.crm_status = CRM_STATUSES.includes(record.crm_status as never) ? record.crm_status : inferStatus(rowText);
    record.data_source = DATA_SOURCES.includes(record.data_source as never) ? record.data_source : inferSource(rowText);
    record.created_at = toValidDate(record.created_at);

    const overflow: string[] = [];
    if (emails.length > 1) overflow.push(`Extra emails: ${emails.slice(1).join(", ")}`);
    if (phones.length > 1) overflow.push(`Extra phones: ${phones.slice(1).join(", ")}`);
    record.crm_note = [record.crm_note, ...overflow].filter(Boolean).join(" | ");

    if (!record.email && !record.mobile_without_country_code) {
      skipped.push({ rowNumber: index + 2, reason: "Missing email and mobile number", original: row });
    } else {
      records.push(record);
    }
  });

  return { records, skipped };
}

# GrowEasy AI CSV Importer

Full-stack assignment submission for the Software Developer Intern / Full-Time role.

The app lets users upload any valid CSV, preview the raw rows first, confirm the import, and then receive GrowEasy CRM records extracted by an AI-backed backend. If `OPENAI_API_KEY` is not configured, the API uses a deterministic fallback mapper so the project still works during review.

## Features

- Responsive Next.js frontend with drag and drop CSV upload.
- Local CSV preview before any AI processing.
- Horizontal and vertical scrolling tables with sticky headers.
- Confirm step before backend processing.
- Express API with in-memory CSV upload.
- Batch-based AI extraction using OpenAI.
- Strict CRM schema, allowed status values, allowed data source values.
- Skips invalid rows without email or mobile number.
- Notes overflow handling for extra emails, extra phones, remarks, and comments.
- Loading state, error handling, summary counters, skipped-row table, and dark mode.
- Unit test covering messy-field mapping.

## CRM Fields

`created_at,name,email,country_code,mobile_without_country_code,company,city,state,country,lead_owner,crm_status,crm_note,data_source,possession_time,description`

Allowed `crm_status` values:

- `GOOD_LEAD_FOLLOW_UP`
- `DID_NOT_CONNECT`
- `BAD_LEAD`
- `SALE_DONE`

Allowed `data_source` values:

- `leads_on_demand`
- `meridian_tower`
- `eden_park`
- `varah_swamy`
- `sarjapur_plots`

## Tech Stack

- Frontend: Next.js, React, TypeScript, PapaParse
- Backend: Node.js, Express, Multer, csv-parse, OpenAI SDK
- Shared package: TypeScript CRM schema
- Tests: Vitest

## Local Setup

```bash
pnpm install
cp .env.example .env
pnpm dev
```

Open:

- Frontend: `http://localhost:3000`
- Backend health check: `http://localhost:4000/health`

To enable real AI extraction, add this to `.env`:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o-mini
```

Without an API key, imports still work with the built-in heuristic fallback.

## Test the Assignment Flow

1. Start the app with `npm run dev`.
2. Upload `samples/messy-real-estate-leads.csv`.
3. Review the uploaded rows in the preview table.
4. Click `Confirm Import`.
5. Review parsed CRM records, skipped rows, and summary counters.

## API

### `POST /api/import`

Multipart form upload:

- Field name: `file`
- Type: CSV

Response:

```json
{
  "records": [],
  "skipped": [],
  "summary": {
    "totalRows": 0,
    "totalImported": 0,
    "totalSkipped": 0,
    "aiProvider": "openai"
  }
}
```

`aiProvider` is `openai` when an API key is configured and `heuristic-fallback` otherwise.

## Scripts

```bash
pnpm dev
pnpm build
pnpm test
pnpm typecheck
```

## Architecture Notes

The backend intentionally separates concerns:

- `routes/import.ts` handles upload validation and response shaping.
- `lib/csv.ts` parses CSV buffers.
- `services/aiExtractor.ts` owns batching, OpenAI prompting, fallback behavior, and schema cleanup.
- `services/heuristicMapper.ts` provides a no-key fallback and testable edge-case behavior.
- `packages/shared` defines the CRM field contract used by both apps.

The prompt forces strict JSON, fixed CRM fields, allowed enum values, JavaScript-compatible dates, escaped line breaks, overflow notes, and invalid-row skipping.

## Deployment

Suggested deployment:

- Frontend: Vercel
- Backend: Render, Railway, or Fly.io
- Environment variables:
  - `NEXT_PUBLIC_API_URL`
  - `OPENAI_API_KEY`
  - `OPENAI_MODEL`
  - `API_PORT`

For quick containerized local runs:

```bash
cd docker
docker compose up --build
```

## Position

Software Developer Intern

import { Router } from "express";
import multer from "multer";
import { parseCsvBuffer } from "../lib/csv.js";
import { extractCrmRecords } from "../services/aiExtractor.js";
import { config } from "../config.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

export const importRouter = Router();

importRouter.post("/import", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "CSV file is required under form field 'file'." });
      return;
    }
    const rows = parseCsvBuffer(req.file.buffer);
    if (rows.length > config.maxRows) {
      res.status(413).json({ error: `CSV has ${rows.length} rows. Maximum allowed is ${config.maxRows}.` });
      return;
    }
    const result = await extractCrmRecords(rows);
    res.json({
      records: result.records,
      skipped: result.skipped,
      summary: {
        totalRows: rows.length,
        totalImported: result.records.length,
        totalSkipped: result.skipped.length,
        aiProvider: result.provider
      }
    });
  } catch (error) {
    next(error);
  }
});

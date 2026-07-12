import { describe, expect, it } from "vitest";
import { mapRowsHeuristically } from "../services/heuristicMapper.js";

describe("mapRowsHeuristically", () => {
  it("maps messy lead rows and skips invalid records", () => {
    const result = mapRowsHeuristically([
      {
        "Full Name": "John Doe",
        "Contact No": "+91 98765 43210 / +91 90000 00000",
        "Email Address": "john@example.com, second@example.com",
        Campaign: "Eden Park launch",
        Remarks: "Interested, follow up tomorrow"
      },
      {
        Name: "No Contact",
        Remarks: "Missing contact details"
      }
    ]);

    expect(result.records).toHaveLength(1);
    expect(result.skipped).toHaveLength(1);
    expect(result.records[0].name).toBe("John Doe");
    expect(result.records[0].email).toBe("john@example.com");
    expect(result.records[0].country_code).toBe("+91");
    expect(result.records[0].mobile_without_country_code).toBe("9876543210");
    expect(result.records[0].data_source).toBe("eden_park");
    expect(result.records[0].crm_status).toBe("GOOD_LEAD_FOLLOW_UP");
    expect(result.records[0].crm_note).toContain("second@example.com");
  });
});

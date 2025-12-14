const csv = require("csvtojson");
const dayjs = require("dayjs");

/** Trim and normalize strings */
function normalizeString(str) {
  return str ? String(str).trim() : "";
}

/** Convert phone to +91XXXXXXXXXX */
function normalizePhone(phone) {
  if (!phone) return "";
  let p = phone.toString().replace(/\D/g, "");
  if (p.startsWith("0")) p = p.substring(1);
  if (!p.startsWith("91")) p = "91" + p;
  return "+" + p;
}

/**
 * CSV Parser for dynamic date columns:
 * Example headers: 13-11-25_M, 13-11-25_A, 14-11-25_M ...
 */
async function parseCSVToFacultyDuties(csvInput) {
  const rows = await csv().fromFile(csvInput); // supports file path
  const duties = [];

  for (const row of rows) {
    const facultyName = normalizeString(row["name"]);
    const facultyEmail = normalizeString(row["email"]);
    const facultyPhone = normalizePhone(row["phone"]);
    const branch = normalizeString(row["branch"]);
    const dutyType = normalizeString(row["type"] || "IN").toUpperCase();

    if (!facultyName || (!facultyEmail && !facultyPhone)) {
      continue; // skip invalid faculty
    }

    // Create facultyKey
    const facultyKey = facultyEmail.toLowerCase() || facultyPhone;

    // Loop all row columns
    for (let header of Object.keys(row)) {
      header = normalizeString(header);
      if (!header.includes("_")) continue; // Not a duty header

      const cellValue = normalizeString(row[header]);
      if (cellValue !== "1") continue; // Duty not assigned

      const [datePart, sessionRaw] = header.split("_");
      const session = normalizeString(sessionRaw).toUpperCase(); // M/A
      if (!["M", "A"].includes(session)) continue;

      const [dd, mm, yy] = datePart.split("-");
      const year = `20${yy}`;
      const time = session === "M" ? "09:30" : "14:00";

      const dutyDate = dayjs(`${year}-${mm}-${dd} ${time}`).toDate();

      duties.push({
        facultyKey,
        facultyName,
        facultyEmail,
        facultyPhone,
        branch,
        dutyType,
        rawDateSession: header,
        dutyDate,
        session,
      });
    }
  }

  return duties;
}

module.exports = { parseCSVToFacultyDuties };

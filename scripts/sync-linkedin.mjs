#!/usr/bin/env node

import fs from "fs";
import path from "path";

function printHelp() {
  console.log(`Usage: npm run sync-linkedin -- <path-to-linkedin-csv-export-dir> [--dry-run]

Reads official LinkedIn Data Export CSV files (Positions.csv, Education.csv, Skills.csv)
from a local directory, allowlists only public career fields (stripping PII),
and prints structured JSON ready to review and apply to app/data/.

Options:
  --dry-run   Preview parsed output without writing files (default)
  --help, -h  Show this help message
`);
}

function parseCsvLine(line) {
  const fields = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

function readCsvFile(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n").trim();
  if (!raw) return [];
  const lines = raw.split("\n").filter(Boolean);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? "";
    });
    return row;
  });
}

function makeStableId(prefix, a, b) {
  const slug = `${a}-${b}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${prefix}-${slug}`;
}

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  printHelp();
  process.exit(0);
}

const exportDir = path.resolve(args.find((a) => !a.startsWith("--")) || "");
if (!fs.existsSync(exportDir) || !fs.statSync(exportDir).isDirectory()) {
  console.error(`Error: Directory not found: ${exportDir}`);
  process.exit(1);
}

const positions = readCsvFile(path.join(exportDir, "Positions.csv")).map((row) => ({
  id: makeStableId("exp", row["Company Name"] || "org", row["Started On"] || "date"),
  period: `${row["Started On"] || ""} – ${row["Finished On"] || "Present"}`.trim(),
  position: row["Title"] || "",
  place: row["Company Name"] || "",
  location: row["Location"] || undefined,
  description: row["Description"] ? [row["Description"]] : [],
}));

const education = readCsvFile(path.join(exportDir, "Education.csv")).map((row) => ({
  id: makeStableId("edu", row["School Name"] || "school", row["Start Date"] || "date"),
  degree: row["Degree Name"] || "",
  school: row["School Name"] || "",
  period: `${row["Start Date"] || ""} – ${row["End Date"] || ""}`.trim(),
  description: row["Notes"] || undefined,
}));

const skills = readCsvFile(path.join(exportDir, "Skills.csv"))
  .map((row) => row["Name"])
  .filter(Boolean);

console.log(
  JSON.stringify(
    {
      syncedAt: new Date().toISOString().split("T")[0],
      source: "linkedin-csv-export",
      experiencesCount: positions.length,
      educationCount: education.length,
      skillsCount: skills.length,
      experiences: positions,
      education,
      skills,
    },
    null,
    2
  )
);

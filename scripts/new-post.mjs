#!/usr/bin/env node

import fs from "fs";
import path from "path";

const VALID_CATEGORIES = ["AI", "Software", "Data Science"];

function printHelp() {
  console.log(`Usage: npm run new-post -- "Article Title" [options]

Options:
  --category <AI|Software|"Data Science">  Post category (default: "Software")
  --tags <"Tag1,Tag2">                     Comma-separated tags (default: category)
  --draft                                  Mark post as draft: true
  --help, -h                               Show this help message
`);
}

function slugify(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  printHelp();
  process.exit(0);
}

let title = "";
let category = "Software";
let tags = [];
let isDraft = false;

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--category" && args[i + 1]) {
    category = args[++i];
  } else if (arg === "--tags" && args[i + 1]) {
    tags = args[++i]
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  } else if (arg === "--draft") {
    isDraft = true;
  } else if (!arg.startsWith("--") && !title) {
    title = arg;
  }
}

if (!title) {
  console.error("Error: Please provide an article title.");
  printHelp();
  process.exit(1);
}

if (!VALID_CATEGORIES.includes(category)) {
  console.error(
    `Error: Invalid category "${category}". Must be one of: ${VALID_CATEGORIES.join(", ")}.`
  );
  process.exit(1);
}

if (tags.length === 0) {
  tags = [category];
}

const slug = slugify(title);
if (!slug) {
  console.error("Error: Could not derive a valid slug from title.");
  process.exit(1);
}

const postsDir = path.join(process.cwd(), "content", "posts");
fs.mkdirSync(postsDir, { recursive: true });

const mdPath = path.join(postsDir, `${slug}.md`);
const mdxPath = path.join(postsDir, `${slug}.mdx`);
if (fs.existsSync(mdPath) || fs.existsSync(mdxPath)) {
  console.error(`Error: Post "${slug}" already exists in content/posts/.`);
  process.exit(1);
}

const today = new Date().toISOString().split("T")[0];
const tagsYaml = tags.map((t) => `"${t.replace(/"/g, '\\"')}"`).join(", ");
const safeTitle = title.replace(/"/g, '\\"');

const template = `---
title: "${safeTitle}"
description: "Concise 1-2 sentence summary for SEO and article cards."
date: "${today}"${isDraft ? "\ndraft: true" : ""}
category: "${category}"
tags: [${tagsYaml}]
author: "Abderrahman ES-SEBYITY"
---

Introduction paragraph setting up the engineering problem and constraints.

---

## Architecture & Implementation

Explain the core design here.

\`\`\`ts title="example.ts" {2-3}
export function example(input: string): string {
  // Highlighted lines use {2-3} or // [!code highlight]
  return input.trim();
}
\`\`\`

> [!TIP]
> Use GitHub-style callouts (\`NOTE\`, \`TIP\`, \`IMPORTANT\`, \`WARNING\`, \`CAUTION\`) for key takeaways.

---

## Results & Takeaways

Summarize benchmarks, trade-offs, and next steps.
`;

fs.writeFileSync(mdPath, template, "utf8");
console.log(`Created: ${path.relative(process.cwd(), mdPath)}`);
console.log(`Preview URL: /blog/${slug}`);

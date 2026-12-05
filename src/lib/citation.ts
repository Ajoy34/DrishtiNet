import type { Publication } from "@/content/publications";

const AUTHOR_PLACEHOLDER = "[AUTHOR LIST]";

/** "Rahman, Ayesha" → APA "Rahman, A." ; "Ayesha Rahman" → "Rahman, A." */
function apaName(name: string): string {
  const [last, first] = name.includes(",")
    ? name.split(",").map((s) => s.trim())
    : [name.trim().split(/\s+/).pop() ?? name, name.trim().split(/\s+/).slice(0, -1).join(" ")];
  const initials = (first ?? "")
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((p) => `${p[0].toUpperCase()}.`)
    .join(" ");
  return initials ? `${last}, ${initials}` : last;
}

function apaAuthors(authors: string[]): string {
  if (authors.length === 0) return AUTHOR_PLACEHOLDER;
  const names = authors.map(apaName);
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(", ")}, & ${names[names.length - 1]}`;
}

/** APA 7 conference paper. */
export function toApa(p: Publication): string {
  return `${apaAuthors(p.authors)} (${p.year}). ${p.title}. In ${p.venue}. ${p.publisher}. https://doi.org/${p.doi}`;
}

/** BibTeX @inproceedings with a key like "bdeyedoc2026". */
export function toBibtex(p: Publication): string {
  const key = `${p.id.replace(/[^a-z0-9]/gi, "").toLowerCase()}${p.year}`;
  const author = p.authors.length ? p.authors.join(" and ") : AUTHOR_PLACEHOLDER;
  return [
    `@inproceedings{${key},`,
    `  author    = {${author}},`,
    `  title     = {${p.title}},`,
    `  booktitle = {${p.venue}},`,
    `  address   = {${p.location}},`,
    `  year      = {${p.year}},`,
    `  publisher = {${p.publisher}},`,
    `  doi       = {${p.doi}}`,
    `}`,
  ].join("\n");
}

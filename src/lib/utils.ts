export { cn } from "cn";

/** Fill {name} slots in a translated string: fill("Hi {name}", { name: "Rina" }). */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

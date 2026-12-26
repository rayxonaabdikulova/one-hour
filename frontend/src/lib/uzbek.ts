import { Lang } from "@/lib/types";

const APOSTROPHES = "[''`ʻʼʹʽ‘’]";

/** Updated Uzbek Latin: G‘→Ğ, O‘→Ö, Sh→Ş, Ch→Ç. Leaves `ng` unchanged. */
export function toUpdatedUzbek(input: string): string {
  if (!input) return input;
  return input
    .replace(new RegExp(`G${APOSTROPHES}`, "g"), "Ğ")
    .replace(new RegExp(`g${APOSTROPHES}`, "g"), "ğ")
    .replace(new RegExp(`O${APOSTROPHES}`, "g"), "Ö")
    .replace(new RegExp(`o${APOSTROPHES}`, "g"), "ö")
    .replace(/SH/g, "Ş")
    .replace(/Sh/g, "Ş")
    .replace(/sh/g, "ş")
    .replace(/CH/g, "Ç")
    .replace(/Ch/g, "Ç")
    .replace(/ch/g, "ç");
}

export function displayUz(text: string | null | undefined, lang: Lang): string {
  if (!text) return "";
  return lang === "uz" ? toUpdatedUzbek(text) : text;
}

export function mapUzTree<T>(value: T): T {
  if (typeof value === "string") return toUpdatedUzbek(value) as T;
  if (Array.isArray(value)) return value.map((item) => mapUzTree(item)) as T;
  if (value && typeof value === "object") {
    const next: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      next[key] = mapUzTree(nested);
    }
    return next as T;
  }
  return value;
}

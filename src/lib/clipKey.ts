/** Normalizes text so small whitespace changes don't orphan a recording. */
export function normalizeLine(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

/**
 * 32-bit FNV-1a of the normalized text, as 8 hex characters. The narration
 * script (scripts/narration/make.py) computes the same key for file names.
 */
export function clipKey(text: string): string {
  const s = normalizeLine(text);
  let h = 0x811c9dc5;
  const bytes = new TextEncoder().encode(s);
  for (const b of bytes) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** Splits a line into sentences, the same way the recordings are split. */
export function sentences(text: string): string[] {
  return normalizeLine(text).split(/(?<=[.!?])\s+/).filter(Boolean);
}

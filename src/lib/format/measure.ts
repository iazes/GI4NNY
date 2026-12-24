// Lengths are integer millimetres. Output: "1.200 × 1.450 mm".

export function group(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatMm(mm: number): string {
  return `${group(mm)} mm`;
}

export function formatSize(widthMm: number, heightMm: number): string {
  return `${group(widthMm)} × ${group(heightMm)} mm`;
}

/**
 * Reads a length the way people say it: "120 cm", "1,2 m", "1200", "1200 mm".
 * A bare number is millimetres. Returns null when the text is not a length.
 */
export function parseLengthMm(input: string): number | null {
  const m = input
    .trim()
    .toLowerCase()
    .match(/^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?\s*(mm|cm|m|metri|metro|centimetri|millimetri)?$/);
  if (!m) return null;
  const intPart = (m[1] ?? '0').replace(/\./g, '');
  const dec = m[2] ?? '';
  const value = Number(dec ? `${intPart}.${dec}` : intPart);
  const unit = m[3] ?? 'mm';
  const factor = unit.startsWith('m') && (unit === 'm' || unit.startsWith('metr')) ? 1000 : unit.startsWith('c') ? 10 : 1;
  return Math.round(value * factor);
}

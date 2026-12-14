// Money is always integer cents. Output: "€ 1.234,50". Never goes through floats.

function group(intPart: string): string {
  return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatCents(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const euros = Math.floor(abs / 100);
  const rest = String(abs % 100).padStart(2, '0');
  return `${negative ? '−' : ''}€ ${group(String(euros))},${rest}`;
}

/** Parses "1.234,50", "1234,5", "€ 80", "80" into cents. Returns null when it is not a money amount. */
export function parseCents(input: string): number | null {
  const cleaned = input.replace(/[€\s]/g, '');
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(cleaned)) return null;
  const [intRaw = '0', decRaw = ''] = cleaned.split(',');
  const euros = Number(intRaw.replace(/\./g, ''));
  const dec = Number(decRaw.padEnd(2, '0'));
  return euros * 100 + dec;
}

/** Percentage of an amount in cents, basis points (2200 = 22%), rounded half up. */
export function percentOf(cents: number, bp: number): number {
  return Math.floor((cents * bp + 5000) / 10000);
}

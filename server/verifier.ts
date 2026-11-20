export function entierPositif(valeur: unknown): number | null {
  if (typeof valeur === 'string' && !/^[1-9]\d*$/.test(valeur)) return null;
  if (typeof valeur !== 'number' && typeof valeur !== 'string') return null;
  const n = Number(valeur);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

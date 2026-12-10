/** "1284,5" -> "1.284,5" enquanto digita (sem arredondar nem perder a vírgula final). */
export function formatTyped(txt: string): string {
  const [int, dec] = txt.split(',');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return dec !== undefined ? `${grouped},${dec}` : grouped;
}
export const parseTyped = (txt: string) => Number(txt.replace(',', '.'));

/** Aplica uma tecla ao texto digitado: no máximo 6 dígitos, uma vírgula, sem zeros à esquerda. */
export function typeKey(txt: string, k: string): string {
  if (k === '<') return txt.slice(0, -1);
  if (k === ',') return txt.includes(',') || txt === '' ? txt : txt + ',';
  if (txt.replace(',', '').length >= 6) return txt;
  return txt === '0' ? k : txt + k;
}


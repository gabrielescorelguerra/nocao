/** "1284,5" -> "1.284,5" enquanto digita (sem arredondar nem perder a vírgula final). */
export function formatTyped(txt: string): string {
  const [int, dec] = txt.split(',');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return dec !== undefined ? `${grouped},${dec}` : grouped;
}
export const parseTyped = (txt: string) => Number(txt.replace(',', '.'));

const MAX_DIGITOS = 9;

/** Aplica uma tecla ao texto digitado: no máximo 9 dígitos (áreas chegam a 100 milhões), uma vírgula com até 2 casas, "000" de uma vez, sem zeros à esquerda. */
export function typeKey(txt: string, k: string): string {
  if (k === '<') return txt.slice(0, -1);
  if (k === ',') return txt.includes(',') || txt === '' ? txt : txt + ',';
  if (txt.includes(',') && txt.split(',')[1].length >= 2) return txt;
  if (k === '000' && (txt === '' || txt === '0' || txt.includes(','))) return txt;
  if (txt.replace(',', '').length + k.length > MAX_DIGITOS) return txt;
  return txt === '0' ? k : txt + k;
}


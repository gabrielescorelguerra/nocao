import { formatNumber } from '@/units/format';
import type { ContagemRound } from './rounds';

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function contextNote(round: ContagemRound): string {
  const n = round.answer;
  const notes = ['Conte um bloco pequeno, ache quantos blocos cabem na cena e multiplique.'];
  if (n >= 100) notes.push(`${formatNumber(n, 0)} é cerca de ${formatNumber(n / 10, 0)} grupos de 10.`);
  if (n >= 200) notes.push('Em multidão, o erro costuma ser para menos: a cena parece menos cheia do que é.');
  return notes[hash(round.id) % notes.length];
}

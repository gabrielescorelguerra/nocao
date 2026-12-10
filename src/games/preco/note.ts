import { formatBRL, formatNumber } from '@/units/format';
import { anchor, items, REFERENCIA } from './data';
import type { PrecoRound } from './rounds';

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const minimo = items.find((i) => i.id === 'minimo')!;

export function contextNote(round: PrecoRound): string {
  const { item } = round;
  const notes: string[] = [];
  const emPassagens = item.brl / anchor.brl;
  if (item.id !== anchor.id && emPassagens >= 2) notes.push(`≈ ${formatNumber(emPassagens, emPassagens < 10 ? 1 : 0)} passagens de ônibus (${formatBRL(anchor.brl)}).`);
  const emSalarios = item.brl / minimo.brl;
  if (item.id !== minimo.id && emSalarios >= 0.05) notes.push(`≈ ${formatNumber(emSalarios * 100, emSalarios >= 0.5 ? 0 : 1)}% do salário mínimo (${formatBRL(minimo.brl)}).`);
  notes.push(REFERENCIA + ' O que você paga varia por cidade e loja.');
  return notes[hash(round.id) % notes.length];
}

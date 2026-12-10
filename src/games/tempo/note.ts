import { formatDuration, formatNumber } from '@/units/format';
import { anchor } from './data';
import type { TempoRound } from './rounds';

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function contextNote(round: TempoRound): string {
  const { item } = round;
  const notes: string[] = [];
  if (item.min >= 60) notes.push(`${formatNumber(item.min, 0)} min = ${formatDuration(item.min)}.`);
  const ratio = item.min / anchor.min;
  if (item.id !== anchor.id && ratio >= 0.2 && ratio <= 30) notes.push(`≈ ${formatNumber(ratio, ratio < 10 ? 1 : 0)}× uma aula de 50 min.`);
  if (item.min >= 1440) notes.push(`${formatNumber(item.min / 1440, item.min >= 14_400 ? 0 : 1)} dias.`);
  if (!notes.length) notes.push(`${formatNumber(item.min, 0)} min.`);
  return notes[hash(round.id) % notes.length];
}

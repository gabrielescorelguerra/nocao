import { formatNumber, formatQuantity } from '@/units/format';
import { anchor, campo } from './data';
import type { EspacoRound } from './rounds';

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Uma linha de contexto, gerada dos dados; qual comparação aparece varia por rodada, de forma estável. */
export function contextNote(round: EspacoRound): string {
  const { item } = round;
  const notes: string[] = [];
  const emCampos = item.m2 / campo.m2;
  if (item.id !== campo.id && emCampos >= 1.5) notes.push(`≈ ${formatNumber(emCampos, emCampos < 10 ? 1 : 0)} campos de futebol.`);
  const emQuadras = item.m2 / anchor.m2;
  if (item.id !== anchor.id && emQuadras >= 0.2 && emQuadras <= 40) notes.push(`≈ ${formatNumber(emQuadras, emQuadras < 10 ? 1 : 0)}× uma quadra de basquete (${formatQuantity(anchor.m2, 'm²', 0)}).`);
  if (item.m2 >= 10_000) notes.push(`${formatNumber(item.m2 / 10_000, item.m2 >= 1_000_000 ? 0 : 1)} hectares${item.m2 >= 1_000_000 ? `, ou ${formatNumber(item.m2 / 1_000_000, 1)} km²` : ''}.`);
  if (item.dims) notes.push(`${formatNumber(item.dims.w, 2)} × ${formatNumber(item.dims.h, 2)} m.`);
  if (!notes.length) notes.push(`${formatQuantity(item.m2, 'm²', 0)}.`);
  return notes[hash(round.id) % notes.length];
}

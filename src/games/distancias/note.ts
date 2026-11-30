import { formatNumber, formatQuantity } from '@/units/format';
import { anchor } from './data';
import type { DistRound } from './rounds';

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Uma linha de contexto gerada dos dados. Qual das comparações aparece varia por rodada, de forma estável. */
export function contextNote(round: DistRound): string {
  const { pair } = round;
  const notes: string[] = [];

  const ratio = pair.distanceKm / anchor.km;
  if (ratio >= 1.5 && ratio <= 15) notes.push(`≈ ${formatNumber(ratio, 1)}× ${anchor.label}`);

  const winding = pair.distanceKm / pair.straightKm;
  notes.push(`Em linha reta: ${formatQuantity(pair.straightKm, 'km', 0)}. A estrada é ${formatNumber(winding, 1)}× mais longa.`);

  const hours = Math.max(1, Math.round(pair.durationMin / 60));
  notes.push(`De carro, cerca de ${hours} h.`);

  return notes[hash(round.id) % notes.length];
}

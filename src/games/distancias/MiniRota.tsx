import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '@/theme';
import { states, viewBox } from './data';
import type { DistRound } from './rounds';

/** A rota no Brasil, em miniatura: onde fica o trajeto que se acabou de estimar. Sem rótulos, os nomes já estão no título. */
export function MiniRota({ round, size }: { round: DistRound; size: number }) {
  const t = useTheme();
  const [, , w, h] = viewBox;
  const u = Math.max(w, h) / size; // unidades por dp
  return (
    <Svg width={size} height={size} viewBox={`${(w - size * u) / 2} ${(h - size * u) / 2} ${size * u} ${size * u}`} accessible accessibilityLabel="Rota no mapa do Brasil">
      {states.map((s) => <Path key={s.uf} d={s.d} fill={t.tonal} stroke={t.tonal} strokeWidth={u} />)}
      <Path d={round.pair.d} fill="none" stroke={t.accentLine} strokeWidth={u * 2.5} strokeLinejoin="round" strokeLinecap="round" />
      {[round.from, round.to].map((c) => <Circle key={c.id} cx={c.x} cy={c.y} r={u * 3} fill={t.ink} stroke={t.paper} strokeWidth={u} />)}
    </Svg>
  );
}

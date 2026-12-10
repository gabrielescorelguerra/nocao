import { View } from 'react-native';
import { font, space } from '@/theme';
import { Texto } from '@/components/Texto';
import { formatNumber, formatQuantity } from '@/units/format';
import { anchor, grupoNome } from './data';
import type { EspacoRound } from './rounds';

/** Palco: o nome e a dica de cada nível. Nível 1 dá uma referência; 4, as medidas; 5, só o nome. */
export function Stage({ round, level, width }: { round: EspacoRound; level: number; revealed: boolean; width: number }) {
  const { item } = round;
  const mono = { fontFamily: font.mono };
  return (
    <View style={{ flex: 1, width, gap: space.s3, minHeight: 160 }}>
      <View style={{ gap: space.s1 }}>
        <Texto variant="rotulo" muted>{level >= 5 ? 'Área' : `Área · ${grupoNome[item.grupo]}`}</Texto>
        <Texto variant="titulo">{item.nome}</Texto>
      </View>
      {level === 1 ? <Texto variant="corpo" muted style={mono}>{`${anchor.nome}: ${formatQuantity(anchor.m2, 'm²', 0)}`}</Texto> : null}
      {level === 4 && item.dims ? (
        <View style={{ gap: space.s1 }}>
          <Texto variant="corpo" style={mono}>{`Comprimento ${formatNumber(Math.max(item.dims.w, item.dims.h), 2)} m`}</Texto>
          <Texto variant="corpo" style={mono}>{`Largura ${formatNumber(Math.min(item.dims.w, item.dims.h), 2)} m`}</Texto>
        </View>
      ) : null}
    </View>
  );
}

import { View } from 'react-native';
import { font, space } from '@/theme';
import { Texto } from '@/components/Texto';
import { formatBRL } from '@/units/format';
import { anchor, REFERENCIA } from './data';
import type { PrecoRound } from './rounds';

/** Palco: o nome do item e a dica de cada nível (referência no 1, tipo até o 4, só o nome no 5). */
export function Stage({ round, level }: { round: PrecoRound; level: number; revealed: boolean; width: number }) {
  const { item } = round;
  return (
    <View style={{ flex: 1, gap: space.s3, minHeight: 140 }}>
      <View style={{ gap: space.s1 }}>
        <Texto variant="rotulo" muted>{level >= 5 ? 'Preço' : `Preço · ${item.tipo}`}</Texto>
        <Texto variant="titulo">{item.nome}</Texto>
      </View>
      {level === 1 ? <Texto variant="corpo" muted style={{ fontFamily: font.mono }}>{`Referência: o ônibus urbano em São Paulo custa ${formatBRL(anchor.brl)}`}</Texto> : null}
      <Texto variant="corpo" muted style={{ marginTop: 'auto' }}>{REFERENCIA}</Texto>
    </View>
  );
}

import { View } from 'react-native';
import { font, space } from '@/theme';
import { Texto } from '@/components/Texto';
import { formatUnit } from '@/units/format';
import { anchor, grupoNome } from './data';
import type { TempoRound } from './rounds';

/** Palco: o nome da coisa e a dica de cada nível (referência no 1, categoria até o 4, só o nome no 5). */
export function Stage({ round, level }: { round: TempoRound; level: number; revealed: boolean; width: number }) {
  const { item } = round;
  return (
    <View style={{ flex: 1, gap: space.s3, minHeight: 140 }}>
      <View style={{ gap: space.s1 }}>
        <Texto variant="rotulo" muted>{level >= 5 ? 'Duração' : `Duração · ${grupoNome[item.grupo]}`}</Texto>
        <Texto variant="titulo">{item.nome}</Texto>
      </View>
      {level === 1 ? <Texto variant="corpo" muted style={{ fontFamily: font.mono }}>{`Referência: uma aula dura ${formatUnit(anchor.min, 'min')}`}</Texto> : null}
      {level >= 4 ? <Texto variant="corpo" muted>Responda em minutos.</Texto> : null}
    </View>
  );
}

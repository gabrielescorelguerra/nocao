import { Texto } from '@/components/Texto';
import { Dado, Enunciado } from '@/components/Enunciado';
import { formatUnit } from '@/units/format';
import { anchor, grupoNome } from './data';
import type { TempoRound } from './rounds';

/** Palco: o nome em corpo grande; referência no nível 1, categoria até o 4, só o nome no 5. */
export function Stage({ round, level }: { round: TempoRound; level: number; revealed: boolean; width: number }) {
  const { item } = round;
  const dados = level === 1 ? <Dado rotulo="Uma aula" valor={formatUnit(anchor.min, 'min')} />
    : level >= 4 ? <Texto variant="corpo" muted>Responda em minutos.</Texto> : undefined;
  return <Enunciado rotulo={level >= 5 ? 'Quanto dura?' : `Quanto dura? · ${grupoNome[item.grupo]}`} titulo={item.nome} dados={dados} />;
}

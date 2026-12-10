import { size } from '@/theme';
import { Texto } from '@/components/Texto';
import { Dado, Enunciado } from '@/components/Enunciado';
import { formatBRL } from '@/units/format';
import { anchor, REFERENCIA } from './data';
import type { PrecoRound } from './rounds';

/** Palco: o nome em corpo grande; referência no nível 1, tipo até o 4, só o nome no 5. A data do preço sempre visível. */
export function Stage({ round, level }: { round: PrecoRound; level: number; revealed: boolean; width: number }) {
  const { item } = round;
  return (
    <Enunciado rotulo={level >= 5 ? 'Quanto custa?' : `Quanto custa? · ${item.tipo}`} titulo={item.nome} dados={
      <>
        {level === 1 ? <Dado rotulo="Ônibus urbano em São Paulo" valor={formatBRL(anchor.brl)} /> : null}
        <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>{REFERENCIA}</Texto>
      </>
    } />
  );
}

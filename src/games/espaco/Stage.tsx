import { Texto } from '@/components/Texto';
import { Dado, Enunciado } from '@/components/Enunciado';
import { formatNumber, formatQuantity } from '@/units/format';
import { anchor, grupoNome } from './data';
import type { EspacoRound } from './rounds';

/** Palco: o nome em corpo grande; nível 1 dá uma referência, nível 4 as medidas, nível 5 só o nome. */
export function Stage({ round, level }: { round: EspacoRound; level: number; revealed: boolean; width: number }) {
  const { item } = round;
  const dims = item.dims;
  const dados = level === 1 ? <Dado rotulo={anchor.nome} valor={formatQuantity(anchor.m2, 'm²', 0)} />
    : level === 4 && dims ? (
      <>
        <Dado rotulo="Comprimento" valor={`${formatNumber(Math.max(dims.w, dims.h), 2)} m`} />
        <Dado rotulo="Largura" valor={`${formatNumber(Math.min(dims.w, dims.h), 2)} m`} />
      </>
    ) : level >= 4 ? <Texto variant="corpo" muted>Responda em m².</Texto> : undefined;
  return <Enunciado rotulo={level >= 5 ? 'Qual é a área?' : `Qual é a área? · ${grupoNome[item.grupo]}`} titulo={item.nome} dados={dados} />;
}

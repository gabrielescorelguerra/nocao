import { formatNumber, formatPercent } from '@/units/format';
import { isMosca, relativeError } from './scoring';

/**
 * O desvio de um palpite, em palavras: "12% abaixo do real". A partir do dobro (ou da metade), em vezes:
 * "99.100%" não diz nada; "1.000× o real" diz.
 */
export function desvio(guess: number, real: number): string {
  const r = guess / real;
  if (r === 1) return 'exato';
  if (r >= 2) return `${formatNumber(r, r < 10 ? 1 : 0)}× o real`;
  if (r <= 0.5) return `${formatNumber(1 / r, 1 / r < 10 ? 1 : 0)}× abaixo do real`;
  if (isMosca(guess, real)) return `a ${formatNumber(Math.max(0.1, relativeError(guess, real) * 100), 1)}% do real`;
  return `${formatPercent(relativeError(guess, real))} ${r < 1 ? 'abaixo' : 'acima'} do real`;
}

/** Erro médio como noção: "±17%", até ±100% (o teto de cada rodada). */
export const nocao = (erro: number) => `±${formatPercent(Math.min(1, erro))}`;

/** Tendência a partir da média de ln(palpite/real): "Você subestima, em média 22% abaixo." Abaixo de 5%, equilíbrio. */
export function tendenciaTexto(vies: number): { lado: -1 | 0 | 1; titulo: string; detalhe: string } {
  const f = Math.exp(vies);
  if (Math.abs(vies) < 0.05) return { lado: 0, titulo: 'Sem tendência.', detalhe: 'Seus erros para cima e para baixo se equilibram.' };
  const quanto = f >= 2 ? `${formatNumber(f, 1)}× o real` : f <= 0.5 ? `${formatNumber(1 / f, 1)}× abaixo` : `${formatPercent(Math.abs(1 - f))} ${f < 1 ? 'abaixo' : 'acima'}`;
  return { lado: f < 1 ? -1 : 1, titulo: f < 1 ? 'Você subestima.' : 'Você superestima.', detalhe: `Em média, ${quanto}.` };
}

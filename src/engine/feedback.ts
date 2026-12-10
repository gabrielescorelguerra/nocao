import { formatNumber, formatPercent, formatQuantity, type Unit } from '@/units/format';
import { isMosca, relativeError } from './scoring';

/** "Na mosca: 4% de diferença." ou "Errou por 212 km (17%)." (tom de instrutor técnico) */
export function feedbackLine(guess: number, real: number, unit: Unit, decimals = 0): string {
  const rel = formatPercent(relativeError(guess, real));
  if (isMosca(guess, real)) return `Na mosca: ${rel} de diferença.`;
  return `Errou por ${formatQuantity(Math.abs(guess - real), unit, decimals)} (${relText(guess, real)}).`;
}

/**
 * Erro relativo legível: até o dobro, em porcentagem (17%); acima disso, em vezes (3,2× o real; 4× abaixo do real).
 * "99.100%" não diz nada; "1.000× o real" diz.
 */
export function relText(guess: number, real: number): string {
  const r = guess / real;
  if (r >= 2) return `${formatNumber(r, r < 10 ? 1 : 0)}× o real`;
  if (r <= 0.5) return `${formatNumber(1 / r, 1 / r < 10 ? 1 : 0)}× abaixo do real`;
  return formatPercent(relativeError(guess, real));
}

/** Cota da régua de erro: "−212 km (17%)" (negativo = subestimou). */
export function errorCota(guess: number, real: number, unit: Unit, decimals = 0): string {
  const diff = guess - real;
  const sign = diff < 0 ? '−' : '+';
  const qty = unit === 'R$' ? formatQuantity(Math.abs(diff), unit, decimals) : `${formatNumber(Math.abs(diff), decimals)} ${unit}`;
  return `${sign}${qty} (${formatPercent(relativeError(guess, real))})`;
}

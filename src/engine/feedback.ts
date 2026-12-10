import { formatNumber, formatPercent, formatQuantity, type Unit } from '@/units/format';
import { isMosca, relativeError } from './scoring';

/** "Na mosca: 4% de diferença." ou "Errou por 212 km (17%)." (tom de instrutor técnico) */
export function feedbackLine(guess: number, real: number, unit: Unit, decimals = 0): string {
  const rel = formatPercent(relativeError(guess, real));
  if (isMosca(guess, real)) return `Na mosca: ${rel} de diferença.`;
  return `Errou por ${formatQuantity(Math.abs(guess - real), unit, decimals)} (${rel}).`;
}

/** Cota da régua de erro: "−212 km (17%)" (negativo = subestimou). */
export function errorCota(guess: number, real: number, unit: Unit, decimals = 0): string {
  const diff = guess - real;
  const sign = diff < 0 ? '−' : '+';
  const qty = unit === 'R$' ? formatQuantity(Math.abs(diff), unit, decimals) : `${formatNumber(Math.abs(diff), decimals)} ${unit}`;
  return `${sign}${qty} (${formatPercent(relativeError(guess, real))})`;
}

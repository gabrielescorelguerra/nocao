import { motion } from '@/theme/tokens';

/** Quando (ms após responder) começa cada etapa da revelação, sempre uma coisa por vez:
 *  1 o palpite cai no mapa, 2 o cume mostra o valor real, 3 anel e pontos, 4 contexto e botão. */
export type RevealPlan = { starts: [number, number, number, number]; total: number };

const QUEDA_MS = 520;
const PAUSA_MS = 300;
const FADE_MS = 250;
export function revealPlan(reduced: boolean): RevealPlan {
  if (reduced) return { starts: [0, 0, 0, 0], total: motion.reducedFadeMs };
  const starts: RevealPlan['starts'] = [0, QUEDA_MS, QUEDA_MS + PAUSA_MS, QUEDA_MS + 2 * PAUSA_MS];
  return { starts, total: starts[3] + FADE_MS };
}

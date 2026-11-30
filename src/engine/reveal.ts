import { motion } from '@/theme/tokens';

/** Quando (ms após responder) começa cada etapa da revelação, sempre uma coisa por vez:
 *  1 mapa/instrumento mostra o valor real, 2 contador rola, 3 régua de erro, 4 nota de contexto. */
export type RevealPlan = { starts: [number, number, number, number]; total: number };

const FADE_MS = 250;
const MAP_MS = 600;
/** Pausa entre o contador e a régua de erro: o contador leva ~700 ms para rolar. */
export function revealPlan({ animatesStage, reduced }: { animatesStage: boolean; reduced: boolean }): RevealPlan {
  if (reduced) return { starts: [0, 0, 0, 0], total: motion.reducedFadeMs };
  const t1 = 0;
  const t2 = animatesStage ? MAP_MS : 0;
  const t3 = t2 + motion.counterMs;
  const t4 = t3 + FADE_MS;
  return { starts: [t1, t2, t3, t4], total: t4 + FADE_MS };
}

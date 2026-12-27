/**
 * A curva de nível do app: um círculo irregular, quase redondo, na grade de raio 100.
 * Um só desenho em todas as telas e no ícone; muda a escala.
 */
const PONTOS = [
  [0, -100], [60, -98], [104, -50], [98, 6], [92, 62], [46, 102], [-8, 98], [-62, 94], [-102, 52], [-96, -4], [-90, -60], [-58, -102], [0, -100],
] as const;

/**
 * Encosta: quanto o centro de uma curva de raio `r` se afasta do cume, para baixo e à esquerda.
 * Curvas juntas de um lado e abertas do outro leem como relevo; concêntricas, como alvo. Só na textura e no ícone: no mapa de erro o cume é o centro.
 */
export const encosta = (r: number, menor: number) => ({ dx: -(r - menor) * 0.2, dy: (r - menor) * 0.16 });

/** Caminho SVG da curva com raios `rx`/`ry` em torno de (cx, cy). Escala os pontos, não o traço. */
export function blob(rx: number, ry: number, cx = 0, cy = 0): string {
  const p = PONTOS.map(([x, y]) => `${(cx + (x * rx) / 100).toFixed(1)} ${(cy + (y * ry) / 100).toFixed(1)}`);
  return `M${p[0]}C${p.slice(1, 4).join(' ')} ${p.slice(4, 7).join(' ')} ${p.slice(7, 10).join(' ')} ${p.slice(10, 13).join(' ')}Z`;
}

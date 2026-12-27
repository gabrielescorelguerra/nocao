import { svgFont } from '@/theme/tokens';
import { label, type City } from './data';

type Side = 'start' | 'end';
type Opt = { side: Side; y: number };
type Box = { x0: number; x1: number; y0: number; y1: number };
type View = { x: number; y: number; w: number; h: number };

const GLYPH_EM = 0.66; // largura de uma maiúscula em Plus Jakarta Sans 600, em "em": cobre 90% dos nomes de cidade (média 0,61)

/**
 * Escolhe de que lado (e a que altura) vai o rótulo de cada cidade, testando as combinações:
 * penaliza sair da área visível e sobrepor o outro rótulo ou o outro ponto. Em caso de empate vence
 * a preferência: cidade mais a oeste à esquerda, a outra à direita, ambas na altura do ponto.
 */
export function pickLabelPlacement(a: City, b: City, u: (dp: number) => number, view: View): Map<number, Opt> {
  const west = a.x <= b.x ? a : b;
  const options = (c: City): Opt[] => {
    const order: Side[] = c === west ? ['end', 'start'] : ['start', 'end'];
    return order.flatMap((side) => [u(4), -u(8), u(17)].map((y) => ({ side, y })));
  };
  const box = (c: City, o: Opt): Box => {
    const w = label(c).length * u(svgFont) * GLYPH_EM;
    const x0 = o.side === 'start' ? c.x + u(8) : c.x - u(8) - w;
    return { x0, x1: x0 + w, y0: c.y + o.y - u(svgFont), y1: c.y + o.y + u(3) };
  };
  const overflow = (bx: Box) =>
    Math.max(0, view.x - bx.x0) + Math.max(0, bx.x1 - (view.x + view.w)) + Math.max(0, view.y - bx.y0) + Math.max(0, bx.y1 - (view.y + view.h));
  const hit = (p: Box, q: Box) => p.x0 < q.x1 && q.x0 < p.x1 && p.y0 < q.y1 && q.y0 < p.y1;
  const dot = (c: City): Box => ({ x0: c.x - u(5), x1: c.x + u(5), y0: c.y - u(5), y1: c.y + u(5) });

  let best: { cost: number; oa: Opt; ob: Opt } | undefined;
  const oa = options(a), ob = options(b);
  oa.forEach((x, i) => ob.forEach((y, j) => {
    const [bx, by] = [box(a, x), box(b, y)];
    const cost = (overflow(bx) + overflow(by)) * 10 + (hit(bx, by) ? 5000 : 0) + (hit(bx, dot(b)) ? 3000 : 0) + (hit(by, dot(a)) ? 3000 : 0) + i + j;
    if (!best || cost < best.cost) best = { cost, oa: x, ob: y };
  }));
  return new Map([[a.id, best!.oa], [b.id, best!.ob]]);
}

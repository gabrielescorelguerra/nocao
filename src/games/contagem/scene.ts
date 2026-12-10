import { shuffle, seeded } from '@/engine/rng';

export type SceneKind = 'fileiras' | 'nuvem' | 'multidao';
export type Mark = { x: number; y: number };
export type Scene = { marks: Mark[]; size: number };

/** Posições de `n` marcas dentro de w×h. Determinístico para a mesma semente: a cena não muda entre renderizações. */
export function layoutScene(kind: SceneKind, n: number, seed: number, w: number, h: number): Scene {
  if (kind === 'fileiras') {
    // Fileiras de 10, a última incompleta: a estrutura ajuda a contar em grupos.
    const rows = Math.ceil(n / 10);
    const cell = Math.min(w / 10, h / rows);
    const ox = (w - cell * 10) / 2, oy = (h - cell * rows) / 2;
    return { size: cell * 0.62, marks: Array.from({ length: n }, (_, i) => ({ x: ox + (i % 10 + 0.5) * cell, y: oy + (Math.floor(i / 10) + 0.5) * cell })) };
  }
  const rand = seeded(seed);
  const pad = 8; // margem para as figuras maiores não saírem da caixa
  const W = w - 2 * pad, H = h - 2 * pad;
  // Grade com folga de 50% das células, sorteando quais ficam ocupadas e deslocando cada marca um pouco.
  const cols = Math.max(1, Math.ceil(Math.sqrt(n * 1.5 * (W / H))));
  const rows = Math.ceil((n * 1.5) / cols);
  const cw = W / cols, ch = H / rows;
  const cells = shuffle(Array.from({ length: cols * rows }, (_, i) => i), rand).slice(0, n);
  const jitter = 0.28;
  const marks = cells.map((c) => ({
    x: pad + (c % cols + 0.5 + (rand() - 0.5) * 2 * jitter) * cw,
    y: pad + (Math.floor(c / cols) + 0.5 + (rand() - 0.5) * 2 * jitter) * ch,
  }));
  return { marks, size: Math.min(cw, ch) * (kind === 'multidao' ? 0.95 : 0.6) };
}

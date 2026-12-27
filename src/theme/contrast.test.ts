import { accents, base, curvas } from './colors';

function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function ratio(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

describe('contraste AA', () => {
  for (const s of ['light', 'dark'] as const) {
    const t = base[s];
    test(`${s}: ink e inkMuted sobre paper e paperRaised`, () => {
      expect(ratio(t.ink, t.paper)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(t.inkMuted, t.paper)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(t.inkMuted, t.paperRaised)).toBeGreaterThanOrEqual(4.5);
    });
    test(`${s}: cume, ação e rótulos dos anéis legíveis`, () => {
      expect(ratio(t.summit, t.paper)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(t.onAction, t.action)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(t.positive, t.paper)).toBeGreaterThanOrEqual(4.5);
      for (const c of curvas[s].rotulos) expect(ratio(c, t.paper)).toBeGreaterThanOrEqual(4.5);
    });
    test(`${s}: mark distinguível (no claro, contorno ink; no escuro, sobre paper)`, () => {
      expect(ratio(t.mark, s === 'light' ? t.ink : t.paper)).toBeGreaterThanOrEqual(3);
    });
  }
  for (const [id, a] of Object.entries(accents)) {
    test(`${id}: branco sobre acento e acento sobre paper`, () => {
      expect(ratio('#FFFFFF', a.light)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(a.light, base.light.paper)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(a.dark, base.dark.paper)).toBeGreaterThanOrEqual(4.5);
    });
  }
});

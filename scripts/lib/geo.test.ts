import { haversineKm, simplifyTo, rng, type LonLat } from './geo';
import { project, VIEW } from './projection';

test('haversine São Paulo → Curitiba ≈ 340 km em linha reta', () => {
  const d = haversineKm([-46.6333, -23.5505], [-49.2733, -25.4284]);
  expect(d).toBeGreaterThan(330);
  expect(d).toBeLessThan(350);
});

test('simplifyTo respeita o máximo e preserva extremidades', () => {
  const pts: LonLat[] = Array.from({ length: 5000 }, (_, i) => [i / 100, Math.sin(i / 50)]);
  const s = simplifyTo(pts, 40, 80);
  expect(s.length).toBeLessThanOrEqual(80);
  expect(s.length).toBeGreaterThanOrEqual(40);
  expect(s[0]).toEqual(pts[0]);
  expect(s.at(-1)).toEqual(pts.at(-1));
});

test('projeção: Brasil cabe no viewBox', () => {
  for (const p of [[-73.9, 5.2], [-34.8, -7.1], [-53.4, -33.7], [-28.9, -23]] as LonLat[]) {
    const [x, y] = project(p);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(VIEW.width);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(VIEW.height);
  }
});

test('rng é determinístico', () => {
  const a = rng(1), b = rng(1);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
});

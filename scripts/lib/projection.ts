import type { LonLat } from './geo';

// Projeção fixa do mapa: equiretangular com paralelo-padrão em -14° (centro do Brasil).
// Mesmo mapa para estados, cidades e rotas, em um viewBox de largura 1000.
const LON_MIN = -74, LON_MAX = -28, LAT_MAX = 6, LAT_MIN = -34, PHI0 = (-14 * Math.PI) / 180;
const SCALE = 1000 / ((LON_MAX - LON_MIN) * Math.cos(PHI0));
export const VIEW = { width: 1000, height: Math.round((LAT_MAX - LAT_MIN) * SCALE) };

export function project([lon, lat]: LonLat): [number, number] {
  return [
    Math.round((lon - LON_MIN) * Math.cos(PHI0) * SCALE * 10) / 10,
    Math.round((LAT_MAX - lat) * SCALE * 10) / 10,
  ];
}

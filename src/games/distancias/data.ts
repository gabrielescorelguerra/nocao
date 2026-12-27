import citiesJson from '../../../assets/data/distancias/cities.json';
import pairsJson from '../../../assets/data/distancias/pairs.json';
import statesJson from '../../../assets/data/distancias/states.json';

export type City = { id: number; nome: string; uf: string; tier: 1 | 2 | 3; capital: boolean; lat: number; lon: number; x: number; y: number };
/** Par com rota por estrada. `d` é o path SVG já projetado (viewBox do mapa). */
export type Pair = { id: number; a: number; b: number; tier: 1 | 2 | 3; distanceKm: number; durationMin: number; straightKm: number; d: string };
export type StateShape = { uf: string; d: string };

export const cities = citiesJson as City[];
export const pairs = pairsJson as Pair[];
export const states = statesJson.states as StateShape[];
export const viewBox = statesJson.viewBox as [number, number, number, number];

const cityById = new Map(cities.map((c) => [c.id, c]));
export const cityOf = (id: number): City => {
  const c = cityById.get(id);
  if (!c) throw new Error(`cidade ${id} não existe em cities.json`);
  return c;
};

const findCity = (nome: string) => cities.find((c) => c.nome === nome)!;
/** Distância-âncora do nível 1: um trecho que todo mundo conhece. */
export const anchor = (() => {
  const a = findCity('Curitiba').id, b = findCity('São Paulo').id;
  const pair = pairs.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a))!;
  return { pair, label: 'Curitiba → São Paulo', km: pair.distanceKm };
})();

/** Nome e UF juntos: a linha quebra na seta, não no meio da cidade (salvo nomes longos, que não caberiam). */
export const label = (c: City) => `${c.nome.length <= 16 ? c.nome.replace(/ /g, '\u00a0') : c.nome}\u00a0${c.uf}`;

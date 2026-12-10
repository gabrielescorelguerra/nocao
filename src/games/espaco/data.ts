export type Grupo = 'esporte' | 'terreno' | 'veiculo' | 'lugar';
type Raw = { id: string; nome: string; grupo: Grupo; tier: 1 | 2 | 3 } & ({ w: number; h: number; m2?: undefined } | { m2: number; w?: undefined; h?: undefined });
export type Item = { id: string; nome: string; grupo: Grupo; tier: 1 | 2 | 3; m2: number; dims?: { w: number; h: number } };

// Lista curada: áreas pelas medidas oficiais (regras das federações) ou por valores publicados (Wikipédia/IBGE),
// arredondadas. Quem tem medidas tem a área calculada delas, então o nível 4 sempre fecha a conta.
const raw: Raw[] = [
  // Tier 1: coisas que quase todo mundo já viu
  { id: 'basquete', nome: 'Quadra de basquete', grupo: 'esporte', tier: 1, w: 28, h: 15 },
  { id: 'volei', nome: 'Quadra de vôlei', grupo: 'esporte', tier: 1, w: 18, h: 9 },
  { id: 'futsal', nome: 'Quadra de futsal', grupo: 'esporte', tier: 1, w: 40, h: 20 },
  { id: 'futebol', nome: 'Campo de futebol oficial', grupo: 'esporte', tier: 1, w: 105, h: 68 },
  { id: 'piscina-olimpica', nome: 'Piscina olímpica', grupo: 'esporte', tier: 1, w: 50, h: 25 },
  { id: 'tenis', nome: 'Quadra de tênis (duplas)', grupo: 'esporte', tier: 1, w: 23.77, h: 10.97 },
  { id: 'praia', nome: 'Quadra de vôlei de praia', grupo: 'esporte', tier: 1, w: 16, h: 8 },
  { id: 'padel', nome: 'Quadra de padel', grupo: 'esporte', tier: 1, w: 20, h: 10 },
  { id: 'lote-200', nome: 'Lote urbano de 10 × 20 m', grupo: 'terreno', tier: 1, w: 10, h: 20 },
  { id: 'lote-360', nome: 'Lote urbano de 12 × 30 m', grupo: 'terreno', tier: 1, w: 12, h: 30 },
  { id: 'hectare', nome: 'Um hectare', grupo: 'terreno', tier: 1, w: 100, h: 100 },
  { id: 'onibus', nome: 'Ônibus urbano (visto de cima)', grupo: 'veiculo', tier: 1, w: 12, h: 2.5 },
  { id: 'carreta', nome: 'Carreta (visto de cima)', grupo: 'veiculo', tier: 1, w: 16.5, h: 2.6 },
  { id: 'boxe', nome: 'Ringue de boxe', grupo: 'esporte', tier: 1, w: 6.1, h: 6.1 },
  { id: 'badminton', nome: 'Quadra de badminton', grupo: 'esporte', tier: 1, w: 13.4, h: 6.1 },
  // Tier 2: mais raro, ou fora do esporte do dia a dia
  { id: 'americano', nome: 'Campo de futebol americano', grupo: 'esporte', tier: 2, w: 109.7, h: 48.8 },
  { id: 'hoquei', nome: 'Campo de hóquei sobre grama', grupo: 'esporte', tier: 2, w: 91.4, h: 55 },
  { id: 'tatame', nome: 'Área de competição de judô', grupo: 'esporte', tier: 2, w: 14, h: 14 },
  { id: 'squash', nome: 'Quadra de squash', grupo: 'esporte', tier: 2, w: 9.75, h: 6.4 },
  { id: 'alqueire-sp', nome: 'Alqueire paulista', grupo: 'terreno', tier: 2, w: 110, h: 220 },
  { id: 'alqueire-mg', nome: 'Alqueire mineiro', grupo: 'terreno', tier: 2, w: 220, h: 220 },
  { id: 'sumo', nome: 'Ringue de sumô (dohyō)', grupo: 'esporte', tier: 2, m2: 16 },
  { id: 'acre', nome: 'Um acre', grupo: 'terreno', tier: 2, m2: 4047 },
  { id: 'vermelha', nome: 'Praça Vermelha (Moscou)', grupo: 'lugar', tier: 2, m2: 24_750 },
  { id: 'pentagono', nome: 'Pentágono (base do edifício)', grupo: 'lugar', tier: 2, m2: 116_000 },
  // Tier 3: lugares grandes, onde a intuição falha mais
  { id: 'taj', nome: 'Complexo do Taj Mahal', grupo: 'lugar', tier: 3, m2: 170_000 },
  { id: 'jardim-botanico', nome: 'Jardim Botânico do Rio de Janeiro', grupo: 'lugar', tier: 3, m2: 540_000 },
  { id: 'villa-lobos', nome: 'Parque Villa-Lobos (SP)', grupo: 'lugar', tier: 3, m2: 732_000 },
  { id: 'tiananmen', nome: 'Praça da Paz Celestial (Pequim)', grupo: 'lugar', tier: 3, m2: 440_000 },
  { id: 'flamengo', nome: 'Aterro do Flamengo (RJ)', grupo: 'lugar', tier: 3, m2: 1_200_000 },
  { id: 'barigui', nome: 'Parque Barigui (Curitiba)', grupo: 'lugar', tier: 3, m2: 1_400_000 },
  { id: 'ibirapuera', nome: 'Parque Ibirapuera (SP)', grupo: 'lugar', tier: 3, m2: 1_584_000 },
  { id: 'paqueta', nome: 'Ilha de Paquetá (RJ)', grupo: 'lugar', tier: 3, m2: 1_700_000 },
  { id: 'monaco', nome: 'Mônaco (país inteiro)', grupo: 'lugar', tier: 3, m2: 2_020_000 },
  { id: 'central-park', nome: 'Central Park (Nova York)', grupo: 'lugar', tier: 3, m2: 3_410_000 },
  { id: 'noronha', nome: 'Arquipélago de Fernando de Noronha', grupo: 'lugar', tier: 3, m2: 26_000_000 },
  { id: 'tijuca', nome: 'Parque Nacional da Tijuca (RJ)', grupo: 'lugar', tier: 3, m2: 39_530_000 },
];

export const items: Item[] = raw.map((r) => ({
  id: r.id, nome: r.nome, grupo: r.grupo, tier: r.tier,
  m2: r.w != null ? Math.round(r.w * r.h) : r.m2,
  dims: r.w != null ? { w: r.w, h: r.h } : undefined,
}));

/** Referência do nível 1: uma quadra que todo mundo já viu. */
export const anchor = items.find((i) => i.id === 'basquete')!;
/** Campo de futebol: a régua de "quantos campos cabem" nas notas. */
export const campo = items.find((i) => i.id === 'futebol')!;

export const grupoNome: Record<Grupo, string> = { esporte: 'Esporte', terreno: 'Terreno', veiculo: 'Veículo', lugar: 'Lugar' };

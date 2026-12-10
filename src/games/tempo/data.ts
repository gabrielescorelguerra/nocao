export type Grupo = 'cozinha' | 'rotina' | 'esporte' | 'cinema' | 'viagem' | 'ciclos';
export type Item = { id: string; nome: string; grupo: Grupo; tier: 1 | 2 | 3; min: number };

// Lista curada. Durações de regras oficiais, bilheterias/fichas técnicas ou valores típicos arredondados
// (voos e viagens variam: aqui vale o tempo típico anunciado). Valores em minutos.
export const items: Item[] = [
  // Tier 1: coisas do dia a dia
  { id: 'aula', nome: 'Uma aula de 50 minutos', grupo: 'rotina', tier: 1, min: 50 },
  { id: 'ovo', nome: 'Cozinhar um ovo duro', grupo: 'cozinha', tier: 1, min: 10 },
  { id: 'miojo', nome: 'Preparar macarrão instantâneo', grupo: 'cozinha', tier: 1, min: 3 },
  { id: 'arroz', nome: 'Cozinhar arroz na panela', grupo: 'cozinha', tier: 1, min: 20 },
  { id: 'dentes', nome: 'Escovar os dentes (recomendado)', grupo: 'rotina', tier: 1, min: 2 },
  { id: 'sono', nome: 'Sono recomendado para um adulto', grupo: 'rotina', tier: 1, min: 480 },
  { id: 'caminhar-1', nome: 'Caminhar 1 km a 5 km/h', grupo: 'rotina', tier: 1, min: 12 },
  { id: 'caminhar-5', nome: 'Caminhar 5 km a 5 km/h', grupo: 'rotina', tier: 1, min: 60 },
  { id: 'pedalar', nome: 'Pedalar 10 km a 20 km/h', grupo: 'rotina', tier: 1, min: 30 },
  { id: 'futebol', nome: 'Partida de futebol (tempo regulamentar)', grupo: 'esporte', tier: 1, min: 105 },
  { id: 'basquete', nome: 'Jogo de basquete da NBA (tempo de jogo)', grupo: 'esporte', tier: 1, min: 48 },
  { id: 'prorrogacao', nome: 'Prorrogação no futebol', grupo: 'esporte', tier: 1, min: 30 },
  { id: 'cidade-de-deus', nome: 'Filme Cidade de Deus', grupo: 'cinema', tier: 1, min: 130 },
  { id: 'rei-leao', nome: 'Filme O Rei Leão (1994)', grupo: 'cinema', tier: 1, min: 88 },
  { id: 'voo-sp-rj', nome: 'Voo São Paulo → Rio de Janeiro', grupo: 'viagem', tier: 1, min: 60 },
  { id: 'onibus-sp-rj', nome: 'Ônibus São Paulo → Rio de Janeiro', grupo: 'viagem', tier: 1, min: 360 },
  { id: 'luz-sol', nome: 'A luz do Sol chegar à Terra', grupo: 'ciclos', tier: 1, min: 8 },
  { id: 'dia', nome: 'Um dia', grupo: 'ciclos', tier: 1, min: 1440 },
  // Tier 2
  { id: 'titanic', nome: 'Filme Titanic', grupo: 'cinema', tier: 2, min: 195 },
  { id: 'ultimato', nome: 'Filme Vingadores: Ultimato', grupo: 'cinema', tier: 2, min: 181 },
  { id: 'poderoso', nome: 'Filme O Poderoso Chefão', grupo: 'cinema', tier: 2, min: 175 },
  { id: 'matrix', nome: 'Filme Matrix', grupo: 'cinema', tier: 2, min: 136 },
  { id: 'parasita', nome: 'Filme Parasita', grupo: 'cinema', tier: 2, min: 132 },
  { id: 'central', nome: 'Filme Central do Brasil', grupo: 'cinema', tier: 2, min: 113 },
  { id: 'voo-sp-bsb', nome: 'Voo São Paulo → Brasília', grupo: 'viagem', tier: 2, min: 105 },
  { id: 'voo-sp-ny', nome: 'Voo São Paulo → Nova York', grupo: 'viagem', tier: 2, min: 600 },
  { id: 'maratona', nome: 'Maratona no recorde mundial', grupo: 'esporte', tier: 2, min: 121 },
  { id: 'semana', nome: 'Uma semana', grupo: 'ciclos', tier: 2, min: 10_080 },
  // Tier 3: durações longas, onde a intuição escorrega
  { id: 'voo-sin-ny', nome: 'Voo Singapura → Nova York (o mais longo)', grupo: 'viagem', tier: 3, min: 1120 },
  { id: 'wimbledon', nome: 'Jogo mais longo de Wimbledon (Isner × Mahut)', grupo: 'esporte', tier: 3, min: 665 },
  { id: 'apollo', nome: 'Missão Apollo 11, da decolagem à volta', grupo: 'ciclos', tier: 3, min: 11_718 },
  { id: 'mes', nome: 'Um mês de 30 dias', grupo: 'ciclos', tier: 3, min: 43_200 },
  { id: 'copa', nome: 'A Copa do Mundo de 2022, do primeiro ao último jogo', grupo: 'esporte', tier: 3, min: 41_760 },
  { id: 'lua', nome: 'Uma volta da Lua em torno da Terra', grupo: 'ciclos', tier: 3, min: 39_312 },
  { id: 'gestacao', nome: 'Gestação humana (40 semanas)', grupo: 'ciclos', tier: 3, min: 403_200 },
  { id: 'ano', nome: 'Um ano', grupo: 'ciclos', tier: 3, min: 525_600 },
];

export const anchor = items.find((i) => i.id === 'aula')!;
export const grupoNome: Record<Grupo, string> = {
  cozinha: 'Cozinha', rotina: 'Rotina', esporte: 'Esporte', cinema: 'Cinema', viagem: 'Viagem', ciclos: 'Ciclos',
};

export type Categoria = 'dia' | 'contas' | 'grandes';
export type Item = { id: string; nome: string; cat: Categoria; tipo: string; tier: 1 | 2; brl: number };

/** Os preços são de referência (2025), arredondados. Variam por cidade, loja e data: revise a lista ao atualizar. */
export const REFERENCIA = 'Preço de referência, 2025.';

export const items: Item[] = [
  // Dia a dia
  { id: 'onibus', nome: 'Passagem de ônibus urbano em São Paulo', cat: 'dia', tipo: 'Transporte', tier: 1, brl: 5 },
  { id: 'leite', nome: 'Litro de leite integral', cat: 'dia', tipo: 'Mercado', tier: 1, brl: 6 },
  { id: 'arroz', nome: 'Quilo de arroz', cat: 'dia', tipo: 'Mercado', tier: 1, brl: 6 },
  { id: 'feijao', nome: 'Quilo de feijão carioca', cat: 'dia', tipo: 'Mercado', tier: 1, brl: 8 },
  { id: 'ovos', nome: 'Dúzia de ovos', cat: 'dia', tipo: 'Mercado', tier: 1, brl: 12 },
  { id: 'pao', nome: 'Quilo de pão francês', cat: 'dia', tipo: 'Mercado', tier: 1, brl: 17 },
  { id: 'banana', nome: 'Quilo de banana', cat: 'dia', tipo: 'Mercado', tier: 1, brl: 7 },
  { id: 'macarrao', nome: 'Pacote de macarrão de 500 g', cat: 'dia', tipo: 'Mercado', tier: 1, brl: 5 },
  { id: 'gasolina', nome: 'Litro de gasolina', cat: 'dia', tipo: 'Transporte', tier: 1, brl: 6 },
  { id: 'cinema', nome: 'Ingresso de cinema (inteira)', cat: 'dia', tipo: 'Lazer', tier: 2, brl: 40 },
  { id: 'almoco', nome: 'Almoço executivo em restaurante', cat: 'dia', tipo: 'Alimentação', tier: 2, brl: 35 },
  { id: 'gas', nome: 'Botijão de gás de 13 kg', cat: 'dia', tipo: 'Casa', tier: 2, brl: 110 },
  // Contas e taxas
  { id: 'multa-leve', nome: 'Multa de trânsito leve', cat: 'contas', tipo: 'Taxa', tier: 1, brl: 88 },
  { id: 'multa-media', nome: 'Multa de trânsito média', cat: 'contas', tipo: 'Taxa', tier: 1, brl: 130 },
  { id: 'multa-grave', nome: 'Multa de trânsito grave', cat: 'contas', tipo: 'Taxa', tier: 1, brl: 195 },
  { id: 'multa-gravissima', nome: 'Multa de trânsito gravíssima', cat: 'contas', tipo: 'Taxa', tier: 2, brl: 293 },
  { id: 'netflix', nome: 'Netflix, plano padrão (mensal)', cat: 'contas', tipo: 'Assinatura', tier: 1, brl: 45 },
  { id: 'internet', nome: 'Internet fibra de 300 Mb (mensal)', cat: 'contas', tipo: 'Conta', tier: 1, brl: 100 },
  { id: 'passaporte', nome: 'Taxa do passaporte brasileiro', cat: 'contas', tipo: 'Taxa', tier: 2, brl: 257 },
  { id: 'tanque', nome: 'Encher um tanque de 50 L de gasolina', cat: 'contas', tipo: 'Transporte', tier: 2, brl: 300 },
  { id: 'bolsa', nome: 'Valor mínimo do Bolsa Família por família', cat: 'contas', tipo: 'Benefício', tier: 2, brl: 600 },
  { id: 'minimo', nome: 'Salário mínimo', cat: 'contas', tipo: 'Salário', tier: 2, brl: 1518 },
  { id: 'teto-inss', nome: 'Teto de benefício do INSS', cat: 'contas', tipo: 'Benefício', tier: 2, brl: 8157 },
  // Bens grandes
  { id: 'bicicleta', nome: 'Bicicleta aro 29 de entrada', cat: 'grandes', tipo: 'Transporte', tier: 1, brl: 1500 },
  { id: 'fogao', nome: 'Fogão de 5 bocas', cat: 'grandes', tipo: 'Casa', tier: 1, brl: 1200 },
  { id: 'tv', nome: 'TV 4K de 50 polegadas', cat: 'grandes', tipo: 'Eletrônico', tier: 1, brl: 2300 },
  { id: 'lavadora', nome: 'Máquina de lavar de 12 kg', cat: 'grandes', tipo: 'Casa', tier: 1, brl: 2500 },
  { id: 'notebook', nome: 'Notebook básico', cat: 'grandes', tipo: 'Eletrônico', tier: 1, brl: 3000 },
  { id: 'geladeira', nome: 'Geladeira frost free de 400 L', cat: 'grandes', tipo: 'Casa', tier: 2, brl: 3500 },
  { id: 'ps5', nome: 'Console de videogame de última geração', cat: 'grandes', tipo: 'Eletrônico', tier: 2, brl: 4000 },
  { id: 'iphone', nome: 'iPhone de linha atual (básico)', cat: 'grandes', tipo: 'Eletrônico', tier: 2, brl: 7300 },
  { id: 'moto', nome: 'Moto 160 cc zero quilômetro', cat: 'grandes', tipo: 'Veículo', tier: 2, brl: 17_000 },
  { id: 'carro', nome: 'Carro popular zero quilômetro', cat: 'grandes', tipo: 'Veículo', tier: 2, brl: 80_000 },
];

export const anchor = items.find((i) => i.id === 'onibus')!;
export const catNome: Record<Categoria, string> = { dia: 'Dia a dia', contas: 'Contas e taxas', grandes: 'Bens grandes' };

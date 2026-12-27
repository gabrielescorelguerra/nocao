// Única fonte de hex do app. Qualquer cor fora deste arquivo falha no lint-design.
// Direção D · Curvas de nível (geg-design, papéis de cor gerados da marca âmbar #E0A100).
export const base = {
  light: {
    paper: '#F6F1E7',
    paperRaised: '#FFFFFF',
    ink: '#1D170E',
    inkMuted: '#696257',
    rule: '#E2DACB',
    /** Fundo tonal: botões secundários, trilhos, quadradinhos vazios. */
    tonal: '#ECE5D8',
    /** Âmbar da placa: marcação de "na mosca" e dias treinados. */
    mark: '#E0A100',
    /** O cume: valor aceso, ponto do real, seta da tendência. */
    summit: '#825D0E',
    /** Ação principal: no claro, tinta com texto âmbar (a placa invertida). */
    action: '#1D170E',
    onAction: '#E0A100',
    onAccent: '#FFFFFF',
    positive: '#107823',
  },
  dark: {
    paper: '#100D08',
    paperRaised: '#1A1711',
    ink: '#EFEAE2',
    inkMuted: '#ABA497',
    rule: '#2D2A23',
    tonal: '#2C2822',
    mark: '#E0A100',
    summit: '#E0A100',
    action: '#E0A100',
    onAction: '#342301',
    onAccent: '#FFFFFF',
    positive: '#8BD28D',
  },
} as const;

export type BaseColors = { [K in keyof (typeof base)['light']]: string };

/**
 * Curvas de nível do mapa de erro, de fora (2×) para dentro (5%): do quase invisível ao âmbar.
 * `rotulos` são as cores dos números dos anéis (5%, 25%, 50%, 2×), já com contraste para texto.
 * `dias` são os tons dos quadradinhos do Progresso: poucas rodadas, um treino, vários treinos.
 */
export const curvas = {
  light: { aneis: ['#E2DACB', '#D6C9AE', '#C9A86A', '#A07204', '#825D0E'], rotulos: ['#825D0E', '#825D0E', '#6E5C3A', '#696257'], textura: '#A07204', dias: ['#F0D08A', '#E0A100', '#825D0E'] },
  dark: { aneis: ['#2D2A23', '#3A352C', '#574C35', '#8A6A1E', '#E0A100'], rotulos: ['#C9A24A', '#C9A24A', '#A39478', '#8F846F'], textura: '#E0A100', dias: ['#8A6A1E', '#E0A100', '#F5C21B'] },
} as const;

// Um acento por jogo. `dark` = variante com contraste AA contra a `paper` escura
// quando o acento é usado como traço/texto (o preenchimento com texto branco usa `light`).
export const accents = {
  distancias: { light: '#0B6B3A', dark: '#3FBF7F' },
  tempo: { light: '#234F8E', dark: '#7FA8E6' },
  // Ajustado de #C4561F (branco 4,47:1 e paper 3,83:1, abaixo de AA).
  carro: { light: '#B04A17', dark: '#EE8A5A' },
  capacidade: { light: '#1E6F78', dark: '#5CC0CB' },
  // Ajustado de #8A6A12 (paper 4,33:1, abaixo de AA).
  medidas: { light: '#7D5F0E', dark: '#D1AC48' },
  espaco: { light: '#5A3E8F', dark: '#B8A2E8' },
  contagem: { light: '#8A3558', dark: '#E59BBA' },
  preco: { light: '#4F6B10', dark: '#B5D060' },
  bairros: { light: '#9A4430', dark: '#E08A74' },
} as const;

export type AccentId = keyof typeof accents;

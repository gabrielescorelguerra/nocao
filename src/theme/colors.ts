// Única fonte de hex do app. Qualquer cor fora deste arquivo falha no lint-design.
export const base = {
  light: {
    paper: '#F2EDE1',
    paperRaised: '#FAF7EF',
    ink: '#1C1F1A',
    inkMuted: '#6B6A63',
    rule: '#D8D0BE',
    mark: '#F2B705',
    onAccent: '#FFFFFF',
  },
  dark: {
    paper: '#16181A',
    paperRaised: '#1F2225',
    ink: '#ECE7DA',
    inkMuted: '#9A978C',
    rule: '#2C2F33',
    mark: '#F5C21B',
    onAccent: '#FFFFFF',
  },
} as const;

export type BaseColors = { [K in keyof (typeof base)['light']]: string };

// Um acento por ficha. `dark` = variante com contraste AA contra a `paper` escura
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

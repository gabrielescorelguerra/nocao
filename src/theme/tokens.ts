export const space = { s1: 4, s2: 8, s3: 12, s4: 16, s6: 24, s8: 32, s12: 48 } as const;
export const screenMargin = 20;
export const radius = { none: 0, sm: 4 } as const;
export const border = { hairline: 1, ink: 1.5 } as const;
export const touch = { min: 48, key: 56 } as const;
export const grid = { cell: 24, opacity: 0.4 } as const;

// Escala fixa em sp. Corpo mínimo 14.
export const size = { s12: 12, s14: 14, s16: 16, s20: 20, s28: 28, s40: 40, s64: 64 } as const;

// Só dois pesos no app inteiro: 600 e 800.
export const font = {
  sans: 'Overpass_600SemiBold',
  sansBold: 'Overpass_800ExtraBold',
  mono: 'OverpassMono_600SemiBold',
  serifItalic: 'SourceSerif4_600SemiBold_Italic',
} as const;

export const motion = {
  interaction: { damping: 18, stiffness: 220 },
  reveal: { damping: 14, stiffness: 120 },
  /** Contador de revelação: sem sobra (overshoot) e assenta em ~700 ms. */
  counter: { damping: 20, stiffness: 180, overshootClamping: true },
  reducedFadeMs: 150,
  counterMs: 700,
  totalRevealMs: 1800,
} as const;

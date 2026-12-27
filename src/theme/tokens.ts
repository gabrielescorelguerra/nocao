export const space = { s1: 4, s2: 8, s3: 12, s4: 16, s6: 24, s8: 32, s12: 48 } as const;
export const screenMargin = 20;
export const radius = { none: 0, sm: 4 } as const;
export const border = { hairline: 1, ink: 1.5 } as const;
export const touch = { min: 48, key: 56 } as const;
export const grid = { cell: 24, opacity: 0.4 } as const;

/** Largura máxima da coluna de conteúdo (dp). Em telas grandes o conteúdo não se espalha: fica centrado. */
export const maxColumn = 560;

// Escala fixa em sp. Corpo mínimo 14.
// EXPO_PUBLIC_FONT_SCALE só existe para simular "fonte do sistema aumentada" no build web de teste (padrão 1).
const FS = Number(process.env.EXPO_PUBLIC_FONT_SCALE ?? 1) || 1;
const sp = (n: number) => Math.round(n * FS);
export const size = { s12: sp(12), s14: sp(14), s16: sp(16), s20: sp(20), s28: sp(28), s40: sp(40), s52: sp(52), s64: sp(64) } as const;

/** Texto dentro de SVG (rótulos de mapa, graduações): em dp fixos, o SVG não acompanha a fonte do sistema. */
export const svgFont = 12;

// Pesos: 600 e 800 no texto; 600 e 700 nos números.
// Plus Jakarta Sans (geg-design) no texto e JetBrains Mono nos números e cotas.
export const font = {
  sans: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_800ExtraBold',
  mono: 'JetBrainsMono_600SemiBold',
  monoBold: 'JetBrainsMono_700Bold',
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

import { createContext, useContext, type ReactNode } from 'react';
import { useColorScheme, useWindowDimensions } from 'react-native';
import { accents, base, type AccentId, type BaseColors } from './colors';
import { maxColumn } from './tokens';

export * from './tokens';
export { accents, base } from './colors';
export type { AccentId } from './colors';

export type Theme = BaseColors & {
  scheme: 'light' | 'dark';
  /** Acento da ficha atual, para preenchimento com texto branco. */
  accent: string;
  /** Acento para traço/texto sobre `paper` (no escuro é mais claro). */
  accentLine: string;
};

export function makeTheme(scheme: 'light' | 'dark', accent: AccentId): Theme {
  return {
    ...base[scheme],
    scheme,
    accent: accents[accent].light,
    accentLine: accents[accent][scheme],
  };
}

const Ctx = createContext<Theme>(makeTheme('light', 'distancias'));

export function ThemeProvider({ accent, scheme, children }: { accent: AccentId; scheme?: 'light' | 'dark'; children: ReactNode }) {
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  return <Ctx.Provider value={makeTheme(scheme ?? system, accent)}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);

/** Largura da coluna de conteúdo: a janela, limitada a `maxColumn`. Instrumentos e mapa usam isso menos as margens. */
export const useColumnWidth = () => Math.min(useWindowDimensions().width, maxColumn);

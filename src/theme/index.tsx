import { createContext, useContext, type ReactNode } from 'react';
import { useColorScheme, useWindowDimensions } from 'react-native';
import { accents, base, curvas, type AccentId, type BaseColors } from './colors';
import { useProfile } from '@/engine/store';
import { maxColumn } from './tokens';

export * from './tokens';
export { accents, base, curvas } from './colors';
export type { AccentId } from './colors';

export type Theme = BaseColors & {
  scheme: 'light' | 'dark';
  /** Acento da ficha atual, para preenchimento com texto branco. */
  accent: string;
  /** Acento para traço/texto sobre `paper` (no escuro é mais claro). */
  accentLine: string;
  /** Cores das curvas de nível (mapa de erro e textura). */
  curvas: { aneis: readonly string[]; rotulos: readonly string[]; textura: string; dias: readonly string[] };
};

export function makeTheme(scheme: 'light' | 'dark', accent: AccentId): Theme {
  return {
    ...base[scheme],
    scheme,
    accent: accents[accent].light,
    accentLine: accents[accent][scheme],
    curvas: curvas[scheme],
  };
}

const Ctx = createContext<Theme>(makeTheme('light', 'distancias'));

export function ThemeProvider({ accent, scheme, children }: { accent: AccentId; scheme?: 'light' | 'dark'; children: ReactNode }) {
  const resolved = useScheme();
  return <Ctx.Provider value={makeTheme(scheme ?? resolved, accent)}>{children}</Ctx.Provider>;
}

/** Esquema efetivo: a escolha do perfil (claro/escuro) ou, em "sistema", o do aparelho. */
export function useScheme(): 'light' | 'dark' {
  const mode = useProfile().themeMode;
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  return mode === 'claro' ? 'light' : mode === 'escuro' ? 'dark' : system;
}

/** Altura baixa (telas de ~640dp ou janela dividida): componentes trocam por versões mais compactas. */
export const COMPACT_HEIGHT = 700;
export const useCompact = () => useWindowDimensions().height < COMPACT_HEIGHT;

export const useTheme = () => useContext(Ctx);

/** Largura da coluna de conteúdo: a janela, limitada a `maxColumn`. Instrumentos e mapa usam isso menos as margens. */
export const useColumnWidth = () => Math.min(useWindowDimensions().width, maxColumn);

export interface KV {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
}

export function memoryKV(): KV {
  const m = new Map<string, string>();
  return { getString: (k) => m.get(k), set: (k, v) => void m.set(k, v) };
}

/** localStorage (web). Falha em modo privado/sem permissão: quem chama cai em memória. */
function webKV(): KV | undefined {
  try {
    const ls = (globalThis as { localStorage?: Storage }).localStorage;
    if (!ls) return undefined;
    ls.setItem('nocao:probe', '1'); ls.removeItem('nocao:probe');
    return { getString: (k) => ls.getItem(k) ?? undefined, set: (k, v) => ls.setItem(k, v) };
  } catch {
    return undefined;
  }
}

/** MMKV no app. Sem módulo nativo: localStorage (web) ou memória (testes): o app continua funcionando. */
export function defaultKV(): KV {
  const web = webKV();
  if (web) return web;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createMMKV } = require('react-native-mmkv') as typeof import('react-native-mmkv');
    const mmkv = createMMKV({ id: 'nocao' });
    return { getString: (k) => mmkv.getString(k), set: (k, v) => mmkv.set(k, v) };
  } catch {
    return memoryKV();
  }
}

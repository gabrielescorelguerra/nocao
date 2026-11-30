export interface KV {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
}

export function memoryKV(): KV {
  const m = new Map<string, string>();
  return { getString: (k) => m.get(k), set: (k, v) => void m.set(k, v) };
}

/** MMKV no app. Se o módulo nativo não existir (web, testes), cai em memória: o app continua funcionando. */
export function defaultKV(): KV {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createMMKV } = require('react-native-mmkv') as typeof import('react-native-mmkv');
    const mmkv = createMMKV({ id: 'nocao' });
    return { getString: (k) => mmkv.getString(k), set: (k, v) => mmkv.set(k, v) };
  } catch {
    return memoryKV();
  }
}

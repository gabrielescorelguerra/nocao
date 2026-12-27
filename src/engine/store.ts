import { useSyncExternalStore } from 'react';
import { createDiarioStore } from './diario';
import { AVATARS, createProfileStore, type Profile } from './profile';
import { emptyProgress, MAX_DUE, recordSession, type GameProgress } from './progress';
import { defaultKV, type KV } from './storage';
import { ROUNDS_PER_SESSION } from './scoring';
import type { Summary } from './session';

type Listener = () => void;
const key = (id: string) => `progress:${id}`;

/** Progresso por jogo, persistido em KV (MMKV). Leitura síncrona, sem estado de carregamento. */
export function createProgressStore(kv: KV) {
  const cache = new Map<string, GameProgress>();
  const listeners = new Set<Listener>();
  let version = 0;

  function get(id: string): GameProgress {
    let p = cache.get(id);
    if (!p) {
      try { p = { ...emptyProgress(), ...(JSON.parse(kv.getString(key(id)) ?? 'null') ?? {}) }; } catch { p = emptyProgress(); }
      cache.set(id, p!);
    }
    return p!;
  }
  return {
    get,
    version: () => version,
    subscribe(l: Listener) { listeners.add(l); return () => void listeners.delete(l); },
    record(id: string, level: number, levelCount: number, sum: Summary, played: readonly string[], now = Date.now()) {
      const p = recordSession(get(id), level, levelCount, sum, played, now);
      cache.set(id, p);
      version++;
      kv.set(key(id), JSON.stringify(p));
      listeners.forEach((l) => l());
    },
    /** Treino e revisão: `erradas` voltam antes, `acertadas` saem da fila. Não conta sessão nem libera nível. */
    ajustaFila(id: string, erradas: readonly string[], acertadas: readonly string[]) {
      const p = get(id);
      const due = [...erradas, ...p.due.filter((d) => !erradas.includes(d) && !acertadas.includes(d))].slice(0, MAX_DUE);
      cache.set(id, { ...p, due });
      version++;
      kv.set(key(id), JSON.stringify(cache.get(id)));
      listeners.forEach((l) => l());
    },
  };
}

let singleton: ReturnType<typeof createProgressStore> | undefined;
export const progressStore = () => (singleton ??= createProgressStore(defaultKV()));

export function useGameProgress(id: string): GameProgress {
  const s = progressStore();
  return useSyncExternalStore(s.subscribe, () => s.get(id), () => s.get(id));
}

let profileSingleton: ReturnType<typeof createProfileStore> | undefined;
export const profileStore = () => (profileSingleton ??= createProfileStore(defaultKV()));

export function useProfile(): Profile {
  const s = profileStore();
  return useSyncExternalStore(s.subscribe, s.get, s.get);
}

/** Muda a cada sessão gravada: para telas que somam vários jogos. */
export function useProgressVersion(): number {
  const s = progressStore();
  return useSyncExternalStore(s.subscribe, s.version, s.version);
}

let diarioSingleton: ReturnType<typeof createDiarioStore> | undefined;
/** Dias, registros e âncoras. Na primeira abertura depois desta versão, aproveita o histórico de sessões que já existia. */
export const diarioStore = () => (diarioSingleton ??= createDiarioStore(defaultKV(), () =>
  AVATARS.flatMap((id) => progressStore().get(id).history.map((h) => ({ at: h.at, jogo: id, n: ROUNDS_PER_SESSION, erro: Math.min(1, h.meanError), vies: Math.log(h.biasFactor || 1) })))));

/** Assina o diário e devolve o store: a tela lê `dias()`, `registros()` e `ancoras()` na hora de desenhar. */
export function useDiario() {
  const s = diarioStore();
  useSyncExternalStore(s.subscribe, s.version, s.version);
  return s;
}

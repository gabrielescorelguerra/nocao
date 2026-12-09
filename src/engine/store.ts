import { useSyncExternalStore } from 'react';
import { createProfileStore, type Profile } from './profile';
import { emptyProgress, recordSession, type GameProgress } from './progress';
import { defaultKV, type KV } from './storage';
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

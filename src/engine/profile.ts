import type { KV } from './storage';

/** Avatar = um dos pictogramas dos jogos (ids do acento). Sem foto: não há permissão nem módulo extra. */
export const AVATARS = ['distancias', 'tempo', 'carro', 'capacidade', 'medidas', 'bairros', 'espaco', 'contagem', 'preco'] as const;
export type AvatarId = (typeof AVATARS)[number];
export type ThemeMode = 'sistema' | 'claro' | 'escuro';
export const THEME_MODES: readonly ThemeMode[] = ['sistema', 'claro', 'escuro'];
export const MAX_NAME = 20;

/** Como responder nos níveis numéricos: régua com − e + (padrão) ou teclado. */
export type EntryMode = 'regua' | 'teclado';
export type Profile = { name: string; avatar: AvatarId; themeMode: ThemeMode; since: number; entrada: EntryMode };

export const defaultProfile = (now = Date.now()): Profile => ({ name: '', avatar: 'distancias', themeMode: 'sistema', since: now, entrada: 'regua' });

/** Tira espaços sobrando e limita o tamanho. */
export const normalizeName = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);

/** Valida o que veio do disco: valores desconhecidos voltam ao padrão. */
export function sanitize(raw: unknown, now = Date.now()): Profile {
  const d = defaultProfile(now);
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Partial<Profile>;
  return {
    name: typeof r.name === 'string' ? normalizeName(r.name) : d.name,
    avatar: AVATARS.includes(r.avatar as AvatarId) ? (r.avatar as AvatarId) : d.avatar,
    themeMode: THEME_MODES.includes(r.themeMode as ThemeMode) ? (r.themeMode as ThemeMode) : d.themeMode,
    since: typeof r.since === 'number' ? r.since : d.since,
    entrada: r.entrada === 'teclado' ? 'teclado' : 'regua',
  };
}

const KEY = 'profile';
type Listener = () => void;

/** Perfil local, persistido em KV. Leitura síncrona; `set` mescla e avisa quem assina. */
export function createProfileStore(kv: KV) {
  let cur: Profile | undefined;
  const listeners = new Set<Listener>();
  function get(): Profile {
    if (!cur) {
      try { cur = sanitize(JSON.parse(kv.getString(KEY) ?? 'null')); } catch { cur = defaultProfile(); }
    }
    return cur;
  }
  return {
    get,
    subscribe(l: Listener) { listeners.add(l); return () => void listeners.delete(l); },
    set(patch: Partial<Profile>) {
      cur = sanitize({ ...get(), ...patch });
      kv.set(KEY, JSON.stringify(cur));
      listeners.forEach((l) => l());
    },
  };
}

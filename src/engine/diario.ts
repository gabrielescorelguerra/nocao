import type { KV } from './storage';

/** Dia local "AAAA-MM-DD". */
export function diaDe(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Desloca um dia local em `n` dias (meio-dia evita a virada do horário de verão). */
export function somaDias(dia: string, n: number): string {
  const [y, m, d] = dia.split('-').map(Number);
  return diaDe(new Date(y, m - 1, d + n, 12).getTime());
}

/** Rodadas jogadas por dia. */
export type Dias = Record<string, number>;

/** Dias seguidos com treino até hoje (se hoje ainda não treinou, conta até ontem). */
export function sequencia(dias: Dias, hoje: string): number {
  let d = dias[hoje] ? hoje : somaDias(hoje, -1);
  let n = 0;
  while (dias[d]) { n++; d = somaDias(d, -1); }
  return n;
}

/** Os dias de um mês "AAAA-MM", do 1 ao último. */
export function diasDoMes(mes: string): string[] {
  const [y, m] = mes.split('-').map(Number);
  return Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`);
}

/** "2026-01" -> "2025-12". */
export const mesAnterior = (mes: string) => somaDias(`${mes}-01`, -1).slice(0, 7);

/** Uma sessão vista por jogo: rodadas, erro relativo médio e média de ln(palpite/real). O treino gera um registro por jogo. */
export type Registro = { at: number; jogo: string; n: number; erro: number; vies: number };

/** Âncora: um valor real que já apareceu numa resposta, referência para as próximas estimativas. */
export type Ancora = { id: string; jogo: string; rotulo: string; real: number; at: number };

export type Resumo = { rodadas: number; erro: number; vies: number };

/** Média ponderada pelas rodadas, das mais recentes para trás, até completar `max` rodadas. */
export function resumo(registros: readonly Registro[], max = 50): Resumo | undefined {
  let n = 0, erro = 0, vies = 0;
  for (let i = registros.length - 1; i >= 0 && n < max; i--) {
    const r = registros[i];
    const k = Math.min(r.n, max - n);
    n += k; erro += r.erro * k; vies += r.vies * k;
  }
  return n ? { rodadas: n, erro: erro / n, vies: vies / n } : undefined;
}

/** Registros do mês "AAAA-MM". */
export const doMes = (registros: readonly Registro[], mes: string) => registros.filter((r) => diaDe(r.at).startsWith(mes));

const MAX_ANCORAS = 300;
const MAX_DIAS = 800;
const MAX_REGISTROS = 1000;

type Listener = () => void;

/** Dias treinados, registros e caderno de âncoras, persistidos em KV. `antigos` semeia quem já jogava antes do diário. */
export function createDiarioStore(kv: KV, antigos: () => Registro[] = () => []) {
  const read = <T,>(k: string): T | undefined => { try { return (JSON.parse(kv.getString(k) ?? 'null') as T) ?? undefined; } catch { return undefined; } };
  let ancoras = read<Ancora[]>('ancoras') ?? [];
  let registros = read<Registro[]>('registros');
  let dias = read<Dias>('dias') ?? {};
  if (!registros) {
    registros = [...antigos()].sort((a, b) => a.at - b.at);
    for (const r of registros) { const d = diaDe(r.at); dias[d] = (dias[d] ?? 0) + r.n; }
  }
  let version = 0;
  const listeners = new Set<Listener>();
  const emit = () => { version++; listeners.forEach((l) => l()); };

  return {
    dias: () => dias,
    ancoras: () => ancoras,
    registros: (jogo?: string) => (jogo ? registros!.filter((r) => r.jogo === jogo) : registros!),
    version: () => version,
    subscribe(l: Listener) { listeners.add(l); return () => void listeners.delete(l); },
    /** Rodadas de revisão contam como treino do dia, mas não mexem na noção: a resposta acabou de ser vista. */
    revisou(n: number, now = Date.now()) {
      const d = diaDe(now);
      dias = { ...dias, [d]: (dias[d] ?? 0) + n };
      kv.set('dias', JSON.stringify(dias));
      emit();
    },
    /** Fim de sessão: guarda um registro por jogo e soma as rodadas ao dia. */
    registra(novos: readonly Omit<Registro, 'at'>[], now = Date.now()) {
      if (!novos.length) return;
      registros = [...registros!, ...novos.map((r) => ({ ...r, at: now }))].slice(-MAX_REGISTROS);
      const d = diaDe(now);
      const total = (dias[d] ?? 0) + novos.reduce((a, r) => a + r.n, 0);
      dias = Object.fromEntries(Object.entries({ ...dias, [d]: total }).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-MAX_DIAS));
      kv.set('registros', JSON.stringify(registros));
      kv.set('dias', JSON.stringify(dias));
      emit();
    },
    /** Uma resposta mostrou este valor: vai para o topo do caderno, sem repetir. */
    viu(a: Omit<Ancora, 'at'>, now = Date.now()) {
      ancoras = [{ ...a, at: now }, ...ancoras.filter((x) => x.id !== a.id)].slice(0, MAX_ANCORAS);
      kv.set('ancoras', JSON.stringify(ancoras));
      emit();
    },
  };
}

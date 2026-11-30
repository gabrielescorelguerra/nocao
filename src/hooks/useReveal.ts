import { useCallback, useEffect, useState } from 'react';
import type { RevealPlan } from '@/engine/reveal';

/**
 * Etapa atual da revelação (0 = nada ainda, 4 = tudo). `id` identifica a rodada: ao mudar, volta a 0.
 * `skip` pula para o fim.
 */
export function useReveal(active: boolean, plan: RevealPlan, id: string) {
  const [state, setState] = useState({ id, step: 0 });
  const key = plan.starts.join(',');
  useEffect(() => {
    if (!active) return;
    const timers = plan.starts.map((ms, i) => setTimeout(() => setState((s) => ({ id, step: s.id === id ? Math.max(s.step, i + 1) : i + 1 })), ms));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, id, key]);
  const skip = useCallback(() => setState({ id, step: 4 }), [id]);
  return { step: active && state.id === id ? state.step : 0, skip };
}

import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { diaDe } from '@/engine/diario';

/** O dia local de hoje. Reconfere quando o app volta ao primeiro plano: ele pode ter ficado aberto de um dia para o outro. */
export function useHoje(): string {
  const [hoje, setHoje] = useState(() => diaDe(Date.now()));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') setHoje(diaDe(Date.now())); });
    return () => sub.remove();
  }, []);
  return hoje;
}

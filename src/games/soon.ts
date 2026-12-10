import type { ComponentType } from 'react';
import { Etiqueta } from '@/pictograms';

/** Jogos planejados. Aparecem na tela inicial como "em preparação" até virarem GameDefinition no registry. */
export const soon: readonly { id: string; nome: string; descricao: string; Icon: ComponentType<{ size?: number; color: string }> }[] = [
  { id: 'preco', nome: 'Noção de preço', descricao: 'Quanto custa um produto ou um serviço.', Icon: Etiqueta },
];

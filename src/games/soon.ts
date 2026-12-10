import type { ComponentType } from 'react';

/** Jogos planejados. Aparecem na tela inicial como "em preparação" até virarem GameDefinition no registry. */
export const soon: readonly { id: string; nome: string; descricao: string; Icon: ComponentType<{ size?: number; color: string }> }[] = [];

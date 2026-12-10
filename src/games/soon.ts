import type { ComponentType } from 'react';
import { Contagem, Espaco, Etiqueta, Relogio } from '@/pictograms';

/** Jogos planejados. Aparecem na tela inicial como "em preparação" até virarem GameDefinition no registry. */
export const soon: readonly { id: string; nome: string; descricao: string; Icon: ComponentType<{ size?: number; color: string }> }[] = [
  { id: 'espaco', nome: 'Noção de espaço', descricao: 'Áreas, volumes e tamanhos de coisas do dia a dia.', Icon: Espaco },
  { id: 'contagem', nome: 'Noção de contagem', descricao: 'Quantas pessoas ou coisas cabem numa imagem.', Icon: Contagem },
  { id: 'tempo', nome: 'Noção de tempo', descricao: 'Quanto dura uma tarefa, uma viagem, uma espera.', Icon: Relogio },
  { id: 'preco', nome: 'Noção de preço', descricao: 'Quanto custa um produto ou um serviço.', Icon: Etiqueta },
];

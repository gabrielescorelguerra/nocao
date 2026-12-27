# Noção: Curvas de nível

Estimar é chegar perto de um cume que não se vê. O valor real é o cume; cada anel é uma faixa de erro; o palpite cai num anel, à esquerda se foi para menos, à direita se foi para mais. Essa carta topográfica é a mesma no Início, na Ficha, na resposta, no resultado, no Progresso e no ícone.

A base (cores, papéis, tipografia) vem do **geg-design**, com perfil gerado da marca âmbar `#E0A100`. O que é só do Noção: o mapa de erro, a cor e o número de cada jogo, a régua log e a placa de estrada em Distâncias.

Os tokens vivem em `src/theme/` e **só lá** aparecem hex, tamanhos de fonte, raios e espaçamentos (`npm run lint` falha fora disso, via `scripts/lint-design.ts`).

## Cor

O tema segue o sistema; o Perfil permite fixar claro ou escuro.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `paper` | `#F6F1E7` | `#100D08` | fundo |
| `paperRaised` | `#FFFFFF` | `#1A1711` | alternativas, teclado, janela do estímulo |
| `ink` / `inkMuted` | `#1D170E` / `#696257` | `#EFEAE2` / `#ABA497` | texto e texto de apoio |
| `rule` | `#E2DACB` | `#2D2A23` | filetes, trilho da régua, mapa apagado |
| `tonal` | `#ECE5D8` | `#2C2822` | botão secundário, dia sem treino |
| `summit` | `#825D0E` | `#E0A100` | o cume: número da estimativa, pontos, tendência |
| `action` / `onAction` | `#1D170E` / `#E0A100` | `#E0A100` / `#342301` | ação principal (a mesma placa, invertida) |

- **Uma ação principal por tela.** As outras são tonais.
- **Anéis**: do quase invisível (2×) ao âmbar (5%), em `curvas` no tema. Os números dos anéis têm cor própria com contraste AA.
- **Cor por jogo** (`accents`): aparece no número do índice, no ponto do palpite, na régua e nas curvas da Ficha. Telas que somam jogos (Progresso, resultado do treino, Âncoras) usam a cor como legenda, sempre ao lado do nome.
- Lado e distância dizem o erro; a cor nunca é a única pista. Não existe vermelho de erro.
- Contraste verificado em `src/theme/contrast.test.ts`.

## Tipografia (OFL, em `assets/fonts/`)

- **Plus Jakarta Sans** 600 e 800: texto e títulos.
- **JetBrains Mono** 600 e 700: todo número com unidade, legendas em caixa alta, graduações.
- Escala (sp): 12 / 14 / 16 / 20 / 28 / 40 / 52 / 64. Texto corrido nunca abaixo de 14; 12 só em rótulo Mono e dentro de SVG.
- Entre número e unidade o espaço não quebra. Em Mono é o estreito (U+202F); em Jakarta é o comum sem quebra (U+00A0), porque a fonte não tem o estreito.

| Papel (`Texto`) | Uso |
|---|---|
| marca | "Noção" e a noção do resultado (±17%) |
| display / titulo | nome de tela, enunciado; nome do anel |
| pergunta / destaque | nome de linha; rótulo forte |
| corpo / rotulo | texto corrido; legenda Mono em caixa alta |

## Forma

- Grade de 4dp; espaços 4/8/12/16/24/32/48; margem lateral 20dp; coluna de no máximo 560dp.
- Raios **0 e 4dp**. Os protótipos usavam 6; o app fica em 4 para manter a regra única do lint.
- Zero sombras, zero gradientes, zero cartões. Lista é linha com filete.
- Alvos de toque ≥ 48dp; − e +, teclas e alternativas 56dp (48 em telas baixas).
- A curva é uma só (`src/components/blob.ts`), escalada; o ícone usa a mesma. Na textura e no ícone as curvas descem em encosta (juntas de um lado, abertas do outro), para ler como relevo e não como alvo. No mapa de erro são concêntricas, porque ali a distância ao centro é o dado.

## A noção (±%)

- Erro de uma rodada: `|palpite − real| / real`, com teto de **100%**. Para baixo o erro já não passa disso; sem o teto, um palpite 75× acima apagaria as outras nove rodadas. A tendência tem o mesmo cuidado (teto de 4×, a borda do mapa).
- A noção mostrada é a média das últimas 50 rodadas. Treino do dia e sessões comuns contam; a revisão não, porque a resposta acabou de ser vista.
- O próximo nível libera com ±25% numa sessão do jogo. O treino não libera nível.

## Resposta numérica

Número grande, − e +, e a régua log embaixo. Nos níveis 4 e 5 há também o teclado; a escolha fica gravada e pode ser trocada no meio da rodada sem perder o valor.

- **Começa sem valor**, com o puxador vazado: um número na tela puxaria o palpite para perto dele.
- O passo de − e + acompanha a grandeza (`src/engine/entrada.ts`): sempre redondo, no máximo 10% do valor a partir de 20. Segurar repete.
- Durações saem prontas ("3 h 20", "5 d 6 h"), com os minutos na linha de baixo.
- Um teste garante que toda resposta possível cabe na régua do nível.

## Depois de responder

Uma coisa por vez, em até 1,5 s: o palpite cai no mapa, o cume mostra o real, anel e pontos, contexto e "Próxima". Um toque mostra tudo. "Reduzir movimento" troca por fade de 150 ms. O espaço é reservado desde o início e "Próxima" fica onde estava "Confirmar".

Os rótulos dos anéis e do real ficam sempre no lado oposto ao palpite, para nada se sobrepor.

## Telas

- **Início**: a noção, o Treino do dia e o índice dos jogos. Sem navegação inferior: tudo sai daqui e volta para cá.
- **Treino do dia**: 10 rodadas misturando os jogos, no nível mais alto de cada um, com mais rodadas onde o erro é maior. Itens errados voltam antes.
- **Ficha**: curvas na cor do jogo com o pictograma no cume, números, tendência num mini mapa, níveis.
- **Resultado**: a noção, a nuvem de palpites com a seta da tendência, a progressão e as rodadas mais longe do cume.
- **Revisão**: as 3 piores de novo, com o palpite antigo tracejado e "3º → 1º anel".
- **Progresso**: os dias do mês em quadradinhos (tom pelo número de rodadas), o mapa do mês e o erro por jogo.
- **Âncoras**: todo valor real que já apareceu, com filtro por jogo. Contagem fica fora: as cenas são sorteadas e não servem de referência.
- **Perfil**: tema, forma de responder, avatar e nome. Tudo só no aparelho.

## Texto (pt-BR)

Instrutor técnico: direto, seco, frases curtas, sempre número e unidade. Sem exclamações festivas, sem emoji. Botões com até 2 palavras (mais "Treino do dia"). Erro acima do dobro sai em vezes ("3,2× o real").

## Verificação

`npm run lint`, `npm test` e o build web em Chromium: 13 telas em 360×640 escuro, 390×844 claro e 800×1280 claro, sem estouro horizontal e sem alvo abaixo de 48dp. Peças isoladas em `/_style`. Capturas em `docs/telas/`.

Só um aparelho real confirma: haptics, fluidez das animações, MMKV, gesto da régua com o dedo, repetição de − e +, e o ícone nas máscaras de cada fabricante.

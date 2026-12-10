# Noção: Bancada de Instrumentos

O app é uma bancada de instrumentos de medição com um caderno técnico. Cada jogo é uma **ficha** com um **instrumento** próprio. A base (papel, tinta, grade, tipografia, números) é igual em todo o app; cada ficha muda só o acento, o pictograma e o instrumento. Os tokens vivem em `src/theme/` e **só lá** aparecem hex, tamanhos de fonte, raios e espaçamentos (`npm run lint` falha se aparecerem fora, via `scripts/lint-design.ts`).

## Cor

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `paper` | `#F2EDE1` | `#16181A` | fundo |
| `paperRaised` | `#FAF7EF` | `#1F2225` | superfície de instrumento |
| `ink` | `#1C1F1A` | `#ECE7DA` | texto, contornos |
| `inkMuted` | `#6B6A63` | `#9A978C` | rótulos, cotas |
| `rule` | `#D8D0BE` | `#2C2F33` | grade técnica, divisões |
| `mark` | `#F2B705` | `#F5C21B` | valor real / "na mosca" |

`mark` sozinho tem pouco contraste contra `paper` no tema claro (≈1,6:1), por isso o marcador **sempre** tem contorno `ink` de 1,5dp. Nunca use `mark` como cor de texto.

### Acentos (um por ficha, nunca dois na mesma tela)

`light` é o preenchimento com texto branco. `dark` é a variante para traço/texto sobre `paper` escura (`accentLine` no tema). Contraste AA verificado em `src/theme/contrast.test.ts`.

| Ficha | Claro | Escuro | Nota |
|---|---|---|---|
| Distâncias | `#0B6B3A` | `#3FBF7F` | verde de placa |
| Tempo de viagem | `#234F8E` | `#7FA8E6` | mostrador de relógio |
| Carro | `#B04A17` | `#EE8A5A` | **ajustado** de `#C4561F` (branco 4,47:1 e paper 3,83:1, abaixo de AA) |
| Capacidade | `#1E6F78` | `#5CC0CB` | vidraria |
| Medidas e massa | `#7D5F0E` | `#D1AC48` | **ajustado** de `#8A6A12` (paper 4,33:1, abaixo de AA) |
| Bairros e cidades | `#9A4430` | `#E08A74` | tijolo |

Acerto, erro e palpite se distinguem por **forma e padrão** (marcador cheio, vazado, área hachurada), nunca só por cor. Não existe vermelho de erro.

## Tipografia (OFL, em `assets/fonts/`)

- **Overpass** 600 e 800: títulos, nomes, alternativas.
- **Overpass Mono** 600: todo número com unidade, algarismos tabulares, `1.284 km` (espaço fino U+202F, unidade em `inkMuted` um degrau abaixo).
- **Source Serif 4 itálico** 600: só a nota de rodapé de contexto.
- Escala (sp): 12 / 14 / 16 / 20 / 28 / 40 / 64. Corpo mínimo 14.
- Só dois pesos existem no app (600 e 800), o que cumpre o limite de 2 por tela. Por isso a serifada usa o itálico 600 e a Mono usa 600.

## Grade, forma, elevação

- Grade de 4dp; espaços 4/8/12/16/24/32/48; margem lateral 20dp.
- Raios: **0** (réguas, mapas, grade) e **4dp** (botões, alternativas, fichas).
- **Zero sombras.** Separação por borda de 1,5dp em `ink` ou `paperRaised` sobre `paper`.
- Grade técnica (`rule`, 24dp, 40%) só atrás de instrumentos.
- Alvos de toque ≥ 48dp; teclas ≥ 56dp.

## Componentes (kit compartilhado)

Ficha (carimbo), Botão/Alternativa (afunda 2dp com spring, haptic leve; `placa` = filete branco interno), Instrumentos (`Regua`, `Mostrador`, `Proveta`, `Balanca`, `Planta`, parametrizados por faixa e escala linear/log), Teclado numérico, Contador (odômetro), Régua de erro, Nota, Marco. Instrumentos novos só se nenhum existente servir.

Pictogramas: grade de 24dp, traço 2dp, terminais retos, cantos vivos, uma cor. Setas e "fechar" redesenhadas no mesmo traço.

## Movimento

Springs. Interação: damping 18, stiffness 220. Revelação: damping 14, stiffness 120. Sequência pós-resposta, uma coisa por vez, ≤ 1,8 s: valor real no instrumento, contador, régua de erro, nota. "Reduzir movimento" troca tudo por fade de 150 ms.

## Texto (pt-BR)

Instrutor técnico: direto, seco, frases curtas, sempre número e unidade. Sem exclamações festivas, sem emoji. Botões com até 2 palavras.

## Style tile

Tela `/_style` (`app/_style.tsx`) com alternância de tema e de ficha. Capturas em `docs/style-tile/` (360 dp, claro e escuro).

## Checagem anti-"vibecodado" (passo 8, tela por tela)

Telas conferidas: Início, Níveis, Sessão (níveis 1 a 5, pergunta e revelação), Resultado e Style tile. Método: `lint-design` (regras 1, 3, 4, 8 e pesos), testes de contraste, auditoria automática no build web (estouro horizontal e alvos de toque < 48 dp em cada tela) e olho nas capturas.

| # | Regra | Resultado |
|---|---|---|
| 1 | Nada de hex/tamanho/raio/espaço fora de `src/theme/` | ok. Imposto por `lint-design`. Exceções declaradas: geometria de desenho SVG (coordenadas de instrumentos e mapa) e as duas cores espelhadas em `app.config.ts` (teste garante igualdade com o tema) |
| 2 | Um acento por tela, mais `mark` | ok. Início não usa acento (pictograma em `ink`); Níveis, Sessão e Resultado usam só o verde de Distâncias. O Style tile mostra os 6 como amostra, declarado |
| 3 | Sem gradiente, sombra, blur, glow | ok (lint) |
| 4 | Só raios 0 e 4 dp | ok (lint) |
| 5 | Sem card dentro de card | ok. Marco, Ficha e instrumentos são blocos de primeiro nível; nenhum fica dentro de outro |
| 6 | Sem ícone em quadradinho/círculo acima de título | ok. O pictograma só aparece no carimbo da Ficha e ao lado do nome no índice |
| 7 | Sem anel, confete, troféu, estrela, mascote | ok |
| 8 | Só Overpass, Overpass Mono e Source Serif 4 | ok (lint) |
| 9 | Número com unidade em Mono tabular, formato BR | ok nos valores, cotas, alternativas, contador, régua de erro e listas. **Corrigido:** a frase de resultado do nível 3 estava em Overpass. Frases corridas (nota serifada de contexto, texto de viés e de progressão) mantêm a fonte da frase, por especificação |
| 10 | Máx. 2 pesos por tela | ok: só existem 600 e 800 |
| 11 | Índice de caderno | ok |
| 12 | Sem skeleton/shimmer | ok |
| 13 | Dados reais | ok: 149 cidades reais, distâncias reais |
| 14 | Alvos ≥ 48 dp, AA nos dois temas | ok. Auditoria em 11 telas × 5 configurações: 0 alvos pequenos. **Corrigido:** o link "Caderno" nos Níveis tinha ~20 dp de altura. AA por teste automatizado |
| 15 | Um foco por tela | ok: pergunta/palco na sessão, lista no índice, total no resultado |

### Matriz de verificação (build web, Chromium)

| Configuração | Resultado |
|---|---|
| 360×640, claro e escuro | ok em todas as telas |
| Fonte 1,5× e 2× (simulada) | ok depois das correções abaixo; conteúdo longo rola |
| Tablet 800×1280 e tela larga 1280×800 | ok: coluna de conteúdo limitada a 560 dp e centrada |
| Reduzir movimento | ok: revelação instantânea, fade de 150 ms |

Correções feitas nesta etapa: nome do jogo quebrando no meio da palavra no índice com fonte grande (nível e melhor resultado foram para linha própria); Ficha empurrando o botão fechar para fora da tela; rótulos de mapa escalando com a fonte (texto de SVG não acompanha a fonte do sistema, então usa `svgFont` fixo); sessão agora rola quando o texto cresce; coluna máxima de 560 dp.

### O que só um aparelho real confirma

Haptics, springs nativos, MMKV, fonte do sistema de verdade (a simulação multiplica a escala dos tokens), gesto da régua com o dedo, e o ícone adaptativo nas máscaras de cada fabricante.

## Jogo Distâncias: decisões de tela (passo 6)

- Fluxo fixo depois de responder, uma coisa por vez, ≤ 1,8 s: (1) mapa ou instrumento mostra o real, (2) contador rola (spring amortecido, ~700 ms), (3) régua de erro com a frase do erro, (4) nota de contexto e "Próxima". Toque na metade inferior pula; um segundo toque avança. Com "reduzir movimento": tudo junto, fade de 150 ms, contador sem rolagem. O espaço de cada etapa fica reservado desde o início (nada pula de lugar).
- A cota da régua de erro é a própria frase de feedback ("Errou por 212 km (17%)." / "Na mosca: 4% de diferença.").
- No nível 3 a `Regua` já mostra os dois marcadores (palpite vazado, real cheio `mark`), então no lugar da régua de erro fica só a frase.
- Teclado: a unidade fica numa tecla fixa visível (não responde ao toque) e "Responder" ocupa o resto da coluna da direita.
- Rótulos de cidade no mapa: 12 sp fixos; a posição (esquerda/direita, acima/abaixo) é escolhida testando combinações sem sobreposição nem corte. O SVG usa toda a largura do palco para dar folga lateral aos rótulos.
- Alternativas de distância nunca passam de 6.000 km (acima do maior trecho possível, entregariam a resposta).
- Tema escuro: o contorno dos estados (`rule`) fica discreto sobre `paperRaised`; segue a especificação de tokens.

## Refinamento editorial (v2)

A simplicidade é a decisão, não a falta dela: cada tela se organiza em torno de uma intenção, e o vazio separa o que se pergunta do que se responde.

### Papéis tipográficos (`Texto`)

| Papel | Uso | Spec |
|---|---|---|
| display | nome de tela, enunciado curto (≤ 26 caracteres) | 800 · 40 · entrelinha 1,08 · tracking −0,8 |
| titulo | enunciado longo, nomes no índice | 800 · 28 · 1,12 · −0,4 |
| pergunta | nome de linha, mensagem de progressão | 800 · 20 · 1,2 |
| destaque | rótulo forte de linha | 800 · 14 |
| corpo | texto corrido | 600 · 16 · 1,4 |
| rotulo | legenda em caixa alta | 600 · 12 · tracking 1 |

Número com unidade é sempre Mono, inclusive nas alternativas. A exceção é a placa de Distâncias, que imita sinalização de estrada.

### Filetes em vez de caixas

- **Filete ink 1,5dp**: abre um grupo (lista de jogos, tabela de níveis, seções do perfil, linha de resposta).
- **Filete hairline `rule`**: separa itens do grupo e colunas de tabela de números.
- **Caixas** só onde algo é instrumento ou alvo: teclado (uma grade riscada única), alternativas, régua, Marco. Nenhum card de conteúdo.

### Estados (mesmos códigos em todo o app)

| Estado | Medidor (home) | Tabela de níveis | Faixa de rodadas |
|---|---|---|---|
| Concluído | casa cheia no acento | barra de 4dp no acento + melhor | segmento no acento; 100 pts ganha traço `mark` |
| Atual | contorno ink | barra ink + "A jogar" | segmento ink |
| Bloqueado / por vir | contorno `rule` | texto `inkMuted` + "Bloqueado" | segmento `rule` |

Pressionado: linhas ganham `paperRaised`; alternativas e teclas invertem (acento ou ink). Selecionado (tema, categoria): preenchimento ink, texto `paper`.

### Arquitetura das telas

- **Índice (home)**: título, uma linha de leitura (como o caderno funciona ou onde o jogador está), jogos numerados com número no acento, melhor resultado à direita como número de página, medidor de níveis na linha de base. Perfil é um quadrado no canto, porque é secundário.
- **Ficha do jogo**: carimbo de cor, nome, descrição, tabela Sessões / Melhor / Erro médio (só depois de jogar), categoria (Preço), tabela de níveis com o modo de resposta de cada um e o critério de liberação. "Jogar N*x*" fica fixo embaixo, no alcance do polegar.
- **Sessão**: cabeçalho de uma linha (fechar, jogo · nível, rodada, pontos) e faixa de 10 segmentos. Enunciado no topo; dados de apoio (referência, medidas) ancorados na base do palco, sobre um filete; resposta embaixo. "Próxima" ocupa o lugar de "Responder".
- **Leitura da estimativa**: legenda + valor grande sobre filete ink, como a linha de resposta de um formulário. Em minutos, mostra a conversão ("= 2 h 15 min").
- **Feedback**: real (contador) e pontos da rodada lado a lado; régua de erro com marcadores rotulados ("real", "você"). Erro acima do dobro aparece em vezes ("3,2× o real"), não em porcentagem.
- **Resultado**: total grande e progressão no Marco; colunas das 10 rodadas (ritmo da sessão); erro médio e na mosca em tabela; tendência; itens que voltam. Uma ação principal e duas secundárias lado a lado.

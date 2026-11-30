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

## Checagem anti-"vibecodado" (style tile)

| # | Regra | Estado |
|---|---|---|
| 1 | Nada de hex/tamanho/raio/espaço fora de `src/theme/` | ok, imposto por `lint-design`. Geometria interna de SVG (coordenadas de instrumentos) usa números literais por ser desenho, não token |
| 2 | Um acento por tela + `mark` | ok. Na amostra de cores aparecem os 6 acentos, só como swatches, exceção declarada no título da seção |
| 3 | Sem gradiente/sombra/blur/glow | ok, imposto por lint |
| 4 | Só raios 0 e 4 | ok |
| 5 | Sem card dentro de card | ok |
| 6 | Sem ícone em quadradinho/círculo acima de título | ok. O pictograma da Ficha é um bloco de acento do carimbo, não um ícone solto |
| 7 | Sem anel, confete, troféu, estrela, mascote | ok |
| 8 | Só Overpass, Overpass Mono, Source Serif 4 | ok, imposto por lint |
| 9 | Número com unidade em Mono tabular, formato BR | ok. Corrigido bug em que `formatNumber` removia zeros de inteiros (10 virava "1"); coberto por teste |
| 10 | Máx. 2 pesos por tela | ok (600 e 800) |
| 11 | Índice de caderno na tela inicial | ok: linhas com pictograma, nome, nível e melhor resultado, separadas por filetes; sem acento (o acento só aparece dentro da ficha) |
| 12 | Sem skeleton/shimmer | ok |
| 13 | Dados reais | ok (Chapecó SC, 1.284 km, 50 L / 200 ml) |
| 14 | Alvos ≥ 48dp e AA nos dois temas | AA ok por teste automatizado. Alvos: botões 56dp, teclas 56dp. Os botões da amostra de fichas ficaram com ≥ 56dp |
| 15 | Um foco por tela | ok (style tile é catálogo, sem foco único por natureza) |

Limitações desta etapa: as capturas vêm de um build web (Chromium) porque não há emulador Android neste ambiente. Os instrumentos do tile são estáticos; o arrasto entra com o jogo. O comportamento nativo (haptics, springs) ainda não foi visto num aparelho.

## Jogo Distâncias: decisões de tela (passo 6)

- Fluxo fixo depois de responder, uma coisa por vez, ≤ 1,8 s: (1) mapa ou instrumento mostra o real, (2) contador rola (spring amortecido, ~700 ms), (3) régua de erro com a frase do erro, (4) nota de contexto e "Próxima". Toque na metade inferior pula; um segundo toque avança. Com "reduzir movimento": tudo junto, fade de 150 ms, contador sem rolagem. O espaço de cada etapa fica reservado desde o início (nada pula de lugar).
- A cota da régua de erro é a própria frase de feedback ("Errou por 212 km (17%)." / "Na mosca: 4% de diferença.").
- No nível 3 a `Regua` já mostra os dois marcadores (palpite vazado, real cheio `mark`), então no lugar da régua de erro fica só a frase.
- Teclado: a unidade fica numa tecla fixa visível (não responde ao toque) e "Responder" ocupa o resto da coluna da direita.
- Rótulos de cidade no mapa: 12 sp fixos; a posição (esquerda/direita, acima/abaixo) é escolhida testando combinações sem sobreposição nem corte. O SVG usa toda a largura do palco para dar folga lateral aos rótulos.
- Alternativas de distância nunca passam de 6.000 km (acima do maior trecho possível, entregariam a resposta).
- Tema escuro: o contorno dos estados (`rule`) fica discreto sobre `paperRaised`; segue a especificação de tokens.

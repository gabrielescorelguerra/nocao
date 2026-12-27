import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { accents, font, screenMargin, size, space, ThemeProvider, useColumnWidth, useTheme, type AccentId } from '@/theme';
import { Botao } from '@/components/Botao';
import { Dias } from '@/components/Dias';
import { MapaNuvem } from '@/components/MapaDeErro';
import { Secao, Tela } from '@/components/Tela';
import { Texto } from '@/components/Texto';
import { useHoje } from '@/hooks/useHoje';
import { diasDoMes, doMes, mesAnterior, resumo, sequencia } from '@/engine/diario';
import { nocao, tendenciaTexto } from '@/engine/feedback';
import { posicaoSessao } from '@/engine/mapa';
import { useDiario } from '@/engine/store';
import { games } from '@/games/registry';
import { mesCurto } from '@/units/datas';

/** Barra do erro: cheia = 60% ou mais. Mais curta é melhor, como a distância até o cume. */
const CHEIA = 0.6;

function Progresso() {
  const t = useTheme();
  const w = useColumnWidth() - 2 * screenMargin;
  const diario = useDiario();
  const hoje = useHoje();
  const mes = hoje.slice(0, 7);
  const lista = diasDoMes(mes);
  const dias = diario.dias();
  const todos = diario.registros();
  const doMesAtual = doMes(todos, mes);
  const agora = resumo(doMesAtual, Infinity), antes = resumo(doMes(todos, mesAnterior(mes)), Infinity);
  const seq = sequencia(dias, hoje);
  const mono = { fontFamily: font.monoBold, fontSize: size.s14 };
  const porJogo = games.map((g) => ({ g, r: resumo(diario.registros(g.id)) })).filter((x) => x.r).sort((a, b) => a.r!.erro - b.r!.erro);

  return (
    <Tela titulo="Progresso" canto={<Texto variant="rotulo" muted>{mesCurto(mes)}</Texto>}>
      <Secao titulo="Os dias" dado={<Texto variant="corpo" muted style={{ fontSize: size.s14 }}><Text style={{ fontFamily: font.sansBold, color: t.ink }}>{lista.filter((d) => dias[d]).length}</Text>{` de ${Number(hoje.slice(8))}`}</Texto>}>
        <Dias lista={lista} dias={dias} hoje={hoje} width={w} />
        {seq > 1 ? <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>{`${seq} dias seguidos.`}</Texto> : null}
      </Secao>

      {agora ? (
        <Secao titulo="Mapa do mês" dado={<Text style={[mono, { color: t.summit }]}>{antes ? `${nocao(antes.erro)} → ${nocao(agora.erro)}` : nocao(agora.erro)}</Text>}>
          <MapaNuvem width={w} height={Math.round(Math.min(260, w * 0.68))} vies={agora.vies} rotulo={`Sessões do mês no mapa. ${tendenciaTexto(agora.vies).titulo}`}
            pontos={doMesAtual.slice(-40).map((r, i) => ({ ...posicaoSessao(r.erro, r.vies, `${r.at}${r.jogo}${i}`), cor: accents[r.jogo as AccentId][t.scheme] }))} />
          <Texto variant="corpo" muted style={{ fontSize: size.s14, lineHeight: Math.round(size.s14 * 1.45) }}>Cada ponto é um jogo em uma sessão. Quanto mais perto do cume, menor o erro.</Texto>
        </Secao>
      ) : (
        <View style={{ gap: space.s4 }}>
          <Texto variant="corpo" muted>Nenhuma sessão neste mês. Cada treino marca o dia e põe um ponto no mapa.</Texto>
          <Botao rotulo="Treino do dia" detalhe="10 rodadas" onPress={() => router.replace('/treino')} />
        </View>
      )}

      {porJogo.length ? (
        <Secao titulo="Por jogo" dado="erro médio">
          {porJogo.map(({ g, r }) => (
            <View key={g.id} accessible accessibilityLabel={`${g.nome}, erro médio ${nocao(r!.erro)}`} style={{ flexDirection: 'row', alignItems: 'center', gap: space.s3 }}>
              <Texto variant="destaque" style={{ width: size.s14 * 6.5 }}>{g.nome}</Texto>
              <View style={{ flex: 1, height: 6, backgroundColor: t.tonal }}>
                <View style={{ width: `${Math.max(4, Math.min(100, (r!.erro / CHEIA) * 100))}%`, height: 6, backgroundColor: accents[g.id][t.scheme] }} />
              </View>
              <Text style={[mono, { minWidth: size.s14 * 3, textAlign: 'right', color: t.ink, fontVariant: ['tabular-nums'] }]}>{nocao(r!.erro)}</Text>
            </View>
          ))}
        </Secao>
      ) : null}
    </Tela>
  );
}

export default function ProgressoRoute() {
  return <ThemeProvider accent="distancias"><Progresso /></ThemeProvider>;
}

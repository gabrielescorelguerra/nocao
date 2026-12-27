# Noção

Jogos de estimativa: distâncias, áreas, contagens, durações e preços. O design está em `DESIGN.md`.

## Desenvolvimento

```bash
npm ci
npm run lint && npm test
npx expo prebuild --platform android   # gera android/ (ignorado no git)
```

`react-native-mmkv` é nativo: use um development build, não o Expo Go.

## APK (GitHub Actions, sem EAS)

- **Push na `main`**: cria a Release `build-<run>` com `nocao-build-<run>.apk` em **Assets**. É isso que a loja de apps lê (ela pega a release mais recente com `.apk` e ignora rascunhos).
- **PRs**: só o APK de teste em **Actions → execução → Artifacts → nocao-apk** (não publica Release).
- **Tag `v*`** (opcional, ex.: `v0.1.0`): Release com esse nome.
- `versionCode` = `github.run_number` (sempre cresce). `versionName` = nome da tag da Release (`build-<run>`, ou a tag `v*` sem o `v`): a loja compara os dois para oferecer "Atualizar".
- Repositório privado: a loja precisa de um token do GitHub (menu ⋮ da loja).

### Assinatura

Gere a keystore uma vez e guarde-a fora do repositório:

```bash
keytool -genkeypair -v -keystore nocao-release.keystore -alias nocao \
  -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 nocao-release.keystore   # macOS: base64 -i nocao-release.keystore
```

Cadastre em **Settings → Secrets and variables → Actions**: `ANDROID_KEYSTORE_BASE64`
(saída do base64), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
Sem os secrets (forks, PRs), o APK sai assinado com a chave de debug. Veja `plugins/with-release-signing.js`.

**Atualização por cima exige sempre a mesma chave.** Cadastre os secrets antes de instalar pela loja: se você instalar um APK assinado com a chave de debug e depois passar à chave de release, o Android recusa a atualização e é preciso desinstalar uma vez.

## Dados do jogo Distâncias

Gerados por scripts e versionados em `assets/data/distancias/`. O app nunca chama API em runtime.

```bash
npm run data:cities    # cities.json: ~150 cidades curadas (kelvins/municipios-brasileiros, MIT)
npm run data:states    # states.json: 27 UFs simplificadas (mapshaper) e projetadas em paths SVG
npm run data:routes    # pairs.json: ~600 pares com rota por estrada (OSRM)
```

- A lista curada e os tiers ficam em `scripts/data/curated.ts` (tier 1 = capitais, 2 = grandes, 3 = médias/regionais). O build falha se um nome não casar com o dataset.
- Projeção fixa (equiretangular, paralelo-padrão em −14°, viewBox 1000 de largura) em `scripts/lib/projection.ts`. Cidades e rotas já saem projetadas.
- Malha dos estados: derivada do IBGE, via `giuliano-macedo/geodata-br-states` (a API do IBGE pode não estar acessível). Simplificação de 1,5% com `mapshaper keep-shapes`.
- Rotas: por padrão o servidor demo `router.project-osrm.org`, com no máximo 1 requisição por segundo e só no build. Respostas ficam em `scripts/.cache/` (ignorado no git), então o script é retomável. Para um OSRM local (Docker + extrato do Brasil da Geofabrik): `OSRM_URL=http://localhost:5000 npm run data:routes`.
- Atrás de proxy (CI, containers) o `fetch` do Node só o respeita com `NODE_USE_ENV_PROXY=1`; o script `data:routes` já define isso.
- O sorteio é determinístico (semente fixa), então a mesma entrada gera o mesmo `pairs.json`.

## Ícone

Os ícones (`assets/icon.png`, `android-icon-*.png`, `splash-icon.png`, `favicon.png`) saem de `scripts/build-icons.ts` com as cores do tema: `npm run icons`. Desenho: curvas de nível em âmbar em volta de um cume aceso, com a mesma curva do app (`src/components/blob.ts`), sobre o `paper` escuro. A splash usa a cor `paper` de cada tema.

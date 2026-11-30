# Noção

Coleção de jogos de estimativa. Primeiro jogo: Distâncias do Brasil.

## Desenvolvimento

```bash
npm ci
npm run lint && npm test
npx expo prebuild --platform android   # gera android/ (ignorado no git)
```

`react-native-mmkv` é nativo: use um development build, não o Expo Go.

## APK (GitHub Actions, sem EAS)

- Push na `main` e PRs: APK de teste. Baixe em **Actions → execução → Artifacts → nocao-apk**.
- Tag `v*` (ex.: `v0.1.0`): APK de release anexado em **Releases**.
- `versionCode` = `github.run_number`; `versionName` = tag sem o `v`.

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

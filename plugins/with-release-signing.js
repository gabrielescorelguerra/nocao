// Config plugin: assinatura de release lida de variáveis de ambiente (nunca do repositório).
// Sem NOCAO_KEYSTORE_PATH (ex.: fork sem secrets) o release é assinado com a chave de debug.
const { withAppBuildGradle } = require('expo/config-plugins');

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let src = cfg.modResults.contents;
    if (src.includes('NOCAO_KEYSTORE_PATH')) return cfg;
    const releaseCfg = `
        release {
            if (System.getenv("NOCAO_KEYSTORE_PATH")) {
                storeFile file(System.getenv("NOCAO_KEYSTORE_PATH"))
                storePassword System.getenv("NOCAO_KEYSTORE_PASSWORD")
                keyAlias System.getenv("NOCAO_KEY_ALIAS")
                keyPassword System.getenv("NOCAO_KEY_PASSWORD")
            } else {
                storeFile file('debug.keystore')
                storePassword 'android'
                keyAlias 'androiddebugkey'
                keyPassword 'android'
            }
        }`;
    // Insere o signingConfig "release" dentro de signingConfigs { ... }
    src = src.replace(/signingConfigs\s*\{/, (m) => m + releaseCfg);
    // buildTypes.release deve usar o signingConfig release (o template usa debug)
    src = src.replace(
      /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
      '$1signingConfig signingConfigs.release'
    );
    cfg.modResults.contents = src;
    return cfg;
  });
};

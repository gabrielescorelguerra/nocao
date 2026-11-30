import type { ExpoConfig } from 'expo/config';

// versionCode/versionName vêm do CI (github.run_number e tag); localmente caem em 1 / 0.0.0.
const versionCode = Number(process.env.NOCAO_VERSION_CODE ?? 1);
const version = process.env.NOCAO_VERSION_NAME ?? '0.0.0';

const config: ExpoConfig = {
  name: 'Noção',
  slug: 'nocao',
  scheme: 'nocao',
  version,
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  icon: './assets/icon.png',
  android: {
    package: 'br.nocao.app',
    versionCode,
    adaptiveIcon: {
      backgroundColor: '#F2EDE1',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  plugins: ['expo-router', './plugins/with-release-signing'],
  experiments: { typedRoutes: true },
};

export default config;

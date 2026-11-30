import type { ExpoConfig } from 'expo/config';
// O carregador de config do Expo não resolve imports de src/: as cores espelham src/theme/colors.ts
// (o teste app.config.test.ts garante que não divergem).
export const splashColors = { light: '#F2EDE1', dark: '#16181A' } as const;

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
      backgroundColor: splashColors.light,
      backgroundImage: './assets/android-icon-background.png',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    ['expo-splash-screen', { image: './assets/splash-icon.png', imageWidth: 200, backgroundColor: splashColors.light, dark: { image: './assets/splash-icon.png', backgroundColor: splashColors.dark } }],
    './plugins/with-release-signing',
  ],
  experiments: { typedRoutes: true },
};

export default config;

import { ExpoConfig, ConfigContext } from 'expo/config';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default ({ config }: ConfigContext): ExpoConfig => ({
  // Re-export all static fields from app.json
  name: 'Tradie Quote AI',
  slug: 'tradie-quote-ai',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  splash: {
    backgroundColor: '#FAFAFA',
  },
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.tradiequoteai.app',
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#FAFAFA',
    },
    package: 'com.tradiequoteai.app',
  },
  web: {
    favicon: './assets/favicon.png',
  },
  extra: {
    // API_URL: base URL for the Tradie Quote AI backend API server (e.g. http://localhost:3000)
    apiUrl: process.env.API_URL ?? '',
  },
});

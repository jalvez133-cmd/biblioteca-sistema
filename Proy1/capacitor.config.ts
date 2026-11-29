import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'Proy1',
  webDir: 'www',
  server: { cleartext: true },
  android: { allowMixedContent: true },
  plugins: { CapacitorHttp: { enabled: true } }
};

export default config;

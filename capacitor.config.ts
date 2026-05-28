import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.homemaster.app',
  appName: 'HomeMaster',
  webDir: 'dist',
  // No server.url — uses local dist folder (offline, native)
  plugins: {
    Filesystem: {
      iosDatabaseLocation: 'default'
    }
  }
};

export default config;

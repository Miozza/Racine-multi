import type { PlaywrightTestConfig } from '@playwright/test';

const config: PlaywrightTestConfig = {
  testDir: './tests',
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  // Racine n'a pas de build : un serveur de fichiers suffit. Un serveur déjà
  // ouvert sur 8080 (npm run serve) est réutilisé.
  webServer: {
    command: 'npx http-server . -p 8080 -c-1 --silent',
    url: 'http://localhost:8080/index.html',
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL: 'http://localhost:8080',
    headless: true,
    viewport: { width: 1280, height: 800 },
    actionTimeout: 5_000,
    ignoreHTTPSErrors: true,
    // Chromium déjà installé ailleurs (poste sans téléchargement possible).
    launchOptions: process.env.RACINE_CHROMIUM
      ? { executablePath: process.env.RACINE_CHROMIUM }
      : {},
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
  ],
};

export default config;

// End-to-end tests for appsbylatchmanan.github.io.
// Run on a Mac:  cd tests && npm install && npx playwright install chromium && npm test
const { defineConfig, devices } = require('@playwright/test');

const launchOptions = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'report' }]],
  use: { baseURL: 'http://127.0.0.1:8765', launchOptions },
  webServer: {
    // Serves the site folder exactly as GitHub Pages would (static files only).
    command: 'python3 -m http.server 8765 --bind 127.0.0.1 --directory ..',
    url: 'http://127.0.0.1:8765/',
    reuseExistingServer: true,
  },
  projects: [
    { name: 'desktop-light', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, colorScheme: 'light' } },
    { name: 'desktop-dark', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, colorScheme: 'dark' } },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, colorScheme: 'light' } },
    { name: 'phone-dark', use: { ...devices['Pixel 7'], viewport: { width: 375, height: 812 }, colorScheme: 'dark' } },
  ],
});

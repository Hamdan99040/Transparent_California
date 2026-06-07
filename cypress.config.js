// ============================================================
//  cypress.config.js
//  Main Cypress configuration
// ============================================================

const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    // ── Base URL ─────────────────────────────────────────────
    baseUrl: 'https://transcal.datazoro.com',

    // ── Timeouts ─────────────────────────────────────────────
    pageLoadTimeout    : 120000,   // 2 min for slow pages
    defaultCommandTimeout: 10000,  // 10s for DOM queries
    responseTimeout    : 60000,    // 1 min for network

    // ── Retries ──────────────────────────────────────────────
    retries: {
      runMode : 2,  // retry twice in CI
      openMode: 1,  // retry once in interactive
    },

    // ── Viewport ─────────────────────────────────────────────
    viewportWidth : 1440,
    viewportHeight: 900,

    // ── Screenshots & Video ───────────────────────────────────
    screenshotOnRunFailure: true,
    video                 : false,   // turn on for CI: true

    // ── Support file ─────────────────────────────────────────
   supportFile: 'cypress/support/e2e.js',

    // ── Spec pattern ─────────────────────────────────────────
    specPattern: 'cypress/e2e/**/*.cy.js',

    // ── Environment variables ─────────────────────────────────
    env: {
      // Admin credentials
      ADMIN_EMAIL   : 'admin@transparentcalifornia.com',
      ADMIN_PASSWORD: 'admin123456',

      // Org creator email used in forms
      ORG_EMAIL: 'needmorecoffee99040@gmail.com',
    },

    setupNodeEvents(on, config) {
      // Force IPv4 to avoid ETIMEDOUT on IPv6 networks
      const dns = require('dns')
      dns.setDefaultResultOrder('ipv4first')
      return config
    },
  },
})
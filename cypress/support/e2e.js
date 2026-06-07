// ============================================================
//  cypress/support/e2e.js
//  Support entry point — loads all custom commands
//  Uses require() for compatibility with all Cypress versions
// ============================================================

require('./commands')

// Suppress app-level errors that are not related to our tests
Cypress.on('uncaught:exception', (err) => {
  const ignoreMessages = [
    'ResizeObserver loop',
    'ChunkLoadError',
    'Loading chunk',
    'hydration',
    'Non-Error promise rejection',
  ]
  return !ignoreMessages.some((msg) => err.message.includes(msg))
})
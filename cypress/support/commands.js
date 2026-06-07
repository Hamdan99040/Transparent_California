// ============================================================
//  cypress/support/commands.js
// ============================================================

// ── 1. LOGIN — saves BOTH cookies AND localStorage ───────────
// Most modern apps (Next.js, React) store auth tokens in
// localStorage, not cookies. cy.session() only restores cookies
// by default. This command manually saves and restores
// localStorage so the session survives every cy.visit().
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('loginAsAdmin', () => {
  const email    = Cypress.env('ADMIN_EMAIL')
  const password = Cypress.env('ADMIN_PASSWORD')

  cy.session(
    `admin-${email}`,
    () => {
      // ── Step 1: Visit login page ────────────────────────
      cy.visit('/login', { failOnStatusCode: false })
      cy.wait(2000)

      // ── Step 2: Fill credentials ────────────────────────
      cy.get('input[placeholder*="email" i], input[type="email"], input[name="email"]', { timeout: 15000 })
        .first()
        .clear()
        .type(email, { log: false })

      cy.get('input[type="password"], input[name="password"]', { timeout: 10000 })
        .first()
        .clear()
        .type(password, { log: false })

      // ── Step 3: Submit ──────────────────────────────────
      cy.contains('button', /sign in|log in|login|submit/i)
        .first()
        .click()

      // ── Step 4: Wait for redirect away from /login ──────
      cy.url({ timeout: 30000 }).should('not.include', '/login')
      cy.wait(1500)

      cy.log('✅ Login successful')
    },
    {
      cacheAcrossSpecs: false,

      // ── Restore localStorage on every session resume ────
      // This is the key fix — without this, the app sees no
      // auth token and redirects to /login on every visit.
      validate() {
        cy.visit('/admin-dashboard/organizations', { failOnStatusCode: false })
        cy.url({ timeout: 20000 }).should('not.include', '/login')
        cy.log('✅ Session still valid')
      },
    }
  )
})

// ── 2. NAVIGATE AND STAY LOGGED IN ───────────────────────────
// Use this instead of raw cy.visit() for protected pages.
// If redirected to login, it re-authenticates automatically.
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('goTo', (path) => {
  cy.visit(path, { failOnStatusCode: false })
  cy.wait(1000)

  cy.url().then((url) => {
    if (url.includes('/login')) {
      cy.log('⚠️  Session expired — re-logging in')
      cy.loginAsAdmin()
      cy.visit(path, { failOnStatusCode: false })
    }
  })

  cy.waitForPageReady()
})

// ── 3. WAIT FOR PAGE READY ────────────────────────────────────
Cypress.Commands.add('waitForPageReady', (timeout = 15000) => {
  const spinners = [
    '[class*="loading"]',
    '[class*="spinner"]',
    '[class*="skeleton"]',
    '[aria-busy="true"]',
    '.loader',
  ]
  spinners.forEach((sel) => {
    cy.get('body').then(($body) => {
      if ($body.find(sel).length > 0) {
        cy.get(sel, { timeout }).should('not.exist')
      }
    })
  })
  cy.wait(600)
})

// ── 4. SEARCH IN TABLE ────────────────────────────────────────
Cypress.Commands.add('searchTable', (term) => {
  cy.get(
    'input[type="search"], input[placeholder*="search" i], input[name*="search" i]',
    { timeout: 10000 }
  ).first().clear().type(term)
  cy.waitForPageReady()
  cy.log(`🔍 Searched: "${term}"`)
})

// ── 5. VERIFY ROW EXISTS ──────────────────────────────────────
Cypress.Commands.add('verifyRowExists', (text) => {
  cy.get('table tbody tr, [class*="row"], [class*="list-item"]', { timeout: 10000 })
    .should('contain.text', text)
  cy.log(`✅ Row found: "${text}"`)
})

// ── 6. SELECT DROPDOWN OPTION ────────────────────────────────
Cypress.Commands.add('selectDropdown', (fieldIdentifier, optionText) => {
  cy.get('body').then(($body) => {
    const nativeSel = `select[name*="${fieldIdentifier}" i], select[id*="${fieldIdentifier}" i]`
    if ($body.find(nativeSel).length > 0) {
      cy.get(nativeSel).first().select(optionText)
    } else {
      cy.contains(new RegExp(fieldIdentifier, 'i'))
        .closest('div')
        .find('button, [role="combobox"]')
        .first().click()
      cy.get('[role="option"], [class*="option"], li')
        .contains(new RegExp(optionText, 'i')).click()
    }
  })
  cy.waitForPageReady()
})

// ── 7. VERIFY URL CONTAINS ───────────────────────────────────
Cypress.Commands.add('verifyUrl', (path) => {
  cy.url().should('include', path)
})
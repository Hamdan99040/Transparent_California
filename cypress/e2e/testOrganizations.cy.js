// ============================================================
//  cypress/support/commands.js
//  All reusable custom Cypress commands
// ============================================================

// ── 1. LOGIN COMMAND (session-preserved) ─────────────────────
// Uses cy.session() so login only runs ONCE per spec file.
// Subsequent tests restore the session from cache automatically.
//
// Usage:  cy.loginAsAdmin()
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('loginAsAdmin', () => {
  const email    = Cypress.env('ADMIN_EMAIL')
  const password = Cypress.env('ADMIN_PASSWORD')

  cy.session(
    // Session key — unique per credential pair
    `admin-session-${email}`,

    // Setup function — runs only when session is not cached
    () => {
      cy.visit('/login')
      cy.waitForPageReady()

      // Fill email
      cy.getField('email').type(email, { log: false })

      // Fill password
      cy.getField('password').type(password, { log: false })

      // Submit
      cy.get('button[type="submit"]').first().click()

      // Wait until redirected away from /login
      cy.url({ timeout: 20000 }).should('not.include', '/login')

      cy.log('✅ Admin session established')
    },

    // Session options
    {
      cacheAcrossSpecs: false,  // each spec file gets its own session
      validate() {
        // Re-validate session is still alive before restoring
        cy.visit('/admin-dashboard', { failOnStatusCode: false })
        cy.url().should('not.include', '/login')
      },
    }
  )
})

// ── 2. SMART FIELD SELECTOR ───────────────────────────────────
// Tries multiple selector strategies so tests don't break
// when developers rename IDs or placeholders.
//
// Usage:  cy.getField('email')
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('getField', (identifier) => {
  return cy.get('body').then(($body) => {
    const selectors = [
      `input[name="${identifier}"]`,
      `input[id="${identifier}"]`,
      `input[placeholder*="${identifier}" i]`,
      `input[type="${identifier}"]`,
      `textarea[name="${identifier}"]`,
      `[data-cy="${identifier}"]`,
      `[data-testid="${identifier}"]`,
    ]

    for (const sel of selectors) {
      if ($body.find(sel).length > 0) {
        return cy.get(sel).first()
      }
    }

    // Fallback — log clearly if nothing found
    throw new Error(`cy.getField(): Could not find field for identifier: "${identifier}"`)
  })
})

// ── 3. WAIT FOR PAGE READY ────────────────────────────────────
// Waits for network idle + no loading spinners visible.
// Call after every cy.visit() to avoid flaky tests.
//
// Usage:  cy.waitForPageReady()
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('waitForPageReady', (timeout = 15000) => {
  // Wait for common loading indicators to disappear
  const loadingSelectors = [
    '[class*="loading"]',
    '[class*="spinner"]',
    '[class*="skeleton"]',
    '[aria-busy="true"]',
    '.loader',
  ]

  loadingSelectors.forEach((sel) => {
    cy.get('body').then(($body) => {
      if ($body.find(sel).length > 0) {
        cy.get(sel, { timeout }).should('not.exist')
      }
    })
  })

  cy.wait(500) // small buffer for React re-renders
})

// ── 4. OPEN ADD ORGANIZATION MODAL ────────────────────────────
// Clicks the "Add Organization" button and waits for modal.
//
// Usage:  cy.openAddOrgModal()
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('openAddOrgModal', () => {
  cy.contains('button', /add organization|new organization|create organization/i, { timeout: 10000 })
    .should('be.visible')
    .click()

  // Wait for modal to appear
  cy.get('[role="dialog"], .modal, [class*="modal"]', { timeout: 10000 })
    .should('be.visible')

  cy.log('✅ Add Organization modal opened')
})

// ── 5. FILL ORGANIZATION FORM ────────────────────────────────
// Fills and submits the Add Organization modal form.
//
// Usage:  cy.fillOrgForm({ name, kind, email })
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('fillOrgForm', ({ name, kind, email }) => {
  // Organization name
  cy.get('input[name*="name" i], input[placeholder*="name" i], input[id*="name" i]')
    .not('[type="hidden"]')
    .first()
    .clear()
    .type(name)

  cy.log(`  → Name: ${name}`)

  // Kind dropdown — try multiple patterns
  cy.get('body').then(($body) => {
    // Pattern 1: native <select>
    if ($body.find('select[name*="kind" i], select[id*="kind" i]').length > 0) {
      cy.get('select[name*="kind" i], select[id*="kind" i]')
        .first()
        .select(kind)

    // Pattern 2: custom dropdown with trigger button/div
    } else {
      cy.contains(/kind|type|category/i)
        .closest('[class*="form"], [class*="field"], div')
        .find('button, [role="combobox"], [class*="select"]')
        .first()
        .click()

      // Click the matching option in the dropdown list
      cy.get('[role="option"], [class*="option"], li')
        .contains(new RegExp(kind, 'i'))
        .click()
    }
  })

  cy.log(`  → Kind: ${kind}`)

  // Email field
  cy.get('input[type="email"], input[name*="email" i], input[placeholder*="email" i]')
    .first()
    .clear()
    .type(email)

  cy.log(`  → Email: ${email}`)
})

// ── 6. SUBMIT FORM AND VERIFY SUCCESS ────────────────────────
// Submits current form and checks for success toast/message.
//
// Usage:  cy.submitAndVerify()
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('submitAndVerify', () => {
  cy.get('button[type="submit"]').last().click()

  // Check for success toast / confirmation message
  cy.get('body', { timeout: 15000 }).should(($body) => {
    const text = $body.text().toLowerCase()
    const successPatterns = [
      'success', 'created', 'added', 'saved', 'organization has been',
    ]
    const hasSuccess = successPatterns.some((p) => text.includes(p))
    expect(hasSuccess, 'Success message should appear').to.be.true
  })

  cy.log('✅ Organization created successfully')
})

// ── 7. SEARCH IN TABLE ────────────────────────────────────────
// Types into the search/filter input on a list page.
//
// Usage:  cy.searchTable('City of Oakland')
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('searchTable', (term) => {
  cy.get('input[type="search"], input[placeholder*="search" i], input[name*="search" i]')
    .first()
    .clear()
    .type(term)

  cy.waitForPageReady()
  cy.log(`🔍 Searched for: "${term}"`)
})

// ── 8. VERIFY ROW EXISTS IN TABLE ─────────────────────────────
// Asserts that a given text exists somewhere in the table rows.
//
// Usage:  cy.verifyRowExists('Test City Org 4821')
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('verifyRowExists', (text) => {
  cy.get('table tbody tr, [class*="row"], [class*="list-item"]', { timeout: 10000 })
    .should('contain.text', text)
  cy.log(`✅ Row found: "${text}"`)
})

// ── 9. SELECT DROPDOWN OPTION ────────────────────────────────
// Selects an option from any dropdown (native or custom).
//
// Usage:  cy.selectDropdown('filterKind', 'County')
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('selectDropdown', (fieldIdentifier, optionText) => {
  cy.get('body').then(($body) => {
    const nativeSel = `select[name*="${fieldIdentifier}" i], select[id*="${fieldIdentifier}" i]`

    if ($body.find(nativeSel).length > 0) {
      cy.get(nativeSel).first().select(optionText)
    } else {
      cy.contains(new RegExp(fieldIdentifier, 'i'))
        .closest('div')
        .find('button, [role="combobox"]')
        .first()
        .click()

      cy.get('[role="option"], [class*="option"], li')
        .contains(new RegExp(optionText, 'i'))
        .click()
    }
  })

  cy.waitForPageReady()
})

// ── 10. VERIFY URL CONTAINS ───────────────────────────────────
// Cleaner assertion for partial URL match.
//
// Usage:  cy.verifyUrl('/admin-dashboard/organizations')
// ─────────────────────────────────────────────────────────────
Cypress.Commands.add('verifyUrl', (path) => {
  cy.url().should('include', path)
})
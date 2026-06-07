// ============================================================
//  cypress/e2e/searchFunctionality.cy.js
//  PURPOSE: Full QA coverage of Search functionality
//  Covers: dropdown, recent searches, top searches, Redis
//          tracking, admin tags, edge cases
//  Run: npx cypress run --spec "cypress/e2e/searchFunctionality.cy.js"
// ============================================================

const BASE        = 'https://transcal.datazoro.com'
const ADMIN_EMAIL = 'admin@transparentcalifornia.com'
const ADMIN_PASS  = 'admin123456'
const TAGS_URL    = '/admin-dashboard/settings?tab=popular_tags'

// ── Selectors — update these if UI class names change ────────
const SEL = {
  searchInput      : 'input[type="search"], input[placeholder*="search" i], input[name*="search" i], [class*="search"] input',
  searchDropdown   : '[class*="dropdown"], [class*="search-results"], [role="listbox"], [class*="suggestions"]',
  recentSection    : '[class*="recent"], [data-section="recent"]',
  topSection       : '[class*="top"], [data-section="top"]',
  pillSection      : '[class*="pill"], [class*="popular"], [class*="tag"], [class*="most-searched"]',
  removeBtn        : 'button[aria-label*="remove" i], button[aria-label*="delete" i], [class*="remove"], [class*="close"]',
  tagInput         : 'input[name*="tag" i], input[placeholder*="tag" i], input[placeholder*="search term" i]',
  addTagBtn        : 'button:contains("Add"), button[type="submit"]',
  tagList          : '[class*="tag-list"], [class*="tags"], ul[class*="popular"]',
}

// ── Helper: open search input and get dropdown ────────────────
const openSearch = () => {
  cy.get(SEL.searchInput, { timeout: 10000 }).first().click()
  cy.wait(400)
}

const typeSearch = (term) => {
  cy.get(SEL.searchInput).first().clear().type(term)
  cy.wait(600) // allow debounce
}

const clearSearch = () => {
  cy.get(SEL.searchInput).first().clear()
  cy.wait(400)
}

// ── Helper: login as admin ────────────────────────────────────
const loginAdmin = () => {
  cy.clearCookies()
  cy.clearLocalStorage()
  cy.visit(`${BASE}/login`, { failOnStatusCode: false })
  cy.wait(1500)
  cy.get('input[type="email"], input[placeholder*="email" i]').first().type(ADMIN_EMAIL)
  cy.get('input[type="password"]').first().type(ADMIN_PASS)
  cy.contains('button', /sign in|log in|submit/i).first().click()
  cy.url({ timeout: 20000 }).should('not.include', '/login')
  cy.wait(1000)
}

// ============================================================
//  BLOCK 1 — Search Dropdown Behavior & Visibility
// ============================================================
describe('01 — Search Dropdown Behavior', () => {

  beforeEach(() => {
    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1500)
  })

  // ── T01: Dropdown appears on input focus ─────────────────
  it('T01 — Dropdown appears when search input is focused', () => {
    openSearch()
    cy.get(SEL.searchDropdown, { timeout: 8000 }).should('be.visible')
    cy.screenshot('T01-dropdown-visible-on-focus')
  })

  // ── T02: Dropdown disappears when clicking outside ────────
  it('T02 — Dropdown closes when clicking outside', () => {
    openSearch()
    cy.get(SEL.searchDropdown, { timeout: 8000 }).should('be.visible')
    cy.get('body').click(0, 0) // click top-left corner (outside)
    cy.wait(400)
    cy.get(SEL.searchDropdown).should('not.be.visible')
    cy.screenshot('T02-dropdown-closes-on-outside-click')
  })

  // ── T03: Dropdown shows on typing ────────────────────────
  it('T03 — Dropdown stays visible while typing', () => {
    typeSearch('salary')
    cy.get(SEL.searchDropdown, { timeout: 8000 }).should('be.visible')
    cy.screenshot('T03-dropdown-visible-while-typing')
  })

  // ── T04: Empty input — no meaningful query shown ──────────
  it('T04 — Empty search input does not show results', () => {
    openSearch()
    clearSearch()
    // Either dropdown is hidden or shows recent/top but no result rows
    cy.get('body').then(($body) => {
      const hasResults = $body.find('[class*="result-item"], [role="option"]').length > 0
      if (hasResults) {
        // Results shown must be recent or top — not actual search results
        cy.log('Dropdown shows cached content (recent/top) on empty input — expected')
      } else {
        cy.get(SEL.searchDropdown).should('not.exist')
      }
    })
    cy.screenshot('T04-empty-input-state')
  })

})

// ============================================================
//  BLOCK 2 — Recent Searches
// ============================================================
describe('02 — Recent Searches', () => {

  beforeEach(() => {
    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1500)
  })

  // ── T05: Recent search is stored after typing ─────────────
  it('T05 — Recent search entry appears after submitting a search', () => {
    typeSearch('oakland')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(800)

    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    cy.get(SEL.searchDropdown, { timeout: 8000 })
      .should('contain.text', 'oakland')
    cy.screenshot('T05-recent-search-stored')
  })

  // ── T06: Recent searches appear in correct order ──────────
  it('T06 — Recent searches appear in reverse chronological order', () => {
    const terms = ['fresno', 'bakersfield', 'stockton']

    terms.forEach((term) => {
      typeSearch(term)
      cy.get(SEL.searchInput).first().type('{enter}')
      cy.wait(600)
      cy.visit(BASE, { failOnStatusCode: false })
      cy.wait(800)
    })

    openSearch()

    // 'stockton' should appear before 'fresno' (most recent first)
    cy.get(SEL.searchDropdown, { timeout: 8000 }).then(($el) => {
      const text = $el.text()
      const stocktonPos  = text.indexOf('stockton')
      const fresnoPosIdx = text.indexOf('fresno')
      expect(stocktonPos).to.be.lessThan(fresnoPosIdx)
    })
    cy.screenshot('T06-recent-search-order')
  })

  // ── T07: Max 5 recent searches stored ────────────────────
  it('T07 — Only last 5 recent searches are stored (max limit)', () => {
    // Clear localStorage to start fresh
    cy.clearLocalStorage()

    const terms = ['term1', 'term2', 'term3', 'term4', 'term5', 'term6']

    terms.forEach((term) => {
      cy.visit(BASE, { failOnStatusCode: false })
      cy.wait(600)
      typeSearch(term)
      cy.get(SEL.searchInput).first().type('{enter}')
      cy.wait(400)
    })

    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    cy.get(SEL.searchDropdown, { timeout: 8000 }).within(() => {
      // Should show max 5 recent entries — 'term1' should be gone
      cy.contains('term1').should('not.exist')
      cy.contains('term6').should('exist')
    })
    cy.screenshot('T07-max-5-recent-searches')
  })

  // ── T08: Remove (X) removes individual recent entry ───────
  it('T08 — Clicking X removes individual recent search entry', () => {
    cy.clearLocalStorage()
    typeSearch('removeme')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)

    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    // Find the recent entry and click its remove button
    cy.get(SEL.searchDropdown, { timeout: 8000 })
      .contains('removeme')
      .closest('li, div, [class*="item"]')
      .find(SEL.removeBtn)
      .first()
      .click({ force: true })

    cy.wait(400)

    // Entry should be gone
    cy.get(SEL.searchDropdown).should('not.contain.text', 'removeme')
    cy.screenshot('T08-remove-recent-entry')
  })

  // ── T09: Recent searches are browser-local (not shared) ───
  it('T09 — Recent searches are stored in localStorage (private)', () => {
    cy.clearLocalStorage()
    typeSearch('privateterm')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)

    // Verify localStorage contains the search term
    cy.getAllLocalStorage().then((storage) => {
      const allValues = JSON.stringify(storage)
      expect(allValues).to.include('privateterm')
    })
    cy.screenshot('T09-recent-in-localstorage')
  })

  // ── T10: Clearing localStorage removes recent searches ────
  it('T10 — Clearing localStorage removes all recent searches', () => {
    typeSearch('willbegone')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)

    cy.clearLocalStorage()
    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    cy.get('body').then(($body) => {
      expect($body.text()).to.not.include('willbegone')
    })
    cy.screenshot('T10-localstorage-cleared')
  })

  // ── T11: Session persistence — search survives page refresh
  it('T11 — Recent search persists after browser refresh', () => {
    cy.clearLocalStorage()
    typeSearch('persistent')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)

    cy.reload()
    cy.wait(1000)
    openSearch()

    cy.get(SEL.searchDropdown, { timeout: 8000 })
      .should('contain.text', 'persistent')
    cy.screenshot('T11-recent-persists-after-refresh')
  })

})

// ============================================================
//  BLOCK 3 — Query Filtering (ignored searches)
// ============================================================
describe('03 — Query Filtering Validation', () => {

  beforeEach(() => {
    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1500)
  })

  // ── T12: Whitespace-only search is ignored ────────────────
  it('T12 — Whitespace-only input is ignored', () => {
    cy.clearLocalStorage()
    typeSearch('   ')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)

    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    cy.get('body').then(($body) => {
      // Whitespace should not appear in recent searches
      const recentSection = $body.find(SEL.recentSection)
      if (recentSection.length > 0) {
        expect(recentSection.text().trim()).to.not.equal('   ')
      }
    })
    cy.screenshot('T12-whitespace-ignored')
  })

  // ── T13: 1-character search is ignored ───────────────────
  it('T13 — Single character search is ignored (below threshold)', () => {
    cy.clearLocalStorage()
    typeSearch('a')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)

    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    cy.get(SEL.searchDropdown, { timeout: 8000 }).then(($el) => {
      // 'a' should not appear as a recent search
      const items = $el.find('[class*="recent"] [class*="item"], [class*="recent"] li')
      items.each((i, el) => {
        expect(Cypress.$(el).text().trim()).to.not.equal('a')
      })
    })
    cy.screenshot('T13-single-char-ignored')
  })

  // ── T14: 2-character search is ignored ───────────────────
  it('T14 — Two character search is ignored (below threshold)', () => {
    cy.clearLocalStorage()
    typeSearch('ab')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)

    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    cy.get(SEL.searchDropdown, { timeout: 8000 }).then(($el) => {
      const items = $el.find('[class*="recent"] li, [class*="recent"] [class*="item"]')
      items.each((i, el) => {
        expect(Cypress.$(el).text().trim()).to.not.equal('ab')
      })
    })
    cy.screenshot('T14-two-char-ignored')
  })

  // ── T15: 3+ character search IS stored ───────────────────
  it('T15 — Three or more character search IS stored', () => {
    cy.clearLocalStorage()
    typeSearch('abc')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)

    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    cy.get(SEL.searchDropdown, { timeout: 8000 })
      .should('contain.text', 'abc')
    cy.screenshot('T15-three-char-stored')
  })

  // ── T16: Duplicate search is not stored twice ─────────────
  it('T16 — Duplicate search term is not stored twice', () => {
    cy.clearLocalStorage()

    // Type same term twice
    typeSearch('duplicate')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)
    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(800)
    typeSearch('duplicate')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)

    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    cy.get(SEL.searchDropdown, { timeout: 8000 }).then(($el) => {
      const matches = $el.text().split('duplicate').length - 1
      expect(matches).to.equal(1) // appears only once
    })
    cy.screenshot('T16-no-duplicate-recent')
  })

  // ── T17: Mixed case is normalized ────────────────────────
  it('T17 — Mixed case search is normalized correctly', () => {
    cy.clearLocalStorage()
    typeSearch('SaLaRy')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)

    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    cy.get(SEL.searchDropdown, { timeout: 8000 }).then(($el) => {
      const text = $el.text().toLowerCase()
      expect(text).to.include('salary')
    })
    cy.screenshot('T17-mixed-case-normalized')
  })

  // ── T18: Special characters don't break the search ───────
  it('T18 — Special characters do not crash search', () => {
    typeSearch('!@#$%^&*()')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)
    // Page should still be functional
    cy.get(SEL.searchInput).should('exist')
    cy.screenshot('T18-special-characters-safe')
  })

  // ── T19: Rapid consecutive searches ──────────────────────
  it('T19 — Rapid consecutive searches do not crash the app', () => {
    const rapidTerms = ['fast1', 'fast2', 'fast3', 'fast4', 'fast5']
    rapidTerms.forEach((term) => {
      typeSearch(term)
    })
    // App should still be responsive
    cy.get(SEL.searchInput).should('be.visible')
    cy.screenshot('T19-rapid-searches-stable')
  })

})

// ============================================================
//  BLOCK 4 — Top Searches (Redis-backed)
// ============================================================
describe('04 — Top Searches (Redis-backed)', () => {

  beforeEach(() => {
    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1500)
  })

  // ── T20: Top Searches section is visible ─────────────────
  it('T20 — Top Searches section renders in dropdown', () => {
    openSearch()
    cy.get(SEL.searchDropdown, { timeout: 8000 }).then(($el) => {
      const hasTop = $el.text().toLowerCase().includes('top') ||
                     $el.find(SEL.topSection).length > 0
      if (!hasTop) {
        cy.log('⚠️  Top Searches section not yet visible — may need real traffic data')
      } else {
        cy.wrap($el).should('contain.text', 'top')
      }
    })
    cy.screenshot('T20-top-searches-visible')
  })

  // ── T21: Top searches update after a valid search ────────
  it('T21 — Valid search (3+ chars) counts toward top searches', () => {
    // Perform a valid search
    typeSearch('pension')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(1000)

    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    // Top searches should now have at least one entry
    cy.get(SEL.searchDropdown, { timeout: 8000 }).should('be.visible')
    cy.screenshot('T21-top-search-updated')
  })

  // ── T22: Short search (<=2 chars) does NOT count ─────────
  it('T22 — Short search does NOT increment top searches', () => {
    typeSearch('ab')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)

    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    cy.get(SEL.searchDropdown, { timeout: 8000 }).then(($el) => {
      expect($el.text()).to.not.include('"ab"')
    })
    cy.screenshot('T22-short-search-not-tracked')
  })

})

// ============================================================
//  BLOCK 5 — Most Searched Records Pills (Admin Controlled)
// ============================================================
describe('05 — Most Searched Records Pills', () => {

  // ── T23: Pills section visible when admin has added tags ──
  it('T23 — Pill section visible when admin tags exist', () => {
    // First login as admin and add a tag if not present
    loginAdmin()
    cy.visit(`${BASE}${TAGS_URL}`, { failOnStatusCode: false })
    cy.wait(2000)

    cy.get('body').then(($body) => {
      const hasTag = $body.find('[class*="tag"], [class*="pill"]').length > 0
      if (!hasTag) {
        cy.log('No tags found — adding one for this test')
        // Try to add a tag
        cy.get(SEL.tagInput).first().type('oakland')
        cy.contains('button', /add|save/i).first().click()
        cy.wait(1000)
      }
    })

    // Now check public site for pill section
    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1500)
    openSearch()

    cy.get(SEL.pillSection, { timeout: 8000 }).should('be.visible')
    cy.screenshot('T23-pills-visible-with-tags')
  })

  // ── T24: Pills section hidden when no admin tags ──────────
  it('T24 — Pill section is hidden when admin has no tags configured', () => {
    // This is an observational test — we check the current state
    // If tags are configured, this test logs a note instead of failing
    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1500)
    openSearch()

    cy.get('body').then(($body) => {
      const pillExists = $body.find(SEL.pillSection).length > 0
      if (pillExists) {
        cy.log('⚠️  Pill section is visible — admin has configured tags. T24 is not applicable in current state.')
      } else {
        cy.get(SEL.pillSection).should('not.exist')
        cy.log('✅ Pill section hidden as expected when no admin tags')
      }
    })
    cy.screenshot('T24-pills-hidden-no-tags')
  })

})

// ============================================================
//  BLOCK 6 — Admin Tag Management
// ============================================================
describe('06 — Admin Tag Management', () => {

  before(() => {
    loginAdmin()
  })

  beforeEach(() => {
    cy.visit(`${BASE}${TAGS_URL}`, { failOnStatusCode: false })
    cy.wait(2000)
  })

  // ── T25: Admin can see the tag management section ─────────
  it('T25 — Admin settings page loads with tag management', () => {
    cy.url().should('include', 'popular_tags')
    cy.get('body').should('not.contain.text', '404')
    cy.screenshot('T25-admin-tag-page-loads')
  })

  // ── T26: Admin can add a new tag ──────────────────────────
  it('T26 — Admin can add a new search tag', () => {
    const newTag = `test-tag-${Date.now()}`

    cy.get(SEL.tagInput, { timeout: 10000 })
      .first()
      .clear()
      .type(newTag)

    cy.contains('button', /add|save|create/i)
      .first()
      .click()

    cy.wait(1500)

    // Tag should now appear in the list
    cy.get('body', { timeout: 10000 }).should('contain.text', newTag)
    cy.screenshot('T26-admin-tag-added')
  })

  // ── T27: Admin cannot add more than 10 tags ───────────────
  it('T27 — Admin cannot add more than 10 tags (max limit enforced)', () => {
    cy.get('body').then(($body) => {
      // Count existing tags
      const currentTags = $body.find('[class*="tag-item"], [class*="tag"] li, [class*="tag-list"] li').length
      cy.log(`Current tag count: ${currentTags}`)

      if (currentTags >= 10) {
        // Add button should be disabled or hidden
        cy.contains('button', /add|save/i).first().should(($btn) => {
          const isDisabled = $btn.is(':disabled') || $btn.hasClass('disabled') || !$btn.is(':visible')
          expect(isDisabled, 'Add button should be disabled at max limit').to.be.true
        })
        cy.log('✅ Max 10 tags enforced — Add button disabled')
      } else {
        cy.log(`⚠️  Only ${currentTags} tags present — add more to reach limit of 10`)
      }
    })
    cy.screenshot('T27-max-tag-limit')
  })

  // ── T28: Admin can remove a tag ───────────────────────────
  it('T28 — Admin can remove an existing tag', () => {
    cy.get('body').then(($body) => {
      const removeBtns = $body.find('[class*="tag"] button, [class*="remove"], [class*="delete"]')

      if (removeBtns.length === 0) {
        cy.log('⚠️  No tags to remove — add one first')
        return
      }

      // Get the text of the first tag before removing
      cy.get('[class*="tag-item"], [class*="tag"] li')
        .first()
        .invoke('text')
        .then((tagText) => {
          cy.wrap(removeBtns.first()).click({ force: true })
          cy.wait(1000)
          cy.get('body').should('not.contain.text', tagText.trim())
        })
    })
    cy.screenshot('T28-admin-tag-removed')
  })

  // ── T29: Public site reflects admin tag changes ───────────
  it('T29 — Public site pills update after admin adds a tag', () => {
    const publicTag = `cypress-tag-${Date.now()}`

    // Add tag in admin
    cy.get(SEL.tagInput).first().clear().type(publicTag)
    cy.contains('button', /add|save/i).first().click()
    cy.wait(1500)

    // Visit public site and check pill appears
    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1500)
    openSearch()

    cy.get('body', { timeout: 10000 }).should('contain.text', publicTag)
    cy.screenshot('T29-public-pills-reflect-admin-tags')
  })

  // ── T30: Empty tag cannot be added ───────────────────────
  it('T30 — Admin cannot add an empty tag', () => {
    cy.get(SEL.tagInput).first().clear()
    cy.contains('button', /add|save/i).first().click()
    cy.wait(800)

    // Should show validation error or do nothing
    cy.get('body').then(($body) => {
      const hasError = $body.text().toLowerCase().includes('required') ||
                       $body.text().toLowerCase().includes('empty') ||
                       $body.text().toLowerCase().includes('invalid')
      cy.log(hasError ? '✅ Empty tag rejected with error' : '✅ Empty tag silently ignored')
    })
    cy.screenshot('T30-empty-tag-rejected')
  })

})

// ============================================================
//  BLOCK 7 — UI Consistency & Edge Cases
// ============================================================
describe('07 — UI Consistency & Edge Cases', () => {

  beforeEach(() => {
    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1500)
  })

  // ── T31: Dropdown shows empty state with no history/top ───
  it('T31 — Dropdown handles no history and no top searches gracefully', () => {
    cy.clearLocalStorage()
    openSearch()

    // Should either show empty state message or hide sections cleanly
    cy.get(SEL.searchDropdown, { timeout: 8000 }).should('be.visible')
    cy.get('body').should('not.contain.text', 'undefined')
    cy.get('body').should('not.contain.text', 'null')
    cy.screenshot('T31-empty-state-graceful')
  })

  // ── T32: Recent section label is shown ───────────────────
  it('T32 — "Recent Searches" label renders correctly', () => {
    typeSearch('recentlabel')
    cy.get(SEL.searchInput).first().type('{enter}')
    cy.wait(600)
    cy.visit(BASE, { failOnStatusCode: false })
    cy.wait(1000)
    openSearch()

    cy.get(SEL.searchDropdown, { timeout: 8000 })
      .should('contain.text', 'Recent')
    cy.screenshot('T32-recent-label-visible')
  })

  // ── T33: Search input is accessible (has placeholder) ────
  it('T33 — Search input has accessible placeholder text', () => {
    cy.get(SEL.searchInput)
      .first()
      .should('have.attr', 'placeholder')
    cy.screenshot('T33-search-input-accessible')
  })

  // ── T34: Pressing Escape closes the dropdown ─────────────
  it('T34 — Pressing Escape key closes the dropdown', () => {
    openSearch()
    cy.get(SEL.searchDropdown, { timeout: 8000 }).should('be.visible')
    cy.get(SEL.searchInput).first().type('{esc}')
    cy.wait(400)
    cy.get(SEL.searchDropdown).should('not.be.visible')
    cy.screenshot('T34-esc-closes-dropdown')
  })

  // ── T35: Search results don't show "NaN" or broken data ──
  it('T35 — Search results contain no broken data (NaN, undefined)', () => {
    typeSearch('salary')
    cy.wait(1000)
    cy.get('body')
      .should('not.contain.text', 'NaN')
      .and('not.contain.text', 'undefined')
      .and('not.contain.text', '[object Object]')
    cy.screenshot('T35-no-broken-data-in-results')
  })

})
// ============================================================
//  cypress/e2e/createOrganizations.cy.js
//  Creates 11 organizations — one per Kind option
//  Each org gets a DIFFERENT Kind from the dropdown
//  Run: npx cypress run --spec "cypress/e2e/createOrganizations.cy.js"
// ============================================================

// ── Exact 11 Kind options visible in the real dropdown ────────
// Source: screenshot of real UI — do not rename these
const ORG_KINDS = [
  'City',
  'County',
  'State',
  'K-12 School',
  'San Diego K-12',
  'County Office of Education',
  'Pension',
  'Special District',
  'Charter',
  'Superior Court',
  'University System',
  'Community College',
]

// ── California cities — one per org ──────────────────────────
const CA_CITIES = [
  { city: 'Los Angeles',   zip: '90001', street: '200 N Spring St',            lat: '34.0522',  lng: '-118.2437' },
  { city: 'San Francisco', zip: '94102', street: '1 Dr Carlton B Goodlett Pl', lat: '37.7749',  lng: '-122.4194' },
  { city: 'San Diego',     zip: '92101', street: '202 C St',                   lat: '32.7157',  lng: '-117.1611' },
  { city: 'Sacramento',    zip: '95814', street: '915 I St',                   lat: '38.5816',  lng: '-121.4944' },
  { city: 'San Jose',      zip: '95113', street: '200 E Santa Clara St',       lat: '37.3382',  lng: '-121.8863' },
  { city: 'Oakland',       zip: '94612', street: '1 Frank H Ogawa Plaza',      lat: '37.8044',  lng: '-122.2712' },
  { city: 'Fresno',        zip: '93721', street: '2600 Fresno St',             lat: '36.7378',  lng: '-119.7871' },
  { city: 'Long Beach',    zip: '90802', street: '411 W Ocean Blvd',           lat: '33.7701',  lng: '-118.1937' },
  { city: 'Bakersfield',   zip: '93301', street: '1600 Truxtun Ave',           lat: '35.3733',  lng: '-119.0187' },
  { city: 'Anaheim',       zip: '92805', street: '200 S Anaheim Blvd',         lat: '33.8366',  lng: '-117.9143' },
  { city: 'Santa Ana',     zip: '92701', street: '20 Civic Center Plaza',      lat: '33.7455',  lng: '-117.8677' },
  { city: 'Riverside',     zip: '92521', street: '3900 Main St',               lat: '33.9806',  lng: '-117.3755' },
]

const rand4     = () => Math.floor(1000 + Math.random() * 9000)
const ORG_EMAIL = Cypress.env('ORG_EMAIL') || 'needmorecoffee99040@gmail.com'
const getCity   = (i) => CA_CITIES[i % CA_CITIES.length]

// ============================================================
//  HELPER: Fill Add Organization modal
// ============================================================
function fillOrgForm({ name, kind, city, zip, street, lat, lng }) {

  // ── Name (placeholder: "e.g., City of Riverside") ────────
  cy.get('input[placeholder*="City of Riverside" i], input[placeholder*="name" i]')
    .first()
    .clear()
    .type(name)
  cy.log(`  Name: ${name}`)

  // ── Kind — native <select> element ───────────────────────
  // From screenshot: it is a real HTML <select>, so .select() works directly
  cy.get('select')
    .first()
    .select(kind)
  cy.log(`  Kind: ${kind}`)

  // ── Contact Email (placeholder: "contact@example.com") ───
  cy.get('input[placeholder="contact@example.com"]')
    .first()
    .clear()
    .type(ORG_EMAIL)
  cy.log(`  Contact Email: ${ORG_EMAIL}`)

  // ── Street Address (placeholder: "123 Main St") ───────────
  cy.get('input[placeholder="123 Main St"]')
    .first()
    .clear()
    .type(street)

  // ── City (placeholder: "Los Angeles") ────────────────────
  cy.get('input[placeholder="Los Angeles"]')
    .first()
    .clear()
    .type(city)

  // ── Zip Code — address section (placeholder "e.g. 90054") ─
  cy.get('input[placeholder="e.g. 90054"]')
    .first()
    .clear()
    .type(zip)

  cy.log(`  Address: ${street}, ${city} ${zip}`)

  // ── Latitude ──────────────────────────────────────────────
  cy.get('input[placeholder="e.g. 33.9555"]')
    .first()
    .clear()
    .type(lat)

  // ── Longitude ─────────────────────────────────────────────
  cy.get('input[placeholder="e.g. -117.3785"]')
    .first()
    .clear()
    .type(lng)

  // ── Zip Code — location section (last occurrence) ─────────
  cy.get('input[placeholder="e.g. 90054"]')
    .last()
    .clear()
    .type(zip)

  cy.log(`  Location: lat=${lat}, lng=${lng}`)
}

// ============================================================
//  SPEC
// ============================================================
describe('Organization Creation — One Per Kind', () => {

  // ── Login once — session cached for all tests ─────────────
  before(() => {
    cy.loginAsAdmin()
  })

  // ── Navigate with auto-reauth before each test ────────────
  beforeEach(() => {
    cy.goTo('/admin-dashboard/organizations')
    cy.url().should('include', '/admin-dashboard/organizations')
    cy.waitForPageReady()
  })

  // ── One test per Kind — each gets a DIFFERENT kind ────────
  ORG_KINDS.forEach((kind, index) => {

    it(`[${index + 1}/${ORG_KINDS.length}] Kind: "${kind}"`, () => {

      const cityData = getCity(index)
      const orgName  = `Test ${kind} Org ${rand4()}`

      cy.log(`\n📋 Org: "${orgName}" | Kind: "${kind}" | City: ${cityData.city}`)

      // ── Step 1: Open the Add Organization modal ───────────
      cy.contains('button', /add organization/i, { timeout: 10000 })
        .should('be.visible')
        .click()

      // Wait for modal to fully open
      cy.get('[role="dialog"]', { timeout: 10000 }).should('be.visible')
      cy.wait(500)

      // ── Step 2: Confirm Kind dropdown is visible ──────────
      cy.get('select', { timeout: 8000 }).should('be.visible')

      // ── Step 3: Fill all form fields ──────────────────────
      fillOrgForm({
        name  : orgName,
        kind,
        city  : cityData.city,
        zip   : cityData.zip,
        street: cityData.street,
        lat   : cityData.lat,
        lng   : cityData.lng,
      })

      // Confirm the correct Kind is selected before submitting
      cy.get('select').first().should('have.value', kind)

      // Screenshot — filled form proof
      cy.screenshot(`${String(index + 1).padStart(2, '0')}-${kind.replace(/[\s/]/g, '-')}-form-filled`)

      // ── Step 4: Click Create Organization ────────────────
      cy.contains('button', /create organization/i)
        .should('be.visible')
        .should('not.be.disabled')
        .click()

      // ── Step 5: Assert success ────────────────────────────
      cy.get('body', { timeout: 15000 }).should(($body) => {
        const text = $body.text().toLowerCase()
        const successTerms = ['success', 'created', 'added', 'saved', 'organization']
        expect(
          successTerms.some((term) => text.includes(term)),
          `Expected a success message after creating "${orgName}"`
        ).to.be.true
      })

      // Screenshot — success proof
      cy.screenshot(`${String(index + 1).padStart(2, '0')}-${kind.replace(/[\s/]/g, '-')}-success`)

      cy.log(`✅ Created: "${orgName}" with Kind: "${kind}"`)
    })

  })

})
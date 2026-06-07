import selectors from '../config/ads-selectors.json';

describe('AdSense Configuration Panel and Front-End Integration', () => {
  const testPubId = 'ca-pub-1234567890123456';
  const testSlotId = '9876543210';

  beforeEach(() => {
    cy.intercept('POST', '**/api/settings*').as('saveSettings');
    cy.loginAsAdmin();
    cy.visit('/admin-dashboard/settings?tab=ads');
  });

  it('TC-01: Should successfully save valid AdSense IDs', () => {
    cy.get(selectors.adsPage.publisherId).clear().type(testPubId);
    cy.get(selectors.adsPage.bannerSlot).clear().type(testSlotId);
    
    cy.get(selectors.adsPage.adsToggle).then(($chk) => {
      if (!$chk.is(':checked')) {
        cy.wrap($chk).click({ force: true });
      }
    });

    cy.get(selectors.adsPage.saveBtn).click();
    cy.wait('@saveSettings').its('response.statusCode').should('eq', 200);

    cy.reload();
    cy.get(selectors.adsPage.publisherId).should('have.value', testPubId);
  });

  it('TC-02: Should validate and reject invalid Publisher ID formats', () => {
    cy.get(selectors.adsPage.publisherId).clear().type('invalid-id-12345');
    cy.get(selectors.adsPage.saveBtn).click();
    
    // Asserts UI warnings or error flags appear
    cy.get('body').should('contain', 'Invalid')
      .or('contain', 'format');
  });

  it('TC-03: Should allow completely turning off Site-Wide Ads via Toggle', () => {
    cy.get(selectors.adsPage.adsToggle).then(($chk) => {
      if ($chk.is(':checked')) {
        cy.wrap($chk).click({ force: true });
      }
    });

    cy.get(selectors.adsPage.saveBtn).click();
    cy.wait('@saveSettings').its('response.statusCode').should('eq', 200);
    
    cy.reload();
    cy.get(selectors.adsPage.adsToggle).should('not.be.checked');
  });

  it('TC-04: Should verify AdSense tags render on the Public Front-End website', () => {
    // 1. Ensure ads are explicitly turned on in dashboard first
    cy.get(selectors.adsPage.publisherId).clear().type(testPubId);
    cy.get(selectors.adsPage.bannerSlot).clear().type(testSlotId);
    cy.get(selectors.adsPage.adsToggle).then(($chk) => {
      if (!$chk.is(':checked')) cy.wrap($chk).click({ force: true });
    });
    cy.get(selectors.adsPage.saveBtn).click();
    cy.wait('@saveSettings');

    // 2. Go straight to your main web link
    cy.visit('/');

    // 3. Verify core AdSense engine script is injected into document head
    cy.get(selectors.publicSite.googleScript).should('exist');

    // 4. Validate generated markup matches saved dashboard strings exactly
    cy.get(selectors.publicSite.adInsTag)
      .should('have.attr', 'data-ad-client', testPubId)
      .and('have.attr', 'data-ad-slot', testSlotId);
  });
});

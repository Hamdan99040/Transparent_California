// cypress/e2e/news_updates.cy.js
// ─────────────────────────────────────────────────────────────────────────────
// Transparent California – News & Updates: Full Admin Workflow Test Suite
// ─────────────────────────────────────────────────────────────────────────────

const BASE_URL   = 'https://transcal.datazoro.com';
const NEWS_ADMIN = `${BASE_URL}/admin-dashboard/news`;
const NEWS_NEW   = `${BASE_URL}/admin-dashboard/news/new`;
const NEWS_PUB   = `${BASE_URL}/news`;

const COVER_IMAGES = [
  'article1.png',
  'article2.png',
  'article3.png',
  'article4.png',
  'article5.png',
  'article6.png',
];
const randomCover = () =>
  COVER_IMAGES[Math.floor(Math.random() * COVER_IMAGES.length)];

// ─────────────────────────────────────────────────────────────────────────────
// SUITE
// ─────────────────────────────────────────────────────────────────────────────
describe('News & Updates – Admin Dashboard', () => {

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 1 – Login
  // ══════════════════════════════════════════════════════════════════════════
  describe('1. Admin Login', () => {
    it('lands on the admin dashboard after login', () => {
      cy.adminLogin();
      cy.url().should('include', '/admin-dashboard');
      cy.contains(/news.*updates/i, { timeout: 10000 }).should('exist');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 2 – Public news page
  // ══════════════════════════════════════════════════════════════════════════
  describe('2. Public /news page', () => {
    it('loads without errors', () => {
      cy.visit(NEWS_PUB);
      cy.url().should('include', '/news');
      cy.get('body').should('be.visible');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 3 – Admin news list
  // ══════════════════════════════════════════════════════════════════════════
  describe('3. Admin news list', () => {
    before(() => cy.adminLogin());

    it('navigates to /admin-dashboard/news', () => {
      cy.visit(NEWS_ADMIN);
      cy.url().should('include', '/admin-dashboard/news');
    });

    it('has a New Article / Add button or link', () => {
      cy.visit(NEWS_ADMIN);
      cy.contains(/new article|add article|\+ new|create/i).should('exist');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 4 – Form fields are present
  // ══════════════════════════════════════════════════════════════════════════
  describe('4. New article form – all fields present', () => {
    before(() => cy.adminLogin());
    beforeEach(() => cy.goToNewArticle());

    it('has Article Title input', () => {
      cy.get('input[placeholder*="title" i], input[name*="title" i]')
        .first().should('be.visible');
    });

    it('has Slug input', () => {
      cy.get('input[placeholder*="slug" i], input[name*="slug" i]')
        .first().should('be.visible');
    });

    it('has Summary textarea', () => {
      cy.get(
        'textarea[placeholder*="description" i], textarea[name*="summary" i], textarea[placeholder*="summary" i]'
      ).first().should('be.visible');
    });

    it('has Cover Image upload button', () => {
      cy.contains(/upload image/i).should('be.visible');
    });

    it('has Author Name input', () => {
      cy.get(
        'input[placeholder*="full name" i], input[placeholder*="author" i], input[name*="author" i]'
      ).first().should('be.visible');
    });

    it('has two file inputs (cover + avatar)', () => {
      cy.get('input[type="file"]').should('have.length.gte', 2);
    });

    it('has all 5 category checkboxes', () => {
      ['Salary Analysis', 'Trends', 'Agency Reports', 'Explainers', 'Overtime & Benefits'].forEach(
        (cat) => cy.contains(cat).should('be.visible')
      );
    });

    it('has Status dropdown defaulted to Draft', () => {
      cy.get('select').first().find('option:selected').should('match', /draft/i);
    });

    it('has Content editor with toolbar buttons', () => {
      cy.get('.ProseMirror, [contenteditable="true"]').should('exist');
      cy.get('button').contains(/^B$/).should('be.visible');
      cy.get('button').contains('H2').should('be.visible');
      cy.get('button').contains('H3').should('be.visible');
    });

    it('has Cancel and Create Article buttons', () => {
      cy.contains(/cancel/i).should('be.visible');
      cy.contains(/create article/i).should('be.visible');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 5 – Slug auto-generation
  // ══════════════════════════════════════════════════════════════════════════
  describe('5. Slug auto-generation', () => {
    before(() => cy.adminLogin());

    it('fills slug automatically when title is typed', () => {
      cy.goToNewArticle();
      cy.fillTitle('Hello World Cypress Test');
      cy.wait(600);

      cy.get('input[placeholder*="slug" i], input[name*="slug" i]')
        .first().invoke('val')
        .should('match', /^[a-z0-9-]+$/);
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 6 – Category checkboxes
  // ══════════════════════════════════════════════════════════════════════════
  describe('6. Category checkboxes', () => {
    before(() => cy.adminLogin());

    ['Salary Analysis', 'Trends', 'Agency Reports', 'Explainers', 'Overtime & Benefits'].forEach(
      (cat) => {
        it(`can check & uncheck "${cat}"`, () => {
          cy.goToNewArticle();
          cy.checkCategory(cat);
          cy.contains(cat)
            .closest('label, span, li, div')
            .find('input[type="checkbox"]')
            .uncheck({ force: true })
            .should('not.be.checked');
        });
      }
    );
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 7 – Status dropdown
  // ══════════════════════════════════════════════════════════════════════════
  describe('7. Status dropdown', () => {
    before(() => cy.adminLogin());

    it('has Draft and Published options', () => {
      cy.goToNewArticle();
      cy.get('select').first()
        .should('contain', 'Draft')
        .and('contain', 'Published');
    });

    it('can switch to Published', () => {
      cy.goToNewArticle();
      cy.setStatus('Published');
      cy.get('select').first().find('option:selected').should('match', /published/i);
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 8 – Content editor
  // ══════════════════════════════════════════════════════════════════════════
  describe('8. Content editor interactions', () => {
    before(() => cy.adminLogin());

    it('accepts plain text', () => {
      cy.goToNewArticle();
      cy.typeContent('Plain text typed by Cypress.');
      cy.get('.ProseMirror, [contenteditable="true"]')
        .first().should('contain.text', 'Plain text');
    });

    it('Bold button is clickable', () => {
      cy.goToNewArticle();
      cy.get('.ProseMirror, [contenteditable="true"]').first().click();
      cy.get('button').contains(/^B$/).click();
    });

    it('H2 button is clickable', () => {
      cy.goToNewArticle();
      cy.get('.ProseMirror, [contenteditable="true"]').first().click();
      cy.get('button').contains('H2').click();
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 9 – Validation on empty submit
  // ══════════════════════════════════════════════════════════════════════════
  describe('9. Validation – empty submit', () => {
    before(() => cy.adminLogin());

    it('shows errors and stays on /news/new', () => {
      cy.goToNewArticle();
      cy.submitArticle();
      cy.url().should('include', '/news/new');
      cy.get(
        '[class*="error" i], [class*="invalid" i], [role="alert"], .text-red-500, .text-red-400',
        { timeout: 5000 }
      ).should('exist');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 10 – Cancel button
  // ══════════════════════════════════════════════════════════════════════════
  describe('10. Cancel button', () => {
    before(() => cy.adminLogin());

    it('returns to the news admin list', () => {
      cy.goToNewArticle();
      cy.contains(/cancel/i).click();
      cy.url({ timeout: 10000 })
        .should('include', '/admin-dashboard/news')
        .and('not.include', '/new');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 11 – Full happy path: DRAFT
  // ══════════════════════════════════════════════════════════════════════════
  describe('11. Full form submission – Draft', () => {
    before(() => cy.adminLogin());

    it('fills every field and saves as Draft', () => {
      cy.goToNewArticle();

      const ts      = Date.now();
      const cover   = randomCover();
      const title   = `Cypress Draft ${ts}`;
      const slug    = `cypress-draft-${ts}`;
      const summary = `Automated Cypress draft summary at ${new Date().toISOString()}.`;

      cy.fillTitle(title);
      cy.wait(500);
      cy.fillSlug(slug);
      cy.fillSummary(summary);
      cy.uploadCoverImage(cover);

      cy.get(
        'input[placeholder*="full name" i], input[placeholder*="author" i], input[name*="author" i]'
      ).first().clear().type('Cypress Bot', { delay: 20 });

      cy.uploadAvatar('avatar.png');
      cy.checkCategory('Trends');
      cy.checkCategory('Explainers');
      cy.setStatus('Draft');

      cy.typeContent(
        'This draft article was created by Cypress automated testing. ' +
        'It covers California public sector salary transparency data.'
      );

      cy.submitArticle();
      cy.url({ timeout: 20000 }).should('not.include', '/news/new');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 12 – Full happy path: PUBLISHED
  // ══════════════════════════════════════════════════════════════════════════
  describe('12. Full form submission – Published', () => {
    before(() => cy.adminLogin());

    it('fills every field and publishes the article', () => {
      cy.goToNewArticle();

      const ts      = Date.now();
      const cover   = randomCover();
      const title   = `Cypress Published ${ts}`;
      const slug    = `cypress-published-${ts}`;
      const summary = `Automated Cypress published summary at ${new Date().toISOString()}.`;

      cy.fillTitle(title);
      cy.wait(500);
      cy.fillSlug(slug);
      cy.fillSummary(summary);
      cy.uploadCoverImage(cover);

      cy.get(
        'input[placeholder*="full name" i], input[placeholder*="author" i], input[name*="author" i]'
      ).first().clear().type('Cypress Publisher', { delay: 20 });

      cy.uploadAvatar('avatar.png');

      ['Salary Analysis', 'Trends', 'Agency Reports', 'Explainers', 'Overtime & Benefits'].forEach(
        (cat) => cy.checkCategory(cat)
      );

      cy.setStatus('Published');

      // Heading + bullet list
      cy.get('.ProseMirror, [contenteditable="true"]').first().click();
      cy.get('button').contains('H2').click();
      cy.typeContent('California Salary Overview');
      cy.get('.ProseMirror, [contenteditable="true"]').first().type('{enter}');
      cy.get('button').filter(':contains("List")').first().click();
      cy.typeContent('Salary data 2024');
      cy.get('.ProseMirror, [contenteditable="true"]').first().type('{enter}');
      cy.typeContent('Overtime analysis');
      cy.get('.ProseMirror, [contenteditable="true"]').first().type('{enter}');
      cy.typeContent('Agency-level comparison');

      cy.submitArticle();
      cy.url({ timeout: 20000 }).should('not.include', '/news/new');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 13 – Published article visible on /news
  // ══════════════════════════════════════════════════════════════════════════
  describe('13. Published article visible on public /news page', () => {
    it('finds the Cypress-published article on /news', () => {
      cy.visit(NEWS_PUB);
      cy.contains(/cypress published/i, { timeout: 15000 }).should('be.visible');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // BLOCK 14 – Admin list reflects new articles
  // ══════════════════════════════════════════════════════════════════════════
  describe('14. Admin list reflects new articles', () => {
    before(() => cy.adminLogin());

    it('shows Draft article in the admin list', () => {
      cy.visit(NEWS_ADMIN);
      cy.contains(/cypress draft/i, { timeout: 10000 }).should('exist');
    });

    it('shows Published article in the admin list', () => {
      cy.visit(NEWS_ADMIN);
      cy.contains(/cypress published/i, { timeout: 10000 }).should('exist');
    });
  });
});
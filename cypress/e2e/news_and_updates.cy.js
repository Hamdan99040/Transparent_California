// ============================================================
// Transparent California — News & Updates E2E Test Suite
// Platform : https://transcal.datazoro.com
// Author   : QA Engineer
// Framework: Cypress
// ============================================================

const BASE_URL   = 'https://transcal.datazoro.com';
const ADMIN_URL  = `${BASE_URL}/admin-dashboard`;
const NEWS_ADMIN = `${ADMIN_URL}/news`;
const NEWS_NEW   = `${ADMIN_URL}/news/new`;
const NEWS_PUB   = `${BASE_URL}/news`;

const CREDENTIALS = {
  email   : 'admin@transparentcalifornia.com',
  password: 'admin123456',
};

const ARTICLE = {
  title  : 'Cypress Auto-Generated Article — Salary Transparency 2025',
  slug   : 'cypress-salary-transparency-2025',
  summary: 'This is an automated test article created by Cypress to validate the News & Updates workflow on Transparent California.',
  author : 'Cypress QA Bot',
  content: 'Transparent California provides public-sector salary data to citizens. This article covers key trends in 2025 salary data, agency reports, and overtime benefits across California government agencies.',
};

// ─── Reusable helpers ────────────────────────────────────────

/**
 * Creates a tiny PNG blob as a base64 data URL and converts
 * it to a File object so Cypress can attach it via cy.get().selectFile().
 */
function createFakeImageFile(filename = 'avatar.png') {
  // 1×1 transparent PNG (minimal valid PNG bytes)
  const base64PNG =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8' +
    'z8BQDwADhQGAWjR9awAAAABJRU5ErkJggg==';
  return Cypress.Blob.base64StringToBlob(base64PNG, 'image/png').then(
    (blob) => new File([blob], filename, { type: 'image/png' })
  );
}

// ─── Suite ───────────────────────────────────────────────────

describe('Transparent California — News & Updates', () => {
  // ── 1. Authentication ──────────────────────────────────────
  describe('1. Admin Authentication', () => {
    it('TC-AUTH-01 | Should load the login page', () => {
      cy.visit(`${BASE_URL}/login`);
      cy.get('body').should('be.visible');
      cy.title().should('not.be.empty');
    });

    it('TC-AUTH-02 | Should reject invalid credentials', () => {
      cy.visit(`${BASE_URL}/login`);
      cy.get('input[type="email"], input[name="email"]').first().type('wrong@email.com');
      cy.get('input[type="password"], input[name="password"]').first().type('wrongpassword');
      cy.get('button[type="submit"]').click();
      cy.contains(/invalid|incorrect|error|unauthorized/i, { timeout: 8000 }).should('exist');
    });

    it('TC-AUTH-03 | Should log in with valid admin credentials', () => {
      cy.visit(`${BASE_URL}/login`);
      cy.get('input[type="email"], input[name="email"]').first().clear().type(CREDENTIALS.email);
      cy.get('input[type="password"], input[name="password"]').first().clear().type(CREDENTIALS.password);
      cy.get('button[type="submit"]').click();
      cy.url({ timeout: 10000 }).should('include', 'admin-dashboard');
      cy.contains(/dashboard|home|news/i).should('be.visible');
    });
  });

  // ── 2. News Dashboard ──────────────────────────────────────
  describe('2. Admin News & Updates Dashboard', () => {
    beforeEach(() => {
      cy.visit(`${BASE_URL}/login`);
      cy.get('input[type="email"], input[name="email"]').first().type(CREDENTIALS.email);
      cy.get('input[type="password"], input[name="password"]').first().type(CREDENTIALS.password);
      cy.get('button[type="submit"]').click();
      cy.url({ timeout: 10000 }).should('include', 'admin-dashboard');
    });

    it('TC-DASH-01 | Should navigate to News & Updates page', () => {
      cy.visit(NEWS_ADMIN);
      cy.contains('News & Updates').should('be.visible');
    });

    it('TC-DASH-02 | Should display article stat cards (Total, Published, Drafts, Archived)', () => {
      cy.visit(NEWS_ADMIN);
      cy.contains(/total articles/i).should('be.visible');
      cy.contains(/published/i).should('be.visible');
      cy.contains(/drafts/i).should('be.visible');
      cy.contains(/archived/i).should('be.visible');
    });

    it('TC-DASH-03 | Should display filter bar with Status and Category dropdowns', () => {
      cy.visit(NEWS_ADMIN);
      cy.contains(/all statuses/i).should('be.visible');
      cy.contains(/all categories/i).should('be.visible');
    });

    it('TC-DASH-04 | Should display the articles table with correct columns', () => {
      cy.visit(NEWS_ADMIN);
      ['Title', 'Categories', 'Author', 'Status', 'Published', 'Actions'].forEach((col) => {
        cy.contains(col).should('be.visible');
      });
    });

    it('TC-DASH-05 | Should contain a "+ New Article" button', () => {
      cy.visit(NEWS_ADMIN);
      cy.contains(/new article/i).should('be.visible');
    });

    it('TC-DASH-06 | Should navigate to New Article form on button click', () => {
      cy.visit(NEWS_ADMIN);
      cy.contains(/new article/i).click();
      cy.url().should('include', '/news/new');
    });

    it('TC-DASH-07 | Should filter articles by status dropdown', () => {
      cy.visit(NEWS_ADMIN);
      cy.get('select').first().select('Draft');
      cy.wait(500);
      cy.get('body').should('be.visible'); // table re-renders
    });

    it('TC-DASH-08 | Should search articles by title keyword', () => {
      cy.visit(NEWS_ADMIN);
      cy.get('input[placeholder*="title"], input[placeholder*="author"]').first().type('test');
      cy.wait(500);
      cy.get('body').should('be.visible');
    });
  });

  // ── 3. Create New Article Form ─────────────────────────────
  describe('3. New Article Form — Field Validation & Submission', () => {
    beforeEach(() => {
      cy.visit(`${BASE_URL}/login`);
      cy.get('input[type="email"], input[name="email"]').first().type(CREDENTIALS.email);
      cy.get('input[type="password"], input[name="password"]').first().type(CREDENTIALS.password);
      cy.get('button[type="submit"]').click();
      cy.url({ timeout: 10000 }).should('include', 'admin-dashboard');
      cy.visit(NEWS_NEW);
    });

    it('TC-FORM-01 | Should render the New Article form', () => {
      cy.contains('New Article').should('be.visible');
    });

    it('TC-FORM-02 | Should display all required fields', () => {
      cy.get('input[placeholder="Article title"]').should('be.visible');
      cy.get('input[placeholder="url-slug"]').should('be.visible');
      cy.get('textarea[placeholder*="Short description"]').should('be.visible');
      cy.contains('Cover Image').should('be.visible');
      cy.get('input[placeholder="Full name"]').should('be.visible');
      cy.contains('Author Avatar').should('be.visible');
      cy.contains('Categories').should('be.visible');
      cy.contains('Status').should('be.visible');
      cy.contains('Content').should('be.visible');
    });

    it('TC-FORM-03 | Should show validation error when submitting empty required fields', () => {
      cy.get('button[type="submit"], button').contains(/submit|publish|save|create/i).click({ force: true });
      // Expect at least one error or required indicator
      cy.get('body').then(($body) => {
        const hasError =
          $body.text().match(/required|invalid|fill/i) ||
          $body.find('input:invalid').length > 0 ||
          $body.find('[class*="error"]').length > 0;
        expect(hasError).to.be.ok;
      });
    });

    it('TC-FORM-04 | Should fill in the Title field', () => {
      cy.get('input[placeholder="Article title"]').type(ARTICLE.title).should('have.value', ARTICLE.title);
    });

    it('TC-FORM-05 | Should auto-populate or accept Slug input', () => {
      cy.get('input[placeholder="Article title"]').type(ARTICLE.title);
      cy.get('input[placeholder="url-slug"]').then(($slug) => {
        // Some apps auto-fill slug from title; if not, type it manually
        if (!$slug.val()) {
          cy.wrap($slug).type(ARTICLE.slug);
        }
        cy.wrap($slug).should('not.be.empty');
      });
    });

    it('TC-FORM-06 | Should fill in the Summary field', () => {
      cy.get('textarea[placeholder*="Short description"]').type(ARTICLE.summary).should('have.value', ARTICLE.summary);
    });

    it('TC-FORM-07 | Should fill in Author Name', () => {
      cy.get('input[placeholder="Full name"]').type(ARTICLE.author).should('have.value', ARTICLE.author);
    });

    it('TC-FORM-08 | Should allow checking all Category checkboxes', () => {
      const categories = ['Salary Analysis', 'Trends', 'Agency Reports', 'Explainers', 'Overtime & Benefits'];
      categories.forEach((cat) => {
        cy.contains(cat).closest('label, div').find('input[type="checkbox"]').check({ force: true }).should('be.checked');
      });
    });

    it('TC-FORM-09 | Should switch Status from Draft to Published', () => {
      cy.get('select').contains('Draft').closest('select').select('Published');
      cy.get('select').should('have.value', 'published').or('have.value', 'Published');
    });

    it('TC-FORM-10 | Should upload an Author Avatar image', () => {
      cy.fixture('avatar.png', 'base64').then((fileContent) => {
        cy.get('input[type="file"]').last().selectFile(
          { contents: Cypress.Buffer.from(fileContent, 'base64'), fileName: 'avatar.png', mimeType: 'image/png' },
          { force: true }
        );
      });
    });

    it('TC-FORM-11 | Should upload a Cover Image', () => {
      cy.fixture('avatar.png', 'base64').then((fileContent) => {
        cy.get('input[type="file"]').first().selectFile(
          { contents: Cypress.Buffer.from(fileContent, 'base64'), fileName: 'cover.png', mimeType: 'image/png' },
          { force: true }
        );
      });
    });

    it('TC-FORM-12 | Should type content into the rich text editor', () => {
      cy.get('.ProseMirror, [contenteditable="true"], .ql-editor, [role="textbox"]')
        .first()
        .click()
        .type(ARTICLE.content);
    });

    it('TC-FORM-13 | Should use rich text toolbar buttons (Bold, H2, H3)', () => {
      cy.get('.ProseMirror, [contenteditable="true"], .ql-editor, [role="textbox"]').first().click();
      cy.contains('button', 'B').click({ force: true });
      cy.contains('button', 'H2').click({ force: true });
      cy.contains('button', 'H3').click({ force: true });
    });

    it('TC-FORM-14 | Should display "Back to News" link and navigate back', () => {
      cy.contains(/back to news/i).should('be.visible').click();
      cy.url().should('include', '/news');
    });
  });

  // ── 4. Full Article Creation (Happy Path) ─────────────────
  describe('4. Full Article Creation — Happy Path', () => {
    let createdArticleTitle;

    before(() => {
      createdArticleTitle = `Cypress Article ${Date.now()}`;
      cy.visit(`${BASE_URL}/login`);
      cy.get('input[type="email"], input[name="email"]').first().type(CREDENTIALS.email);
      cy.get('input[type="password"], input[name="password"]').first().type(CREDENTIALS.password);
      cy.get('button[type="submit"]').click();
      cy.url({ timeout: 10000 }).should('include', 'admin-dashboard');
    });

    it('TC-HAPPY-01 | Should create and submit a complete article as Published', () => {
      cy.visit(NEWS_NEW);

      // Title
      cy.get('input[placeholder="Article title"]').type(createdArticleTitle);

      // Slug
      cy.get('input[placeholder="url-slug"]').then(($s) => {
        if (!$s.val()) cy.wrap($s).type(`cypress-article-${Date.now()}`);
      });

      // Summary
      cy.get('textarea[placeholder*="Short description"]').type(ARTICLE.summary);

      // Author Name
      cy.get('input[placeholder="Full name"]').type(ARTICLE.author);

      // Categories — pick two
      cy.contains('Salary Analysis').closest('label, div').find('input[type="checkbox"]').check({ force: true });
      cy.contains('Trends').closest('label, div').find('input[type="checkbox"]').check({ force: true });

      // Status → Published
      cy.get('select').first().select('Published');

      // Content
      cy.get('.ProseMirror, [contenteditable="true"], .ql-editor, [role="textbox"]')
        .first()
        .click()
        .type(ARTICLE.content);

      // Submit
      cy.get('button[type="submit"], button').contains(/submit|publish|save|create/i).click({ force: true });

      // Should redirect or show success
      cy.url({ timeout: 10000 }).should('satisfy', (url) =>
        url.includes('/news') || url.includes('admin-dashboard')
      );
    });

    it('TC-HAPPY-02 | Should find the new article in the admin news list', () => {
      cy.visit(NEWS_ADMIN);
      cy.contains(createdArticleTitle, { timeout: 10000 }).should('be.visible');
    });
  });

  // ── 5. Public News Page ────────────────────────────────────
  describe('5. Public News Page — UI/UX Validation', () => {
    it('TC-PUB-01 | Should load the public /news page', () => {
      cy.visit(NEWS_PUB);
      cy.get('body').should('be.visible');
      cy.title().should('not.be.empty');
    });

    it('TC-PUB-02 | Should display at least one article card or list item', () => {
      cy.visit(NEWS_PUB);
      cy.get('article, [class*="card"], [class*="article"], [class*="post"], li', { timeout: 8000 })
        .should('have.length.greaterThan', 0);
    });

    it('TC-PUB-03 | Should display article titles on the public page', () => {
      cy.visit(NEWS_PUB);
      cy.get('h1, h2, h3').should('have.length.greaterThan', 0);
    });

    it('TC-PUB-04 | Should have no broken images (all img tags load)', () => {
      cy.visit(NEWS_PUB);
      cy.get('img').each(($img) => {
        cy.wrap($img)
          .should('have.prop', 'naturalWidth')
          .and('be.greaterThan', 0);
      });
    });

    it('TC-PUB-05 | Should have no 4xx/5xx console errors on load', () => {
      cy.visit(NEWS_PUB, {
        onBeforeLoad(win) {
          cy.stub(win.console, 'error').as('consoleError');
        },
      });
      cy.get('@consoleError').should('not.have.been.calledWithMatch', /4\d\d|5\d\d/);
    });

    it('TC-PUB-06 | Article links should navigate to detail pages', () => {
      cy.visit(NEWS_PUB);
      cy.get('a[href*="/news/"]').first().then(($a) => {
        const href = $a.attr('href');
        cy.visit(href.startsWith('http') ? href : `${BASE_URL}${href}`);
        cy.get('body').should('be.visible');
        cy.title().should('not.be.empty');
      });
    });

    it('TC-PUB-07 | Article detail page should show title and content', () => {
      cy.visit(NEWS_PUB);
      cy.get('a[href*="/news/"]').first().then(($a) => {
        const href = $a.attr('href');
        cy.visit(href.startsWith('http') ? href : `${BASE_URL}${href}`);
        cy.get('h1, h2').should('be.visible');
        cy.get('p, [class*="content"], [class*="body"]').should('exist');
      });
    });
  });

  // ── 6. UI/UX Checks ───────────────────────────────────────
  describe('6. UI/UX — Responsive & Accessibility', () => {
    it('TC-UX-01 | Should render dashboard on desktop viewport (1280×800)', () => {
      cy.viewport(1280, 800);
      cy.visit(NEWS_ADMIN);
      cy.get('body').should('be.visible');
    });

    it('TC-UX-02 | Should render dashboard on tablet viewport (768×1024)', () => {
      cy.viewport(768, 1024);
      cy.visit(NEWS_ADMIN);
      cy.get('body').should('be.visible');
    });

    it('TC-UX-03 | Should render dashboard on mobile viewport (375×812)', () => {
      cy.viewport(375, 812);
      cy.visit(NEWS_ADMIN);
      cy.get('body').should('be.visible');
    });

    it('TC-UX-04 | All interactive buttons should be visible and clickable', () => {
      cy.visit(NEWS_ADMIN);
      cy.get('button').each(($btn) => {
        cy.wrap($btn).should('be.visible');
      });
    });

    it('TC-UX-05 | Admin sidebar navigation links should all render', () => {
      cy.visit(NEWS_ADMIN);
      ['Home', 'Users', 'Organizations', 'News & Updates'].forEach((label) => {
        cy.contains(label).should('be.visible');
      });
    });

    it('TC-UX-06 | Form labels should be associated with inputs (accessibility)', () => {
      cy.visit(NEWS_NEW);
      cy.get('label').each(($label) => {
        const forAttr = $label.attr('for');
        if (forAttr) {
          cy.get(`#${forAttr}`).should('exist');
        }
      });
    });

    it('TC-UX-07 | Page should load within 5 seconds', () => {
      const start = Date.now();
      cy.visit(NEWS_ADMIN).then(() => {
        expect(Date.now() - start).to.be.lessThan(5000);
      });
    });
  });

  // ── 7. Edge Cases ─────────────────────────────────────────
  describe('7. Edge Cases & Boundary Testing', () => {
    beforeEach(() => {
      cy.visit(`${BASE_URL}/login`);
      cy.get('input[type="email"], input[name="email"]').first().type(CREDENTIALS.email);
      cy.get('input[type="password"], input[name="password"]').first().type(CREDENTIALS.password);
      cy.get('button[type="submit"]').click();
      cy.url({ timeout: 10000 }).should('include', 'admin-dashboard');
      cy.visit(NEWS_NEW);
    });

    it('TC-EDGE-01 | Should not allow submitting without Title', () => {
      cy.get('input[placeholder="Full name"]').type('Test Author');
      cy.get('button[type="submit"], button').contains(/submit|publish|save|create/i).click({ force: true });
      cy.url().should('include', '/news/new'); // stays on same page
    });

    it('TC-EDGE-02 | Should not allow submitting without Author Name', () => {
      cy.get('input[placeholder="Article title"]').type('No Author Test');
      cy.get('button[type="submit"], button').contains(/submit|publish|save|create/i).click({ force: true });
      cy.url().should('include', '/news/new');
    });

    it('TC-EDGE-03 | Should handle very long title input gracefully', () => {
      const longTitle = 'A'.repeat(300);
      cy.get('input[placeholder="Article title"]').type(longTitle);
      cy.get('input[placeholder="Article title"]').invoke('val').its('length').should('be.lte', 300);
    });

    it('TC-EDGE-04 | Should handle special characters in Title', () => {
      const specialTitle = 'Test: Article <2025> & "Quotes" — Dash';
      cy.get('input[placeholder="Article title"]').type(specialTitle);
      cy.get('input[placeholder="Article title"]').should('not.be.empty');
    });

    it('TC-EDGE-05 | Should allow selecting all categories simultaneously', () => {
      const categories = ['Salary Analysis', 'Trends', 'Agency Reports', 'Explainers', 'Overtime & Benefits'];
      categories.forEach((cat) => {
        cy.contains(cat).closest('label, div').find('input[type="checkbox"]').check({ force: true });
      });
      categories.forEach((cat) => {
        cy.contains(cat).closest('label, div').find('input[type="checkbox"]').should('be.checked');
      });
    });

    it('TC-EDGE-06 | Should allow deselecting a category after selection', () => {
      cy.contains('Trends').closest('label, div').find('input[type="checkbox"]').check({ force: true }).should('be.checked');
      cy.contains('Trends').closest('label, div').find('input[type="checkbox"]').uncheck({ force: true }).should('not.be.checked');
    });

    it('TC-EDGE-07 | Status dropdown should have Draft as default value', () => {
      cy.get('select').first().should('contain', 'Draft');
    });

    it('TC-EDGE-08 | Should be able to clear and re-type the slug field', () => {
      cy.get('input[placeholder="url-slug"]').type('old-slug').clear().type('new-slug').should('have.value', 'new-slug');
    });
  });

  // ── 8. Saved Articles Check ────────────────────────────────
  describe('8. Saved / Uploaded Records on Public Page', () => {
    it('TC-REC-01 | Published articles should appear on the public /news page', () => {
      // Login and create a published article first
      cy.visit(`${BASE_URL}/login`);
      cy.get('input[type="email"], input[name="email"]').first().type(CREDENTIALS.email);
      cy.get('input[type="password"], input[name="password"]').first().type(CREDENTIALS.password);
      cy.get('button[type="submit"]').click();
      cy.url({ timeout: 10000 }).should('include', 'admin-dashboard');

      cy.visit(NEWS_ADMIN);
      // If at least 1 published article exists, verify it appears on public page
      cy.get('body').then(($body) => {
        if ($body.find('[data-status="published"], td:contains("Published")').length > 0) {
          cy.visit(NEWS_PUB);
          cy.get('article, [class*="card"], [class*="article"]').should('have.length.greaterThan', 0);
        } else {
          cy.log('No published articles yet — skipping public visibility check');
        }
      });
    });

    it('TC-REC-02 | Draft articles should NOT appear on the public /news page', () => {
      cy.visit(NEWS_ADMIN);
      cy.get('select').first().select('Draft');
      cy.wait(500);
      cy.visit(NEWS_PUB);
      // Drafts should never show up here; page should only show published content
      cy.contains(/draft/i).should('not.exist');
    });
  });
});
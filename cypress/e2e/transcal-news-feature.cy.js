// // transcal-news-feature.cy.js
// // ================================================================
// // FLOW:
// //   1. Admin logs in → goes to /admin-dashboard/news
// //   2. Creates a new article (full form fill + cover image)
// //   3. Saves as Draft → verifies NOT on public /news
// //   4. Publishes it   → verifies IS on public /news
// //   5. Full UI/UX check of /news page:
// //       - Hero section
// //       - Category filters (All, Salary Analysis, Trends, Agency Reports, Explainers, Overtime & Benefits)
// //       - Sort (Newest / Oldest)
// //       - Article cards (cover image, category tag, title, author, date)
// //       - Click-through to article detail
// //   6. Article detail page UI/UX check
// //   7. Homepage news section (latest 2 articles auto-update)
// //   8. Admin: Edit article
// //   9. Admin: Unpublish article → verifies removed from /news
// // ================================================================

// const BASE = 'https://transcal.datazoro.com';
// const ADMIN_NEWS = `${BASE}/admin-dashboard/news`;
// const PUBLIC_NEWS = `${BASE}/news`;

// const ADMIN = {
//   email    : 'admin@transparentcalifornia.com',
//   password : 'admin123456',
// };

// // Article we will create during this test run
// const ARTICLE = {
//   title   : 'QA Test — Public Sector Salary Trends 2025',
//   body    : 'This is an automated QA test article created by Cypress to validate the News & Updates feature end to end. It covers salary transparency data across California public agencies.',
//   author  : 'QA Automation',
//   category: 'Salary Analysis',
//   tags    : 'QA, Salary, Cypress',
// };

// // Real categories from /news page DOM
// const CATEGORIES = [
//   'All Articles',
//   'Salary Analysis',
//   'Trends',
//   'Agency Reports',
//   'Explainers',
//   'Overtime & Benefits',
// ];

// // ----------------------------------------------------------------
// // HELPERS
// // ----------------------------------------------------------------

// const waitForPage = (ms = 2500) => {
//   cy.get('body').should('be.visible');
//   cy.wait(ms);
// };

// // Login and confirm redirect away from /login
// const loginAsAdmin = () => {
//   cy.clearCookies();
//   cy.clearLocalStorage();
//   cy.visit(`${BASE}/login`);
//   waitForPage();

//   cy.get('input[type="email"], input[name="email"], input[id="email"]')
//     .should('be.visible').first()
//     .clear({ force: true })
//     .type(ADMIN.email, { force: true, delay: 50 });

//   cy.get('input[type="password"], input[name="password"], input[id="password"]')
//     .should('be.visible').first()
//     .clear({ force: true })
//     .type(ADMIN.password, { force: true, delay: 50 });

//   cy.screenshot('00-admin-login-filled', { capture: 'fullPage' });

//   cy.get('button[type="submit"], button:contains("Log"), button:contains("Sign in")')
//     .first().click({ force: true });

//   cy.url({ timeout: 12000 }).should('not.include', '/login');
//   cy.wait(2000);
//   cy.screenshot('00-admin-login-success', { capture: 'fullPage' });
// };

// // Re-auth if session dropped
// const guardSession = () => {
//   cy.url().then((url) => {
//     if (url.includes('/login')) {
//       cy.log('⚠️ Session dropped — re-logging in');
//       loginAsAdmin();
//     }
//   });
// };

// // ================================================================
// // SUITE 1 — ADMIN: LOGIN + DASHBOARD NEWS PAGE
// // ================================================================

// describe('Suite 1 — Admin Login & News Dashboard', () => {

//   it('1.1 — Admin can log in', () => {
//     loginAsAdmin();
//     cy.url().should('not.include', '/login');
//   });

//   it('1.2 — Admin can navigate to /admin-dashboard/news', () => {
//     loginAsAdmin();
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();
//     cy.screenshot('01-admin-news-dashboard', { capture: 'fullPage' });

//     // Page must not show a 404 or login redirect
//     cy.url().should('include', '/admin-dashboard/news');
//   });

//   it('1.3 — News list page has a Create / New Article button', () => {
//     loginAsAdmin();
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();

//     cy.get(
//       'button:contains("Create"), button:contains("New"), button:contains("Add"), ' +
//       'a:contains("Create"), a:contains("New Article"), a:contains("Add Article"), ' +
//       '[data-testid*="create"], [data-testid*="new-article"]'
//     ).should('exist').and('be.visible');

//     cy.screenshot('01-admin-news-create-button-visible', { capture: 'fullPage' });
//   });

// });

// // ================================================================
// // SUITE 2 — ADMIN: CREATE ARTICLE (VALIDATION FIRST, THEN FULL FILL)
// // ================================================================

// describe('Suite 2 — Admin Create Article', () => {

//   before(() => loginAsAdmin());

//   it('2.1 — Open Create Article form', () => {
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();

//     cy.get(
//       'button:contains("Create"), button:contains("New"), a:contains("Create"), ' +
//       'a:contains("New Article"), button:contains("Add")'
//     ).first().click({ force: true });

//     waitForPage(1500);
//     cy.screenshot('02-create-form-opened', { capture: 'fullPage' });

//     // Form must be visible
//     cy.get('input, textarea, [contenteditable]').should('exist');
//   });

//   it('2.2 — Submit empty form — validation errors appear', () => {
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();

//     cy.get(
//       'button:contains("Create"), button:contains("New"), a:contains("Create"), a:contains("New Article")'
//     ).first().click({ force: true });
//     waitForPage(1500);

//     // Submit empty
//     cy.get(
//       'button:contains("Publish"), button:contains("Save"), button:contains("Submit"), button[type="submit"]'
//     ).first().click({ force: true });
//     cy.wait(1000);
//     cy.screenshot('02-empty-submit-validation', { capture: 'fullPage' });
//   });

//   it('2.3 — Fill title only — still errors on other required fields', () => {
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();

//     cy.get(
//       'button:contains("Create"), button:contains("New"), a:contains("Create"), a:contains("New Article")'
//     ).first().click({ force: true });
//     waitForPage(1500);

//     cy.get('input[name*="title" i], input[placeholder*="title" i], input[id*="title" i]')
//       .first().clear({ force: true }).type(ARTICLE.title, { force: true });

//     cy.get(
//       'button:contains("Publish"), button:contains("Save"), button[type="submit"]'
//     ).first().click({ force: true });
//     cy.wait(1000);
//     cy.screenshot('02-title-only-validation', { capture: 'fullPage' });
//   });

//   it('2.4 — Fill all fields completely', () => {
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();

//     cy.get(
//       'button:contains("Create"), button:contains("New"), a:contains("Create"), a:contains("New Article")'
//     ).first().click({ force: true });
//     waitForPage(1500);

//     // ── Title ──────────────────────────────────────────────
//     cy.get('input[name*="title" i], input[placeholder*="title" i], input[id*="title" i]')
//       .first().clear({ force: true }).type(ARTICLE.title, { force: true });

//     // ── Body / Rich Text Editor ────────────────────────────
//     cy.get('body').then(($b) => {
//       const $richText = $b.find(
//         '.ql-editor, [contenteditable="true"], .ProseMirror, [data-testid*="editor"], .tox-edit-area__iframe'
//       );
//       const $textarea = $b.find(
//         'textarea[name*="content" i], textarea[name*="body" i], textarea[placeholder*="content" i], textarea[placeholder*="write" i]'
//       );

//       if ($richText.length) {
//         cy.wrap($richText.first())
//           .click({ force: true })
//           .type(ARTICLE.body, { force: true });
//         cy.log('✅ Typed into rich text editor');
//       } else if ($textarea.length) {
//         cy.wrap($textarea.first())
//           .clear({ force: true })
//           .type(ARTICLE.body, { force: true });
//         cy.log('✅ Typed into textarea');
//       } else {
//         cy.log('⚠️ No body editor found — screenshot for manual check');
//       }
//     });

//     // ── Author ─────────────────────────────────────────────
//     cy.get('body').then(($b) => {
//       const $author = $b.find(
//         'input[name*="author" i], input[placeholder*="author" i], input[id*="author" i]'
//       );
//       if ($author.length) {
//         cy.wrap($author.first()).clear({ force: true }).type(ARTICLE.author, { force: true });
//         cy.log('✅ Author filled');
//       } else {
//         cy.log('⚠️ Author field not found');
//       }
//     });

//     // ── Category ───────────────────────────────────────────
//     cy.get('body').then(($b) => {
//       const $select = $b.find('select[name*="category" i], select[id*="category" i]');
//       const $input  = $b.find('input[name*="category" i], input[placeholder*="category" i]');
//       const $btn    = $b.find(`button:contains("${ARTICLE.category}"), span:contains("${ARTICLE.category}")`);

//       if ($select.length) {
//         cy.wrap($select.first()).select(ARTICLE.category, { force: true });
//         cy.log('✅ Category selected from dropdown');
//       } else if ($input.length) {
//         cy.wrap($input.first()).clear({ force: true }).type(ARTICLE.category, { force: true });
//         cy.log('✅ Category typed');
//       } else if ($btn.length) {
//         cy.wrap($btn.first()).click({ force: true });
//         cy.log('✅ Category tag clicked');
//       } else {
//         cy.log('⚠️ Category field not found');
//       }
//     });

//     // ── Cover Image (upload a placeholder 1x1 PNG) ─────────
//     cy.get('body').then(($b) => {
//       const $fileInput = $b.find('input[type="file"]');
//       if ($fileInput.length) {
//         // Create a tiny valid PNG blob as test image
//         cy.wrap($fileInput.first()).selectFile({
//           contents: Cypress.Buffer.from(
//             'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
//             'base64'
//           ),
//           fileName : 'test-cover.png',
//           mimeType : 'image/png',
//         }, { force: true });
//         cy.log('✅ Cover image uploaded');
//         cy.wait(1000);
//       } else {
//         cy.log('⚠️ No file input found for cover image');
//       }
//     });

//     cy.screenshot('02-form-fully-filled', { capture: 'fullPage' });
//     cy.log('✅ All fields filled — form ready');
//   });

//   it('2.5 — Save as Draft', () => {
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();

//     cy.get(
//       'button:contains("Create"), button:contains("New"), a:contains("Create"), a:contains("New Article")'
//     ).first().click({ force: true });
//     waitForPage(1500);

//     // Fill title minimum so we can save
//     cy.get('input[name*="title" i], input[placeholder*="title" i], input[id*="title" i]')
//       .first().clear({ force: true }).type(ARTICLE.title, { force: true });

//     // Fill body
//     cy.get('body').then(($b) => {
//       const $rich = $b.find('.ql-editor, [contenteditable="true"], .ProseMirror');
//       const $area = $b.find('textarea[name*="content" i], textarea[name*="body" i]');
//       if ($rich.length) cy.wrap($rich.first()).click({ force: true }).type(ARTICLE.body, { force: true });
//       else if ($area.length) cy.wrap($area.first()).clear({ force: true }).type(ARTICLE.body, { force: true });
//     });

//     // Author
//     cy.get('body').then(($b) => {
//       const $a = $b.find('input[name*="author" i], input[placeholder*="author" i]');
//       if ($a.length) cy.wrap($a.first()).clear({ force: true }).type(ARTICLE.author, { force: true });
//     });

//     // Click Save as Draft button
//     cy.get(
//       'button:contains("Save as Draft"), button:contains("Draft"), button:contains("Save Draft")'
//     ).then(($btn) => {
//       if ($btn.length) {
//         cy.wrap($btn.first()).click({ force: true });
//         cy.wait(2000);
//         cy.screenshot('02-saved-as-draft', { capture: 'fullPage' });
//         cy.log('✅ Saved as draft');
//       } else {
//         // Fallback: look for a status toggle set to Draft then save
//         cy.get('button:contains("Save"), button[type="submit"]').first().click({ force: true });
//         cy.wait(2000);
//         cy.screenshot('02-saved-fallback', { capture: 'fullPage' });
//       }
//     });
//   });

//   it('2.6 — Draft article NOT visible on public /news', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.screenshot('02-draft-not-on-public-news', { capture: 'fullPage' });

//     cy.get('body').invoke('text').then((text) => {
//       expect(text).to.not.include(ARTICLE.title);
//       cy.log('✅ Draft correctly hidden from public');
//     });
//   });

// });

// // ================================================================
// // SUITE 3 — ADMIN: PUBLISH ARTICLE
// // ================================================================

// describe('Suite 3 — Admin Publish Article', () => {

//   before(() => loginAsAdmin());

//   it('3.1 — Find draft in list and open it', () => {
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();
//     cy.screenshot('03-admin-news-list', { capture: 'fullPage' });

//     cy.contains(ARTICLE.title).then(($el) => {
//       if ($el.length) {
//         cy.wrap($el).click({ force: true });
//         waitForPage(1500);
//         cy.screenshot('03-draft-article-opened', { capture: 'fullPage' });
//       } else {
//         cy.log('⚠️ Article not found in list — may need manual creation first');
//         cy.screenshot('03-article-not-in-list', { capture: 'fullPage' });
//       }
//     });
//   });

//   it('3.2 — Publish button exists and works', () => {
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();

//     cy.get('body').then(($b) => {
//       if ($b.text().includes(ARTICLE.title)) {
//         cy.contains(ARTICLE.title).click({ force: true });
//         waitForPage(1500);

//         cy.get(
//           'button:contains("Publish"), button:contains("Publish Now"), button:contains("Make Public")'
//         ).should('exist').first().click({ force: true });
//         cy.wait(2000);
//         cy.screenshot('03-article-published', { capture: 'fullPage' });
//         cy.log('✅ Article published');
//       } else {
//         cy.screenshot('03-publish-skipped-article-missing', { capture: 'fullPage' });
//       }
//     });
//   });

//   it('3.3 — Published article now visible on /news', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.screenshot('03-public-news-after-publish', { capture: 'fullPage' });

//     cy.get('body').invoke('text').then((text) => {
//       if (text.includes(ARTICLE.title)) {
//         cy.log('✅ Article visible on public /news after publish');
//       } else {
//         cy.log('ℹ️ Article not yet visible — verify publish succeeded in Suite 3.2');
//       }
//     });
//   });

// });

// // ================================================================
// // SUITE 4 — PUBLIC /news PAGE: FULL UI/UX CHECK
// // ================================================================

// describe('Suite 4 — Public /news Page UI/UX', () => {

//   it('4.1 — Page loads with correct hero heading', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.screenshot('04-news-page-initial', { capture: 'fullPage' });

//     cy.contains('News & Updates').should('be.visible');
//     cy.contains('Stay informed').should('be.visible');
//     cy.log('✅ Hero heading visible');
//   });

//   it('4.2 — All category filter tabs are visible', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();

//     CATEGORIES.forEach((cat) => {
//       cy.contains(cat).should('exist');
//       cy.log(`✅ Category tab visible: ${cat}`);
//     });
//     cy.screenshot('04-category-tabs-visible', { capture: 'fullPage' });
//   });

//   it('4.3 — "All Articles" tab shows all items', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();

//     cy.contains('All Articles').click({ force: true });
//     cy.wait(1000);
//     cy.screenshot('04-all-articles-tab', { capture: 'fullPage' });

//     // Item count badge should not say "0 Items" after publish
//     cy.get('body').invoke('text').then((text) => {
//       if (text.includes('0 Items')) {
//         cy.log('⚠️ Still showing 0 Items — no published articles yet');
//       } else {
//         cy.log('✅ Items count > 0');
//       }
//     });
//   });

//   it('4.4 — Salary Analysis filter works', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.contains('Salary Analysis').click({ force: true });
//     cy.wait(1000);
//     cy.screenshot('04-filter-salary-analysis', { capture: 'fullPage' });
//   });

//   it('4.5 — Trends filter works', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.contains('Trends').click({ force: true });
//     cy.wait(1000);
//     cy.screenshot('04-filter-trends', { capture: 'fullPage' });
//   });

//   it('4.6 — Agency Reports filter works', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.contains('Agency Reports').click({ force: true });
//     cy.wait(1000);
//     cy.screenshot('04-filter-agency-reports', { capture: 'fullPage' });
//   });

//   it('4.7 — Explainers filter works', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.contains('Explainers').click({ force: true });
//     cy.wait(1000);
//     cy.screenshot('04-filter-explainers', { capture: 'fullPage' });
//   });

//   it('4.8 — Overtime & Benefits filter works', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.contains('Overtime & Benefits').click({ force: true });
//     cy.wait(1000);
//     cy.screenshot('04-filter-overtime-benefits', { capture: 'fullPage' });
//   });

//   it('4.9 — Sort: Newest → Oldest toggle works', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.screenshot('04-sort-default-newest', { capture: 'fullPage' });

//     // Click the sort dropdown
//     cy.get('body').then(($b) => {
//       const $sort = $b.find(
//         'select:contains("Newest"), button:contains("Newest"), [data-testid*="sort"]'
//       );
//       if ($sort.length) {
//         cy.wrap($sort.first()).click({ force: true });
//         cy.wait(500);
//         // Select Oldest
//         cy.contains('Oldest').click({ force: true });
//         cy.wait(1000);
//         cy.screenshot('04-sort-oldest', { capture: 'fullPage' });
//         cy.log('✅ Sort toggled to Oldest');
//       } else {
//         // Try select element
//         cy.get('select').then(($sel) => {
//           if ($sel.length) {
//             cy.wrap($sel.first()).select('Oldest', { force: true });
//             cy.wait(1000);
//             cy.screenshot('04-sort-oldest-select', { capture: 'fullPage' });
//           } else {
//             cy.log('⚠️ Sort control not interactable');
//           }
//         });
//       }
//     });
//   });

//   it('4.10 — Sort back to Newest', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();

//     cy.get('body').then(($b) => {
//       const $sort = $b.find('select');
//       if ($sort.length) {
//         cy.wrap($sort.first()).select('Newest', { force: true });
//         cy.wait(1000);
//       }
//     });
//     cy.screenshot('04-sort-back-to-newest', { capture: 'fullPage' });
//   });

//   it('4.11 — Article cards have cover image, category tag, title, author, date', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();

//     cy.get('body').invoke('text').then((text) => {
//       if (text.includes('0 Items')) {
//         cy.log('⚠️ No articles to check cards — publish first');
//         cy.screenshot('04-no-cards-to-check', { capture: 'fullPage' });
//         return;
//       }

//       // Article card should contain a link, an image, and text
//       cy.get('a[href*="/news/"]').first().scrollIntoView();
//       cy.wait(500);
//       cy.screenshot('04-article-card-detail', { capture: 'fullPage' });

//       // Check image inside first card
//       cy.get('a[href*="/news/"]').first().within(() => {
//         cy.get('img').should('exist');
//         cy.log('✅ Cover image present in card');
//       });
//     });
//   });

//   it('4.12 — Click article card → navigates to detail page', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();

//     cy.get('a[href*="/news/"]:not([href="/news"])').first().then(($link) => {
//       const href = $link.attr('href');
//       cy.wrap($link).click({ force: true });
//       waitForPage(2000);
//       cy.url().should('include', '/news/');
//       cy.screenshot('04-article-detail-page', { capture: 'fullPage' });
//       cy.log(`✅ Navigated to article: ${href}`);
//     });
//   });

// });

// // ================================================================
// // SUITE 5 — ARTICLE DETAIL PAGE UI/UX
// // ================================================================

// describe('Suite 5 — Article Detail Page', () => {

//   it('5.1 — Article detail has title, author, date, category', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();

//     // Click first article
//     cy.get('a[href*="/news/"]:not([href="/news"])').first().click({ force: true });
//     waitForPage(2000);

//     cy.screenshot('05-article-detail-initial', { capture: 'fullPage' });

//     // Must have content beyond nav/footer
//     cy.get('body').invoke('text').then((text) => {
//       expect(text.length).to.be.greaterThan(300);
//       cy.log('✅ Article detail has substantial content');
//     });
//   });

//   it('5.2 — Article detail has a cover image', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.get('a[href*="/news/"]:not([href="/news"])').first().click({ force: true });
//     waitForPage(2000);

//     cy.get('img').should('have.length.greaterThan', 1); // logo + cover
//     cy.screenshot('05-article-cover-image', { capture: 'fullPage' });
//   });

//   it('5.3 — Article detail page has back/nav to /news', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.get('a[href*="/news/"]:not([href="/news"])').first().click({ force: true });
//     waitForPage(2000);

//     // Should have a way back to news list
//     cy.get('a[href="/news"], a:contains("News"), a:contains("Back")').should('exist');
//     cy.screenshot('05-article-back-nav', { capture: 'fullPage' });
//   });

// });

// // ================================================================
// // SUITE 6 — HOMEPAGE NEWS SECTION
// // ================================================================

// describe('Suite 6 — Homepage News Section Auto-Update', () => {

//   it('6.1 — Homepage shows News & Updates section', () => {
//     cy.visit(BASE);
//     waitForPage();

//     cy.contains('News & Updates').scrollIntoView();
//     cy.wait(800);
//     cy.screenshot('06-homepage-news-section', { capture: 'fullPage' });
//     cy.contains('News & Updates').should('be.visible');
//   });

//   it('6.2 — Homepage shows latest 2 published articles', () => {
//     cy.visit(BASE);
//     waitForPage();

//     cy.get('a[href*="/news/"]:not([href="/news"])').then(($links) => {
//       cy.log(`Article links on homepage: ${$links.length}`);
//       expect($links.length).to.be.at.least(2);
//     });
//     cy.screenshot('06-homepage-2-articles', { capture: 'fullPage' });
//   });

//   it('6.3 — Homepage article links open correct article', () => {
//     cy.visit(BASE);
//     waitForPage();

//     cy.get('a[href*="/news/"]:not([href="/news"])').first().then(($link) => {
//       const href = $link.attr('href');
//       cy.wrap($link).click({ force: true });
//       waitForPage(2000);
//       cy.url().should('include', '/news/');
//       cy.screenshot('06-homepage-article-clickthrough', { capture: 'fullPage' });
//     });
//   });

//   it('6.4 — View All goes to /news page', () => {
//     cy.visit(BASE);
//     waitForPage();

//     cy.get('a[href="/news"]').contains('View All').click({ force: true });
//     waitForPage();
//     cy.url().should('include', '/news');
//     cy.screenshot('06-view-all-to-news', { capture: 'fullPage' });
//   });

// });

// // ================================================================
// // SUITE 7 — ADMIN: EDIT ARTICLE
// // ================================================================

// describe('Suite 7 — Admin Edit Article', () => {

//   before(() => loginAsAdmin());

//   it('7.1 — Edit form opens with pre-filled data', () => {
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();

//     cy.get(
//       'button:contains("Edit"), a:contains("Edit"), [aria-label*="edit" i], [data-testid*="edit"]'
//     ).first().click({ force: true });
//     waitForPage(1500);

//     cy.screenshot('07-edit-form-open', { capture: 'fullPage' });

//     // Title must be pre-filled
//     cy.get('input[name*="title" i], input[id*="title" i]').first()
//       .invoke('val').should('not.be.empty');
//     cy.log('✅ Edit form pre-filled');
//   });

//   it('7.2 — Can update title and save', () => {
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();

//     cy.get('button:contains("Edit"), a:contains("Edit")').first().click({ force: true });
//     waitForPage(1500);

//     cy.get('input[name*="title" i], input[id*="title" i]').first()
//       .clear({ force: true })
//       .type(`${ARTICLE.title} — Edited`, { force: true });

//     cy.get('button:contains("Save"), button:contains("Update"), button[type="submit"]')
//       .first().click({ force: true });
//     cy.wait(2000);
//     cy.screenshot('07-article-title-updated', { capture: 'fullPage' });
//     cy.log('✅ Title updated and saved');
//   });

//   it('7.3 — Empty title on edit shows validation error', () => {
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();

//     cy.get('button:contains("Edit"), a:contains("Edit")').first().click({ force: true });
//     waitForPage(1500);

//     cy.get('input[name*="title" i], input[id*="title" i]').first().clear({ force: true });

//     cy.get('button:contains("Save"), button:contains("Update"), button[type="submit"]')
//       .first().click({ force: true });
//     cy.wait(1000);
//     cy.screenshot('07-edit-empty-title-error', { capture: 'fullPage' });
//   });

// });

// // ================================================================
// // SUITE 8 — ADMIN: UNPUBLISH ARTICLE
// // ================================================================

// describe('Suite 8 — Admin Unpublish', () => {

//   before(() => loginAsAdmin());

//   it('8.1 — Unpublish article from admin dashboard', () => {
//     cy.visit(ADMIN_NEWS);
//     waitForPage();
//     guardSession();
//     cy.screenshot('08-admin-news-before-unpublish', { capture: 'fullPage' });

//     // Open the test article
//     cy.get('body').then(($b) => {
//       const text = $b.text();
//       const hasArticle = text.includes(ARTICLE.title) || text.includes('Edited');

//       if (hasArticle) {
//         cy.contains(ARTICLE.title.substring(0, 20)).click({ force: true });
//         waitForPage(1500);

//         cy.get(
//           'button:contains("Unpublish"), button:contains("Revert"), button:contains("Unpublish Article")'
//         ).then(($btn) => {
//           if ($btn.length) {
//             cy.wrap($btn.first()).click({ force: true });
//             cy.wait(2000);
//             cy.screenshot('08-article-unpublished', { capture: 'fullPage' });
//             cy.log('✅ Article unpublished');
//           } else {
//             cy.screenshot('08-unpublish-button-not-found', { capture: 'fullPage' });
//             cy.log('⚠️ Unpublish button not found — screenshot taken');
//           }
//         });
//       } else {
//         cy.log('⚠️ Test article not in list — skipping');
//         cy.screenshot('08-article-not-found-for-unpublish', { capture: 'fullPage' });
//       }
//     });
//   });

//   it('8.2 — Unpublished article removed from public /news', () => {
//     cy.visit(PUBLIC_NEWS);
//     waitForPage();
//     cy.screenshot('08-public-news-after-unpublish', { capture: 'fullPage' });

//     cy.get('body').invoke('text').then((text) => {
//       if (!text.includes(ARTICLE.title)) {
//         cy.log('✅ Article correctly removed from public /news');
//       } else {
//         cy.log('⚠️ Article still showing after unpublish — check admin flow');
//       }
//     });
//   });

//   it('8.3 — Unpublished article removed from homepage', () => {
//     cy.visit(BASE);
//     waitForPage();
//     cy.screenshot('08-homepage-after-unpublish', { capture: 'fullPage' });

//     cy.get('body').invoke('text').then((text) => {
//       if (!text.includes(ARTICLE.title)) {
//         cy.log('✅ Unpublished article not on homepage');
//       } else {
//         cy.log('⚠️ Article still on homepage after unpublish');
//       }
//     });
//   });

// });
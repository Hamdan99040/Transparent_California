// transcal-validation.cy.js
// ============================================================
// TARGET : https://transcal.datazoro.com
// TESTED : Public pages + User login + Admin login
// ============================================================

const BASE  = 'https://transcal.datazoro.com';

const ADMIN = {
  email    : 'admin@transparentcalifornia.com',
  password : 'admin123456',
  label    : 'admin',
};

const USER  = {
  email    : 'needmorecoffee99040@gmail.com',
  password : '9892098920',
  label    : 'user',
};

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

const waitForHydration = () => {
  cy.get('body').should('be.visible');
  cy.wait(2500);
};

const dismissBanners = () => {
  const selectors = [
    '[data-testid="cookie-accept"]',
    'button:contains("Accept")',
    'button:contains("Got it")',
    'button:contains("Close")',
    '[aria-label="Close"]',
  ];
  selectors.forEach((sel) => {
    cy.get('body').then(($b) => {
      if ($b.find(sel).length) cy.get(sel).first().click({ force: true });
    });
  });
};

// ── BULLETPROOF LOGIN ────────────────────────────────────────
const loginAs = (creds) => {
  cy.clearCookies();
  cy.clearLocalStorage();

  cy.visit(`${BASE}/login`);
  waitForHydration();

  cy.screenshot(`login-page-before-${creds.label}`, { capture: 'fullPage' });

  // Fill email — tries every possible selector Next.js apps use
  cy.get(
    'input[type="email"], input[name="email"], input[id="email"], ' +
    'input[placeholder*="email" i], input[autocomplete="email"]'
  )
    .should('be.visible')
    .first()
    .click({ force: true })
    .clear({ force: true })
    .type(creds.email, { force: true, delay: 60 });

  // Fill password
  cy.get(
    'input[type="password"], input[name="password"], input[id="password"], ' +
    'input[placeholder*="password" i], input[autocomplete="current-password"]'
  )
    .should('be.visible')
    .first()
    .click({ force: true })
    .clear({ force: true })
    .type(creds.password, { force: true, delay: 60 });

  cy.screenshot(`login-filled-${creds.label}`, { capture: 'fullPage' });

  // Submit
  cy.get(
    'button[type="submit"], ' +
    'input[type="submit"], ' +
    'button:contains("Log in"), ' +
    'button:contains("Login"), ' +
    'button:contains("Sign in"), ' +
    'button:contains("Continue")'
  )
    .first()
    .click({ force: true });

  // Confirm redirect away from /login — up to 10s
  cy.url({ timeout: 10000 }).should('not.include', '/login');
  cy.wait(2000);

  cy.screenshot(`login-success-${creds.label}`, { capture: 'fullPage' });
  cy.log(`Logged in as ${creds.label} — ${creds.email}`);
};

// ─────────────────────────────────────────────────────────────
// SUITE 1 — PUBLIC PAGES
// ─────────────────────────────────────────────────────────────

describe('1 — Public Pages', () => {

  it('Homepage — search empty + newsletter', () => {
    cy.visit(BASE);
    waitForHydration();
    dismissBanners();
    cy.screenshot('pub-01-homepage-initial', { capture: 'fullPage' });

    cy.get('form').first().within(() => {
      cy.get('button[type="submit"], button:contains("Search")').first().click({ force: true });
    });
    cy.wait(1000);
    cy.screenshot('pub-02-homepage-search-empty', { capture: 'fullPage' });

    cy.get('input[type="email"]').last().scrollIntoView();
    cy.get('button:contains("Subscribe"), button[type="submit"]').last().click({ force: true });
    cy.wait(800);
    cy.screenshot('pub-03-homepage-newsletter-empty', { capture: 'fullPage' });
  });

  it('Login — empty submit + wrong credentials', () => {
    cy.visit(`${BASE}/login`);
    waitForHydration();
    cy.screenshot('pub-04-login-initial', { capture: 'fullPage' });

    // Empty submit
    cy.get(
      'button[type="submit"], input[type="submit"], button:contains("Log"), button:contains("Sign")'
    ).first().click({ force: true });
    cy.wait(1200);
    cy.screenshot('pub-05-login-empty-validation', { capture: 'fullPage' });

    // Wrong credentials
    cy.get('input[type="email"], input[name="email"]').first().clear().type('fake@fake.com', { force: true });
    cy.get('input[type="password"]').first().clear().type('wrongpass999', { force: true });
    cy.get('button[type="submit"], button:contains("Log"), button:contains("Sign")').first().click({ force: true });
    cy.wait(2000);
    cy.screenshot('pub-06-login-wrong-credentials', { capture: 'fullPage' });
  });

  it('Contact Us — empty + invalid email', () => {
    cy.visit(`${BASE}/contact`);
    waitForHydration();
    dismissBanners();
    cy.screenshot('pub-07-contact-initial', { capture: 'fullPage' });

    cy.get('button[type="submit"], button:contains("Send"), input[type="submit"]').first().click({ force: true });
    cy.wait(1200);
    cy.screenshot('pub-08-contact-empty-validation', { capture: 'fullPage' });

    cy.reload(); waitForHydration();
    cy.get('input[type="email"], input[name*="email"]').first().type('not-an-email@@', { force: true });
    cy.get('button[type="submit"], button:contains("Send")').first().click({ force: true });
    cy.wait(1000);
    cy.screenshot('pub-09-contact-bad-email', { capture: 'fullPage' });
  });

  it('Records Request — empty + mismatched email', () => {
    cy.visit(`${BASE}/records-request`);
    waitForHydration();
    dismissBanners();
    cy.screenshot('pub-10-records-request-initial', { capture: 'fullPage' });

    cy.get('button[type="submit"], button:contains("Submit")').first().click({ force: true });
    cy.wait(1200);
    cy.screenshot('pub-11-records-request-empty', { capture: 'fullPage' });

    cy.reload(); waitForHydration();
    cy.get('input[name*="first"], input[placeholder*="First"]').first().type('Test', { force: true });
    cy.get('input[name*="last"],  input[placeholder*="Last"]').first().type('User', { force: true });
    cy.get('input[type="email"]').eq(0).type('test@example.com', { force: true });
    cy.get('input[type="email"]').eq(1).type('mismatch@other.com', { force: true });
    cy.get('button[type="submit"], button:contains("Submit")').first().click({ force: true });
    cy.wait(1000);
    cy.screenshot('pub-12-records-request-email-mismatch', { capture: 'fullPage' });
  });

  it('Donate page', () => {
    cy.visit(`${BASE}/donate`);
    waitForHydration();
    dismissBanners();
    cy.screenshot('pub-13-donate-initial', { capture: 'fullPage' });

    cy.get('body').then(($b) => {
      if ($b.find('button[type="submit"], input[type="submit"]').length) {
        cy.get('button[type="submit"], input[type="submit"]').first().click({ force: true });
        cy.wait(1000);
        cy.screenshot('pub-14-donate-empty-validation', { capture: 'fullPage' });
      }
    });
  });

  it('Salaries search — empty', () => {
    cy.visit(`${BASE}/salaries`);
    waitForHydration();
    dismissBanners();
    cy.screenshot('pub-15-salaries-initial', { capture: 'fullPage' });

    cy.get('button[type="submit"], button:contains("Search")').then(($b) => {
      if ($b.length) { cy.wrap($b.first()).click({ force: true }); cy.wait(1000); }
    });
    cy.screenshot('pub-16-salaries-empty-search', { capture: 'fullPage' });
  });

  it('Pensions search — empty', () => {
    cy.visit(`${BASE}/pensions`);
    waitForHydration();
    dismissBanners();
    cy.screenshot('pub-17-pensions-initial', { capture: 'fullPage' });

    cy.get('button[type="submit"], button:contains("Search")').then(($b) => {
      if ($b.length) { cy.wrap($b.first()).click({ force: true }); cy.wait(1000); }
    });
    cy.screenshot('pub-18-pensions-empty-search', { capture: 'fullPage' });
  });

});

// ─────────────────────────────────────────────────────────────
// SUITE 2 — LOGGED IN AS USER
// ─────────────────────────────────────────────────────────────

describe('2 — User Authenticated Pages', () => {

  before(() => {
    loginAs(USER);
  });

  const userRoutes = [
    '/profile',
    '/settings',
    '/account',
    '/dashboard',
    '/my-account',
    '/user/settings',
  ];

  userRoutes.forEach((route, i) => {
    it(`User — ${route}`, () => {
      cy.visit(`${BASE}${route}`, { failOnStatusCode: false });
      waitForHydration();

      cy.url().then((url) => {
        // If session expired, re-login
        if (url.includes('/login')) {
          cy.log(`Session expired on ${route} — re-logging in as user`);
          loginAs(USER);
          cy.visit(`${BASE}${route}`, { failOnStatusCode: false });
          waitForHydration();
        }

        const idx = String(i + 1).padStart(2, '0');
        cy.screenshot(`user-${idx}${route.replace(/\//g, '-')}-initial`, { capture: 'fullPage' });

        cy.get('body').then(($b) => {
          const formCount = $b.find('form').length;
          if (!formCount) return;

          for (let fi = 0; fi < formCount; fi++) {
            cy.get('form').eq(fi).within(() => {
              cy.get(
                'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"])'
              ).each(($inp) => cy.wrap($inp).clear({ force: true }));

              cy.get('button[type="submit"], input[type="submit"]').then(($btn) => {
                if ($btn.length) cy.wrap($btn.first()).click({ force: true });
              });
            });

            cy.wait(1000);
            cy.screenshot(`user-${idx}${route.replace(/\//g, '-')}-form${fi + 1}-validation`, { capture: 'fullPage' });
            cy.visit(`${BASE}${route}`, { failOnStatusCode: false });
            waitForHydration();
          }
        });
      });
    });
  });

});

// ─────────────────────────────────────────────────────────────
// SUITE 3 — LOGGED IN AS ADMIN
// ─────────────────────────────────────────────────────────────

describe('3 — Admin Authenticated Pages', () => {

  before(() => {
    loginAs(ADMIN);
  });

  const adminRoutes = [
    '/admin',
    '/admin/dashboard',
    '/admin/users',
    '/admin/users/new',
    '/admin/settings',
    '/admin/reports',
    '/admin/organizations',
    '/dashboard',
  ];

  adminRoutes.forEach((route, i) => {
    it(`Admin — ${route}`, () => {
      cy.visit(`${BASE}${route}`, { failOnStatusCode: false });
      waitForHydration();

      cy.url().then((url) => {
        // If session expired, re-login
        if (url.includes('/login')) {
          cy.log(`Session expired on ${route} — re-logging in as admin`);
          loginAs(ADMIN);
          cy.visit(`${BASE}${route}`, { failOnStatusCode: false });
          waitForHydration();
        }

        const idx = String(i + 1).padStart(2, '0');
        cy.screenshot(`admin-${idx}${route.replace(/\//g, '-')}-initial`, { capture: 'fullPage' });

        cy.get('body').then(($b) => {
          const formCount = $b.find('form').length;
          if (!formCount) return;

          for (let fi = 0; fi < formCount; fi++) {
            cy.get('form').eq(fi).within(() => {
              cy.get(
                'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"])'
              ).each(($inp) => cy.wrap($inp).clear({ force: true }));

              cy.get('button[type="submit"], input[type="submit"]').then(($btn) => {
                if ($btn.length) cy.wrap($btn.first()).click({ force: true });
              });
            });

            cy.wait(1000);
            cy.screenshot(`admin-${idx}${route.replace(/\//g, '-')}-form${fi + 1}-validation`, { capture: 'fullPage' });
            cy.visit(`${BASE}${route}`, { failOnStatusCode: false });
            waitForHydration();
          }
        });
      });
    });
  });

});
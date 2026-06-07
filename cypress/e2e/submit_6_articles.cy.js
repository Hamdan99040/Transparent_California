// ================================================================
// Transparent California — News Article Submission
// LOGIN : once at start, stays alive for all 6 articles
// IMAGES: article1.png–article6.png (cover) + avatar.png (avatar)
// FIXED : - cy.fixture() inline (no alias race conditions)
//         - contenteditable typed correctly (no .clear crash)
//         - form fields filled in exact visual order of the page
//         - testIsolation:false keeps JWT/cookies between tests
// ================================================================

const BASE_URL    = 'https://transcal.datazoro.com';
const LOGIN_URL   = `${BASE_URL}/login`;
const NEWS_NEW    = `${BASE_URL}/admin-dashboard/news/new`;
const NEWS_ADMIN  = `${BASE_URL}/admin-dashboard/news`;
const NEWS_PUBLIC = `${BASE_URL}/news`;

const EMAIL    = 'admin@transparentcalifornia.com';
const PASSWORD = 'admin123456';

// ── Article data ─────────────────────────────────────────────
const ARTICLES = [
  {
    title     : 'United Nations Foundation: Driving Global Change in 2025',
    slug      : 'un-foundation-global-change-2025',
    summary   : 'The United Nations Foundation bridges the gap between the UN and people worldwide, funding climate, health, and gender equality initiatives.',
    coverImage: 'article1.png',
    author    : 'James Whitfield',
    avatar    : 'avatar.png',
    categories: ['Agency Reports', 'Explainers'],
    status    : 'Published',
    content   : 'The United Nations Foundation was established in 1998 with a historic one billion dollar gift from Ted Turner. The organization has raised over three billion dollars to support UN causes and built partnerships with more than 40 countries worldwide. In 2025 the Foundation focuses on combating climate change advancing universal health coverage and closing the gender data gap. The Clean Cooking program provided access to solutions for over 150 million households in sub-Saharan Africa and South Asia. Major corporations pledged 800 million dollars to support UN Sustainable Development Goals. The Foundation aims to mobilize five billion dollars by 2030.',
  },
  {
    title     : 'World Health Organization: Global Health Priorities 2025',
    slug      : 'who-global-health-priorities-2025',
    summary   : 'The WHO outlines its 2025 agenda targeting pandemic preparedness, antimicrobial resistance, and expanding mental health services globally.',
    coverImage: 'article2.png',
    author    : 'Dr. Sarah Okonkwo',
    avatar    : 'avatar.png',
    categories: ['Agency Reports', 'Salary Analysis'],
    status    : 'Published',
    content   : 'The World Health Organization is responsible for international public health coordinating efforts for 194 member states since 1948. In 2025 the WHO launched the Global Health Security Accord signed by 127 nations mandating minimum stockpiles of essential medicines. Antimicrobial resistance is one of the top 10 global public health threats with over one million deaths attributed to it in 2024. The WHO launched a 2.5 billion dollar global action plan for new antibiotics. The Mental Health Action Plan 2025 to 2030 aims to reach 500 million additional patients. The WHO budget for 2025 stands at 6.8 billion dollars.',
  },
  {
    title     : 'Bill and Melinda Gates Foundation: 25 Years of Impact',
    slug      : 'gates-foundation-25-years-impact',
    summary   : 'The Gates Foundation marks its 25th anniversary reflecting on global health poverty alleviation and education achievements while setting bold new goals.',
    coverImage: 'article3.png',
    author    : 'Michelle Torres',
    avatar    : 'avatar.png',
    categories: ['Explainers', 'Trends'],
    status    : 'Published',
    content   : 'The Bill and Melinda Gates Foundation established in 2000 is the largest private charitable foundation in the world with an endowment of over 75 billion dollars. The Foundation has disbursed more than 65 billion dollars in grants since founding. Key achievements include contributing to the near-eradication of wild poliovirus reducing child mortality by 50 percent since 2000 and distributing over 4.5 billion vaccine doses through the GAVI Alliance. The High Schools for Excellence program supported over 2000 schools with a 22 percent improvement in graduation rates. The Foundation committed nine billion dollars to address food security in Africa and South Asia.',
  },
  {
    title     : 'Red Cross International: Humanitarian Response in a Climate Crisis',
    slug      : 'red-cross-humanitarian-climate-crisis-2025',
    summary   : 'The ICRC ramps up global humanitarian response as climate disasters and armed conflicts displace a record 120 million people in 2025.',
    coverImage: 'article4.png',
    author    : 'Antoine Leblanc',
    avatar    : 'avatar.png',
    categories: ['Agency Reports', 'Overtime & Benefits'],
    status    : 'Published',
    content   : 'Founded in 1863 the International Committee of the Red Cross operates in over 100 countries with nearly 20000 staff protecting lives and dignity of victims of armed conflict. In 2025 over 120 million people are displaced globally a record high due to armed conflicts and climate-induced disasters. The ICRC responded to 74 active humanitarian crises up from 58 in 2023. Climate-related disasters now account for 38 percent of emergency deployments. Flooding in Pakistan Bangladesh and West Africa required 450 million dollars in emergency aid in 2024. The Water and Habitat program provided clean water to over 30 million people. The 2025 budget is 600 million dollars short of what is needed.',
  },
  {
    title     : 'Amnesty International: Human Rights Under Pressure 2025',
    slug      : 'amnesty-international-human-rights-2025',
    summary   : 'Amnesty International 2025 report documents rising authoritarianism press freedom erosion and criminalization of protest across 68 countries.',
    coverImage: 'article5.png',
    author    : 'Priya Nair',
    avatar    : 'avatar.png',
    categories: ['Explainers', 'Trends'],
    status    : 'Published',
    content   : 'Amnesty International founded in 1961 is a global movement of over 10 million members campaigning for human rights worldwide. The 2025 Global Human Rights Report documented violations in 152 countries with rising authoritarianism as the defining trend of the decade. Over 68 countries introduced legislation restricting freedom of assembly speech or the press. Amnesty recorded 312 journalists imprisoned in 2024 the highest in organization history. The My Body My Rights campaign mobilized over 3 million activists across 70 countries. Amnesty work contributed to the release of 143 prisoners of conscience and abolition of the death penalty in four additional countries.',
  },
  {
    title     : 'World Bank Group: Financing a Sustainable Future 2025',
    slug      : 'world-bank-sustainable-future-2025',
    summary   : 'The World Bank commits 125 billion dollars over three years to tackle poverty climate change and infrastructure gaps in developing economies.',
    coverImage: 'article6.png',
    author    : 'Carlos Mendez',
    avatar    : 'avatar.png',
    categories: ['Salary Analysis', 'Agency Reports', 'Trends'],
    status    : 'Published',
    content   : 'The World Bank Group established in 1944 provides loans grants and technical assistance to 189 member countries for development projects. In 2025 the World Bank unveiled a 125 billion dollar commitment over three years to address poverty climate change and infrastructure deficits representing a 35 percent increase over previous lending levels. Sub-Saharan Africa receives 48 billion dollars for energy transition projects digital infrastructure and healthcare. The Africa Energy Transition Accelerator aims to connect 300 million people to clean electricity by 2030. The ID4D initiative has helped over 1.1 billion people obtain legal digital identities since 2017.',
  },
];

// ── Upload helper: loads fixture fresh inline — no alias races ─
function uploadImage(inputIndex, filename) {
  cy.fixture(filename, 'base64').then((base64) => {
    cy.get('input[type="file"]')
      .eq(inputIndex)
      .selectFile(
        {
          contents : Cypress.Buffer.from(base64, 'base64'),
          fileName : filename,
          mimeType : 'image/png',
        },
        { force: true }
      );
  });
  cy.wait(1500); // let server acknowledge the upload
}

// ── Rich-text editor: works with ProseMirror / contenteditable ─
function fillEditor(text) {
  cy.get('.ProseMirror, [contenteditable="true"], .ql-editor')
    .first()
    .scrollIntoView()
    .click({ force: true });
  cy.wait(200);
  // Select-all then delete any placeholder text, then type content
  cy.focused().type('{selectall}{del}', { force: true });
  cy.wait(100);
  cy.focused().type(text, { delay: 0, force: true });
}

// ── Fill and submit one article ────────────────────────────────
function submitArticle(article) {

  cy.visit(NEWS_NEW);

  // Hard guard — if session died we'd land on /login not /news/new
  cy.url({ timeout: 12000 }).should('include', '/news/new');
  cy.contains('New Article', { timeout: 10000 }).should('be.visible');

  // 1. TITLE
  cy.get('input[placeholder="Article title"]')
    .should('be.visible')
    .type(article.title, { delay: 20 });

  // 2. SLUG — wait for auto-fill debounce, then fill only if empty
  cy.wait(700);
  cy.get('input[placeholder="url-slug"]').then(($el) => {
    if (!$el.val()) {
      cy.wrap($el).type(article.slug, { delay: 15 });
    }
  });

  // 3. SUMMARY
  cy.get('textarea').first()
    .should('be.visible')
    .type(article.summary, { delay: 5 });

  // 4. COVER IMAGE  (file input index 0 — matches form visual order)
  uploadImage(0, article.coverImage);

  // 5. AUTHOR NAME
  cy.get('input[placeholder="Full name"]')
    .should('be.visible')
    .type(article.author, { delay: 20 });

  // 6. AUTHOR AVATAR  (file input index 1)
  uploadImage(1, article.avatar);

  // 7. CATEGORIES
  article.categories.forEach((cat) => {
    cy.contains('label', cat)
      .find('input[type="checkbox"]')
      .check({ force: true })
      .should('be.checked');
  });

  // 8. STATUS
  cy.get('select').first().select(article.status);
  cy.wait(200);

  // 9. CONTENT (rich text / ProseMirror)
  fillEditor(article.content);
  cy.wait(400);

  // 10. SUBMIT — scroll down first so button is in viewport
  cy.scrollTo('bottom', { duration: 300 });
  cy.wait(300);

  cy.get('button[type="submit"]').should('exist').click({ force: true });

  // Confirm: must leave /news/new and must NOT land on /login
  cy.url({ timeout: 20000 }).should((url) => {
    expect(url).not.to.include('/news/new');
    expect(url).not.to.include('/login');
  });

  cy.log(`✅ Done → ${article.title}`);
}

// ================================================================
// SUITE 1 — Login ONCE then submit all 6 articles back-to-back
//   testIsolation: false  →  JWT token / cookies are NEVER cleared
//   before()              →  login runs exactly one time
// ================================================================
describe(
  'Submit 6 World Foundation Articles',
  { testIsolation: false },
  () => {

    // ── Single login before everything ──────────────────────────
    before(() => {
      cy.visit(LOGIN_URL);
      cy.get('input[type="email"], input[name="email"]')
        .first().type(EMAIL, { delay: 20 });
      cy.get('input[type="password"], input[name="password"]')
        .first().type(PASSWORD, { delay: 20 });
      cy.get('button[type="submit"]').click();
      cy.url({ timeout: 15000 }).should('include', 'admin-dashboard');
      cy.log('🔐 Logged in — session will persist for all 6 articles');
    });

    it('[1/6] United Nations Foundation', () => submitArticle(ARTICLES[0]));
    it('[2/6] World Health Organization',  () => submitArticle(ARTICLES[1]));
    it('[3/6] Gates Foundation',           () => submitArticle(ARTICLES[2]));
    it('[4/6] Red Cross International',    () => submitArticle(ARTICLES[3]));
    it('[5/6] Amnesty International',      () => submitArticle(ARTICLES[4]));
    it('[6/6] World Bank Group',           () => submitArticle(ARTICLES[5]));

  }
);

// ================================================================
// SUITE 2 — Admin list: verify all 6 saved
// ================================================================
describe(
  'Admin Verification — All 6 Articles Saved',
  { testIsolation: false },
  () => {

    before(() => {
      cy.visit(LOGIN_URL);
      cy.get('input[type="email"], input[name="email"]').first().type(EMAIL);
      cy.get('input[type="password"], input[name="password"]').first().type(PASSWORD);
      cy.get('button[type="submit"]').click();
      cy.url({ timeout: 15000 }).should('include', 'admin-dashboard');
    });

    it('All 6 titles appear in the admin news list', () => {
      cy.visit(NEWS_ADMIN);
      ARTICLES.forEach((a) => {
        cy.contains(a.title, { timeout: 10000 }).should('be.visible');
      });
    });

    it('Published filter shows results', () => {
      cy.visit(NEWS_ADMIN);
      cy.get('select').first().select('Published');
      cy.wait(1000);
      cy.get('table tbody tr, [class*="row"]').should('have.length.greaterThan', 0);
    });

    it('Published stat count is greater than 0', () => {
      cy.visit(NEWS_ADMIN);
      cy.contains(/published/i)
        .closest('[class*="card"], div')
        .find('span, p, h2, h3, strong')
        .first()
        .invoke('text')
        .then((t) => expect(parseInt(t)).to.be.greaterThan(0));
    });
  }
);

// ================================================================
// SUITE 3 — Public /news page: full functional + UI/UX QA
// ================================================================
describe(
  'Public /news Page — Full QA',
  { testIsolation: false },
  () => {

    it('PUB-01 | Responds HTTP 200',             () => cy.request(NEWS_PUBLIC).its('status').should('eq', 200));

    it('PUB-02 | Page title is not empty', () => {
      cy.visit(NEWS_PUBLIC);
      cy.title().should('not.be.empty');
    });

    it('PUB-03 | All 6 article titles visible publicly', () => {
      cy.visit(NEWS_PUBLIC);
      ARTICLES.forEach((a) => cy.contains(a.title, { timeout: 12000 }).should('be.visible'));
    });

    it('PUB-04 | Article cards render with title and link', () => {
      cy.visit(NEWS_PUBLIC);
      cy.get('article, [class*="card"], [class*="post"]').first().within(() => {
        cy.get('h1, h2, h3').should('not.be.empty');
        cy.get('a').should('have.attr', 'href');
      });
    });

    it('PUB-05 | No broken images', () => {
      cy.visit(NEWS_PUBLIC);
      cy.get('img').each(($img) =>
        expect($img[0].naturalWidth, `Broken: ${$img.attr('src')}`).to.be.greaterThan(0)
      );
    });

    it('PUB-06 | Clicking article opens its detail page', () => {
      cy.visit(NEWS_PUBLIC);
      cy.get('a[href*="/news/"]').not('[href="/news"]').not('[href="/news/"]').first().then(($a) => {
        const url = $a.attr('href').startsWith('http') ? $a.attr('href') : `${BASE_URL}${$a.attr('href')}`;
        cy.visit(url);
        cy.get('h1, h2').should('be.visible').and('not.be.empty');
      });
    });

    it('PUB-07 | Detail page has content body and author name', () => {
      cy.visit(NEWS_PUBLIC);
      cy.get('a[href*="/news/"]').not('[href="/news"]').not('[href="/news/"]').first().then(($a) => {
        const url = $a.attr('href').startsWith('http') ? $a.attr('href') : `${BASE_URL}${$a.attr('href')}`;
        cy.visit(url);
        cy.get('p, [class*="content"], [class*="body"]').should('exist');
        cy.get('body').then(($b) => {
          expect(ARTICLES.some((a) => $b.text().includes(a.author))).to.be.true;
        });
      });
    });

    it('PUB-08 | Back button returns to /news', () => {
      cy.visit(NEWS_PUBLIC);
      cy.get('a[href*="/news/"]').not('[href="/news"]').not('[href="/news/"]').first().then(($a) => {
        const url = $a.attr('href').startsWith('http') ? $a.attr('href') : `${BASE_URL}${$a.attr('href')}`;
        cy.visit(url);
        cy.go('back');
        cy.url().should('include', '/news');
      });
    });

    it('PUB-09 | Draft articles NOT visible publicly',   () => { cy.visit(NEWS_PUBLIC); cy.contains(/\bdraft\b/i).should('not.exist'); });
    it('PUB-10 | Category labels appear on page',        () => {
      cy.visit(NEWS_PUBLIC);
      cy.get('body').then(($b) =>
        expect(['Agency Reports','Explainers','Trends','Salary Analysis'].some((c) => $b.text().includes(c))).to.be.true
      );
    });

    it('PUB-11 | No JS console errors on load', () => {
      cy.visit(NEWS_PUBLIC, { onBeforeLoad(win) { cy.stub(win.console, 'error').as('err'); } });
      cy.get('@err').should('not.have.been.called');
    });

    it('PUB-12 | Mobile responsive  (375×812)',  () => { cy.viewport(375,  812);  cy.visit(NEWS_PUBLIC); cy.get('h1,h2,h3').first().should('be.visible'); });
    it('PUB-13 | Tablet responsive  (768×1024)', () => { cy.viewport(768, 1024);  cy.visit(NEWS_PUBLIC); cy.get('body').should('be.visible'); });
    it('PUB-14 | Desktop responsive (1440×900)', () => { cy.viewport(1440,  900); cy.visit(NEWS_PUBLIC); cy.get('body').should('be.visible'); });

    it('PUB-15 | Nav links have valid hrefs', () => {
      cy.visit(NEWS_PUBLIC);
      cy.get('nav a, header a').each(($a) => cy.wrap($a).should('have.attr', 'href').and('not.be.empty'));
    });

    it('PUB-16 | Footer is present',          () => { cy.visit(NEWS_PUBLIC); cy.get('footer, [class*="footer"]').should('exist'); });

    it('PUB-17 | Page loads under 6 seconds', () => {
      const t = Date.now();
      cy.visit(NEWS_PUBLIC).then(() => expect(Date.now() - t).to.be.lessThan(6000));
    });
  }
);
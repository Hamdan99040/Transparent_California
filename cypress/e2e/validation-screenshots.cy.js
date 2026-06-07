// // validation-screenshots.cy.js
// // ---------------------------------------------------------
// // What this does:
// //   1. Visits your target URL
// //   2. Finds every <form> on the page
// //   3. Tries to submit each one empty (triggers HTML5 + custom validation)
// //   4. Takes a full-page screenshot after each submission attempt
// //   5. Also separately screenshots any standalone inputs outside forms
// // ---------------------------------------------------------

// const TARGET_URL = 'http://localhost:3000'; // <-- CHANGE THIS to your site URL

// describe('Validation Screenshots', () => {

//   it('Screenshots every form after triggering validation', () => {

//     cy.visit(TARGET_URL);

//     // Wait for page to fully load
//     cy.get('body').should('be.visible');

//     // Count how many forms exist on the page
//     cy.get('form').then(($forms) => {

//       if ($forms.length === 0) {
//         cy.log('No <form> elements found on this page');
//         cy.screenshot('no-forms-found');
//         return;
//       }

//       cy.log(`Found ${$forms.length} form(s) on the page`);

//       // Loop through each form
//       $forms.each((index, form) => {

//         cy.wrap(form).within(() => {

//           // Try to find and click a submit button inside this form
//           cy.root().find(
//             'button[type="submit"], input[type="submit"], button:not([type="button"]):not([type="reset"])'
//           ).then(($submitBtn) => {

//             if ($submitBtn.length > 0) {
//               // Click the first submit button — this triggers browser validation
//               cy.wrap($submitBtn.first()).click({ force: true });
//             } else {
//               cy.log(`Form ${index + 1}: No submit button found, submitting via form directly`);
//               cy.root().submit();
//             }

//           });

//         });

//         // Small wait to let validation messages appear (CSS transitions etc.)
//         cy.wait(500);

//         // Screenshot the full page to capture all validation messages
//         cy.screenshot(`form-${index + 1}-validation`, {
//           capture: 'fullPage',
//         });

//         cy.log(`Screenshot taken for form ${index + 1}`);

//         // Reload before testing the next form (so state is clean)
//         if (index < $forms.length - 1) {
//           cy.visit(TARGET_URL);
//           cy.wait(500);
//         }

//       });

//     });

//   });


//   it('Screenshots standalone inputs (outside any form) with validation attributes', () => {

//     cy.visit(TARGET_URL);
//     cy.get('body').should('be.visible');

//     // Find inputs outside <form> that have validation attributes
//     cy.get(
//       'input[required]:not(form input), textarea[required]:not(form textarea), select[required]:not(form select)'
//     ).then(($inputs) => {

//       if ($inputs.length === 0) {
//         cy.log('No standalone required inputs found outside forms');
//         return;
//       }

//       cy.log(`Found ${$inputs.length} standalone required input(s)`);
//       cy.screenshot('standalone-inputs-validation', { capture: 'fullPage' });

//     });

//   });


//   it('Captures all input fields with validation attributes (pattern, minlength, min, max)', () => {

//     cy.visit(TARGET_URL);
//     cy.get('body').should('be.visible');

//     // Type invalid data into fields that have pattern/minlength constraints
//     cy.get('input[pattern], input[minlength], input[min], input[max]').then(($inputs) => {

//       if ($inputs.length === 0) {
//         cy.log('No pattern/minlength/min/max inputs found');
//         return;
//       }

//       $inputs.each((i, input) => {
//         const tag = input.tagName.toLowerCase();
//         const type = input.type || 'text';

//         // Type something intentionally wrong to trigger pattern/length validation
//         if (type === 'email') {
//           cy.wrap(input).clear().type('notanemail', { force: true });
//         } else if (type === 'number') {
//           cy.wrap(input).clear().type('-9999', { force: true });
//         } else if (type === 'url') {
//           cy.wrap(input).clear().type('notaurl', { force: true });
//         } else {
//           cy.wrap(input).clear().type('x', { force: true }); // too short for minlength
//         }

//       });

//       // Try to submit the nearest form or scroll to show errors
//       cy.get('form').first().find(
//         'button[type="submit"], input[type="submit"]'
//       ).first().click({ force: true });

//       cy.wait(500);
//       cy.screenshot('pattern-validation-errors', { capture: 'fullPage' });

//     });

//   });

// });
// Full create event flow (Adult + Youth) built on Youth-only flow for non-payment sections

describe('USA Flag Admin - Create Event (Full Flow)', () => {
  const paths = {
    logo: 'cypress/fixtures/logo/imagesa.png',
    cover1: 'cypress/fixtures/cover1.jpg',
    cover2: 'cypress/fixtures/cover2.jpg',
    addOnLogo: 'cypress/fixtures/logo/imagesa.png',
  };

  before(() => {
    cy.visit('/login');
    cy.get('#email').clear().type(Cypress.env('ADMIN_EMAIL'));
    cy.get('#password').clear().type(Cypress.env('ADMIN_PASSWORD'));
    
    // Click checkbox
    cy.get('body').then(($body) => {
      if ($body.find('input[type="checkbox"]').length > 0) {
        cy.get('input[type="checkbox"]').check({ force: true });
      } else {
        cy.get('div.w-5.h-5').first().click({ force: true });
      }
    });
    
    cy.get('button[type="submit"]').click();
    cy.location('pathname', { timeout: 20000 }).should('not.contain', 'login');
  });

  it('creates a new event with adult and youth registrations, bracket and add-ons', () => {
    // ========== DETAILS SECTION ==========
    cy.contains('li', /events/i, { timeout: 20000 }).click();
    cy.wait(2000);

    // Create New Event
    cy.get('span.mr-1 svg').first().click();
    cy.wait(2000);

    // Upload logo
    cy.get('input[type="file"]').first().selectFile(paths.logo, { force: true });
    cy.wait(2000);

    // Tournament Name
    cy.get('input[name="details.tournamentName"]').clear().type('Power Play Football League');
    
    // Description
    cy.get('textarea[name="details.description"]').clear().type(
      'YOUR NEW HOME FOR SMALL-SIDED SPORTS\n' +
      'We are delighted to inform you that Powerplay has successfully joined forces with Powerleague, combining our strengths to provide you with an even better sports experience.\n\n' +
      'As part of this transition, all Powerplay customers will need to reset their passwords to access the Powerleague system. This is essential to ensure you can continue to access your account, fixtures, and more without any interruptions.\n\n' +
      'To reset your password, access your account, and update your payment details, please click here.\n\n' +
      'If you encounter any issues or have any questions, our support team is here to help. You can reach us at enquiries@powerleague.com or call us at 0800 567 0757.\n\n' +
      'Welcome to the Powerleague team.'
    );

    // Upload Cover Photo in Details section
    cy.contains('p.text-sm.font-medium.text-gray-600', 'Upload Cover Photo')
      .parents('div.border-dashed')
      .find('input[type="file"]')
      .selectFile(paths.cover1, { force: true });
    cy.wait(2000);

    // Timezone
    cy.get('div.flex.items-center.justify-between.w-full.mx-auto').click();
    cy.wait(1000);
    cy.get('input[placeholder="Search..."]').type('America/Chicago');
    cy.contains('span', 'America/Chicago').click();

    // Location
    cy.get('input[name="details.location"]').clear().type('Chicago');

    // Classification -> Leagues (robust open + select)
    cy.contains('label', /Classification/i)
      .parent()
      .find("button[role='combobox'][data-slot='select-trigger']")
      .first()
      .click({ force: true });
    
    cy.wait(1500);
    
    // Wait for dropdown options to be visible
    cy.get('body').then(($body) => {
      const searchInput = $body.find('input[placeholder="Search..."]');
      if (searchInput.length > 0) {
        cy.wrap(searchInput).first().clear().type('Leagues', { force: true });
        cy.wait(800);
      }
    });
    
    // Find and click Leagues option - try multiple approaches
    cy.get('body').then(($body) => {
      const leaguesSpan = $body.find('span').filter((i, el) => 
        Cypress.$(el).text().trim() === 'Leagues' || 
        Cypress.$(el).text().trim().toLowerCase() === 'leagues'
      );
      
      if (leaguesSpan.length > 0) {
        cy.wrap(leaguesSpan.first())
          .scrollIntoView()
          .should('be.visible')
          .click({ force: true });
      } else {
        const leaguesDiv = $body.find('div').filter((i, el) => 
          Cypress.$(el).text().trim() === 'Leagues'
        );
        if (leaguesDiv.length > 0) {
          cy.wrap(leaguesDiv.first())
            .scrollIntoView()
            .should('be.visible')
            .click({ force: true });
        } else {
          cy.contains(/^Leagues$/i)
            .scrollIntoView()
            .should('be.visible')
            .click({ force: true });
        }
      }
    });
    
    cy.wait(1500);
    
    // Verify selection worked - check if button text changed
    cy.contains('label', /Classification/i)
      .parent()
      .find("button[role='combobox'][data-slot='select-trigger']")
      .first()
      .invoke('text')
      .should(($text) => {
        expect($text.trim()).to.match(/Leagues/i);
      });

    // Dates and Times - Using proper date format YYYY-MM-DD for Cypress
    cy.get('input[name="details.startDate"]').clear().type('2025-10-25');
    cy.get('input[name="details.endDate"]').clear().type('2025-11-10');
    // Times must be typed as HH:mm for inputs with type="time"
    cy.get('input[name="details.startTime"]').clear().type('10:00', { force: true }).blur();
    cy.get('input[name="details.startTime"]').should('have.value', '10:00');
    cy.get('input[name="details.endTime"]').clear().type('10:02', { force: true }).blur();
    cy.get('input[name="details.endTime"]').should('have.value', '10:02');
    cy.get('input[name="details.checkInOpeningDate"]').clear().type('2025-10-25');
    cy.get('input[name="details.checkInClosingDate"]').clear().type('2025-11-10');
    cy.get('input[name="details.checkInOpeningTime"]').clear().type('10:00', { force: true }).blur();
    cy.get('input[name="details.checkInOpeningTime"]').should('have.value', '10:00');
    cy.get('input[name="details.checkInClosingTime"]').clear().type('10:02', { force: true }).blur();
    cy.get('input[name="details.checkInClosingTime"]').should('have.value', '10:02');

    // Click Preview button if it exists (optional)
    cy.get('body').then(($body) => {
      if ($body.find('button').filter((i, el) => Cypress.$(el).text().includes('Preview')).length > 0) {
        cy.contains('button', 'Preview').scrollIntoView().click({ force: true });
        cy.wait(1500);
      }
    });

    // Click Next to Payment section
    cy.contains('button[data-slot="button"]', /^Next\b/i).scrollIntoView().click({ force: true });
    cy.wait(2000);

    // ========== PAYMENT SECTION - BOTH (ADULT + YOUTH) ==========
    
    // Enable "Both" checkbox (kept from full flow)
    cy.get('button#both-checkbox[role="checkbox"]').then($cb => {
      const isChecked = $cb.attr('aria-checked') === 'true';
      if (!isChecked) {
        cy.wrap($cb)
          .scrollIntoView()
          .click({ force: true })
          .should('have.attr', 'aria-checked', 'true');
      }
    });

    cy.wait(2000);

    // ===== Adult Registration (kept from full flow) =====
    cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i, { timeout: 20000 })
      .scrollIntoView({ offset: { top: -100 } })
      .should('be.visible')
      .parents('[data-slot="card-header"]').first()
      .within(() => {
        cy.contains('div[data-slot="card-description"]', /^Add details for adult registration$/i)
          .should('be.visible');
      });
    cy.wait(2000);

    // Adult Style → 5v5 Contact
    cy.get('body').then(($body) => {
      const styleButton = $body.find('button#_r_1p_-form-item');
      if (styleButton.length > 0) {
        cy.get('button#_r_1p_-form-item').click({ force: true });
      } else {
        cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Style/i.test(Cypress.$(el).text()))
          .first()
          .parent()
          .find("button[role='combobox'], select")
          .first()
          .click({ force: true });
      }
    });
    cy.wait(1500);
    cy.get('body').then(($body) => {
      const option = $body.find('span, div').filter((i, el) => {
        const text = Cypress.$(el).text().trim();
        return text === '5v5 Contact' || text.toLowerCase() === '5v5 contact';
      });
      if (option.length > 0) {
        cy.wrap(option.first()).should('be.visible').click({ force: true });
      } else {
        cy.contains(/^5v5 Contact$/i).should('be.visible').click({ force: true });
      }
    });
    cy.wait(1000);

    // Adult Category → Adult Coed
    cy.get('body').then(($body) => {
      const categoryButton = $body.find('button#category-trigger-0');
      if (categoryButton.length > 0) {
        cy.get('button#category-trigger-0').click({ force: true });
      } else {
        cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Category/i.test(Cypress.$(el).text()))
          .first()
          .parent()
          .find("button[role='combobox']")
          .first()
          .click({ force: true });
      }
    });
    cy.wait(2000);
    cy.get('body').then(($body) => {
      if ($body.find('input[placeholder="Search..."]').length) {
        cy.get('input[placeholder="Search..."]').first().clear().type('Adult Coed', { force: true });
        cy.wait(1000);
      }
    });
    cy.get('body').then(($body) => {
      const adultCoedOption = $body.find('span, div').filter((i, el) => {
        const text = Cypress.$(el).text().trim();
        return text === 'Adult Coed' || text.toLowerCase() === 'adult coed';
      });
      if (adultCoedOption.length > 0) {
        cy.wrap(adultCoedOption.first()).should('be.visible').click({ force: true });
      } else {
        cy.contains(/^Adult Coed$/i).should('be.visible').click({ force: true });
      }
    });
    cy.wait(1500);

    // Adult Division → Amateur
    cy.wait(2000);
    cy.get('body').then(($body) => {
      const divisionButton = $body.find('button#division-trigger-0');
      if (divisionButton.length > 0) {
        cy.get('button#division-trigger-0').click({ force: true });
      } else {
        cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Division/i.test(Cypress.$(el).text()))
          .first()
          .parent()
          .find("button[role='combobox']")
          .first()
          .click({ force: true });
      }
    });
    cy.wait(2500);
    cy.get('body').then(($body) => {
      if ($body.find('input[placeholder="Search..."]').length) {
        cy.get('input[placeholder="Search..."]').first().clear().type('Amateur', { force: true });
        cy.wait(1000);
      }
    });
    cy.get('body').then(($body) => {
      const amateurOption = $body.find('span, div').filter((i, el) => {
        const text = Cypress.$(el).text().trim();
        return text === 'Amateur' || text.toLowerCase() === 'amateur';
      });
      if (amateurOption.length > 0) {
        cy.wrap(amateurOption.first()).should('be.visible').click({ force: true });
      } else {
        cy.contains(/^Amateur$/i).should('be.visible').click({ force: true });
      }
    });
    cy.wait(1500);
    cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i)
      .parents()
      .find('label')
      .filter((i, el) => /Division/i.test(Cypress.$(el).text()))
      .first()
      .parent()
      .find("button[role='combobox'], button[data-slot='select-trigger']")
      .first()
      .find("span[data-slot='select-value']")
      .should('contain', 'Amateur');
    cy.wait(1000);

    cy.get('input#deposit-input-0').clear().type('100', { force: true });
    cy.wait(800);
    cy.get('input#_r_1cb_-form-item, input[name="paymentRegistration.adult.0.maxNoOfTeams"]', { timeout: 10000 })
      .first()
      .should('be.visible')
      .should('not.be.disabled')
      .clear()
      .type('3', { force: true });
    cy.wait(800);
    cy.get('body').then(($body) => {
      const waitlistButton = $body.find('#_r_21_-form-item, button#_r_21_-form-item');
      if (waitlistButton.length > 0) {
        cy.get('#_r_21_-form-item, button#_r_21_-form-item').first().click({ force: true });
      } else {
        cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Waitlist/i.test(Cypress.$(el).text()))
          .first()
          .parent()
          .find("button[role='combobox']")
          .first()
          .click({ force: true });
      }
    });
    cy.wait(800);
    cy.get('body').then(($body) => {
      const yesOptions = $body.find('span').filter((i, el) => {
        const text = Cypress.$(el).text().trim();
        return text === 'Yes' || text.toLowerCase() === 'yes';
      });
      if (yesOptions.length > 1) {
        cy.wrap(yesOptions.first()).click({ force: true });
      } else {
        cy.contains('span', /^Yes$/i).first().click({ force: true });
      }
    });
    cy.wait(800);
    cy.get('input[name="paymentRegistration.adult.0.price"]').clear().type('200', { force: true });
    cy.wait(800);
    cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i).should('be.visible');

    // ===== Youth Registration (kept from full flow) =====
    cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i, { timeout: 20000 }).should('be.visible');
    cy.contains('div[data-slot="card-description"]', /^Add details for youth registration$/i).should('be.visible');

    // Youth Style → 5v5 Collegiate
    cy.get('body').then(($body) => {
      const trigger = $body.find('button#select-trigger-style-0').first().get(0) ||
        $body.find('div[data-slot="card-title"]').filter((i, el) => /Youth Registration/i.test(Cypress.$(el).text()))
          .first()
          .parents()
          .find('label')
          .filter((i, el) => /Style/i.test(Cypress.$(el).text()))
          .last()
          .parent()
          .find("button[role='combobox'], button[data-slot='select-trigger']")
          .first()
          .get(0);
      if (!trigger) return;
      const current = Cypress.$(trigger).find('span[data-slot="select-value"]').text().trim();
      if (/5v5 Collegiate/i.test(current)) return;
      cy.wrap(trigger).click({ force: true }).as('youthStyleTrigger');
      cy.get('body').then(($b) => {
        const portalOpt = $b.find('[data-radix-portal] [role="option"]').filter((i, el) => /^5v5 Collegiate$/i.test(Cypress.$(el).text().trim()));
        if (portalOpt.length) {
          cy.wrap(portalOpt.last()).click({ force: true });
        } else {
          const listboxOpt = $b.find('[role="listbox"] [role="option"]').filter((i, el) => /^5v5 Collegiate$/i.test(Cypress.$(el).text().trim()));
          if (listboxOpt.length) {
            cy.wrap(listboxOpt.first()).click({ force: true });
          }
        }
      });
    });

    // Youth Category → Youth Coed
    cy.get('body').then(($body) => {
      const trigger = $body.find('button#select-trigger-category-0').first().get(0) ||
        $body.find('div[data-slot="card-title"]').filter((i, el) => /Youth Registration/i.test(Cypress.$(el).text()))
          .first()
          .parents()
          .find('label')
          .filter((i, el) => /Category/i.test(Cypress.$(el).text().trim()))
          .last()
          .parent()
          .find("button[role='combobox'], button[data-slot='select-trigger']")
          .first()
          .get(0);
      if (!trigger) return;
      const current = Cypress.$(trigger).find('span[data-slot="select-value"]').text().trim();
      if (/Youth Coed/i.test(current)) return;
      cy.wrap(trigger).as('youthCategoryTrigger').click({ force: true }).should('have.attr', 'aria-expanded', 'true');
      cy.get('body').then(($b) => {
        const portalSelector = '[data-radix-portal] [role="option"]';
        if ($b.find(portalSelector).length) {
          cy.contains(portalSelector, /^Youth Coed$/i, { timeout: 8000 }).last().click({ force: true });
        } else {
          cy.get('@youthCategoryTrigger')
            .parent()
            .find('select[aria-hidden="true"]')
            .first()
            .then(($sel) => {
              if ($sel && $sel.length) {
                cy.wrap($sel)
                  .select('Youth Coed', { force: true })
                  .trigger('change', { force: true })
                  .trigger('input', { force: true });
              }
            });
        }
      });
    });
    cy.get('@youthCategoryTrigger').find('span[data-slot="select-value"]').should('contain', 'Youth Coed');

    // Youth Division → Amateur
    cy.get('body').then(($body) => {
      const divBtn = $body.find('button#select-trigger-division-0');
      if (divBtn.length) {
        cy.get('button#select-trigger-division-0').as('youthDivisionTrigger').click({ force: true }).should('have.attr', 'aria-expanded', 'true');
      } else {
        cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Division/i.test(Cypress.$(el).text().trim()))
          .last()
          .parent()
          .find("button[role='combobox'], button[data-slot='select-trigger']")
          .first()
          .as('youthDivisionTrigger')
          .click({ force: true })
          .should('have.attr', 'aria-expanded', 'true');
      }
    });
    cy.get('body').then(($b) => {
      const portalSelector = '[data-radix-portal] [role="option"]';
      if ($b.find(portalSelector).length) {
        cy.contains(portalSelector, /^Amateur$/i, { timeout: 8000 }).last().click({ force: true });
      } else {
        cy.get('@youthDivisionTrigger')
          .parent()
          .find('select[aria-hidden="true"]')
          .first()
          .then(($sel) => {
            if ($sel && $sel.length) {
              cy.wrap($sel)
                .select('Amateur', { force: true })
                .trigger('change', { force: true })
                .trigger('input', { force: true });
            }
          });
      }
    });
    cy.get('@youthDivisionTrigger').find('span[data-slot="select-value"]').should('contain', 'Amateur');

    // Youth Deposit / Max Teams / Waitlist / Price
    cy.get('input#input-deposit-0, [name="paymentRegistration.youth.0.deposit"]').first().scrollIntoView().clear({ force: true }).type('80', { force: true });
    cy.wait(800);
    cy.get('input#input-max-teams-0, [name*="youth"][name*="maxNoOfTeams"]').first().clear({ force: true }).type('4', { force: true });
    cy.wait(800);
    cy.get('body').then(($b) => {
      const waitBtn = $b.find('button#select-trigger-waitlist-0');
      if (waitBtn.length) {
        cy.get('button#select-trigger-waitlist-0').as('youthWaitlistTrigger').click({ force: true }).should('have.attr', 'aria-expanded', 'true');
      } else {
        cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Waitlist/i.test(Cypress.$(el).text().trim()))
          .last()
          .parent()
          .find("button[role='combobox'], button[data-slot='select-trigger']")
          .first()
          .as('youthWaitlistTrigger')
          .click({ force: true })
          .should('have.attr', 'aria-expanded', 'true');
      }
    });
    cy.get('body').then(($b) => {
      const portalSelector = '[data-radix-portal] [role="option"]';
      if ($b.find(portalSelector).length) {
        cy.contains(portalSelector, /^Yes$/i, { timeout: 8000 }).first().click({ force: true });
      } else {
        cy.get('@youthWaitlistTrigger').parent().find('select[aria-hidden="true"]').first().then(($sel) => {
          if ($sel && $sel.length) {
            cy.wrap($sel).select('Yes', { force: true }).trigger('change', { force: true }).trigger('input', { force: true });
          }
        });
      }
    });
    cy.get('@youthWaitlistTrigger').find('span[data-slot="select-value"]').should('contain', 'Yes');
    cy.get('input#input-price-0, [name*="youth"][name*="price"]').first().clear({ force: true }).type('200', { force: true });
    cy.wait(800);

    // Next to Tournament
    cy.contains('button[data-slot="button"]', /^Next\b/i).scrollIntoView().click({ force: true });
    cy.wait(1500);

    // ========== TOURNAMENT SECTION ==========
    cy.wait(2000);

    // Find and click Create Bracket button
    cy.contains('button', /Create Bracket/i).scrollIntoView().click({ force: true });
    cy.wait(1000);

    cy.get('div[role="dialog"]').within(() => {
      cy.get('input[type="text"]').first().clear().type('Bracket');
      cy.wait(1000);
      cy.contains('button[data-slot="button"]', /^Next\b/i).scrollIntoView().click({ force: true });
      cy.wait(1000);
      cy.get('#threshold').clear().type('1');
      cy.wait(1000);
      cy.contains('button[data-slot="button"]', /^Next\b/i).scrollIntoView().click({ force: true });
      cy.wait(1000);
      cy.contains('button', /Create Bracket/i).scrollIntoView().click({ force: true });
    });

    cy.wait(2000);
    cy.contains('button[data-slot="button"]', /^Next\b/i).scrollIntoView().click({ force: true });
    cy.wait(1500);

    // ========== EVENT SPECIFICS SECTION ==========
    cy.wait(2000);
    cy.get('input[type="file"]').first().selectFile(paths.logo, { force: true });
    cy.wait(2000);
    cy.get('input[name="eventSpecifiesForm.links.0.linkName"]').clear().type('PowerPlay');
    cy.wait(500);
    cy.get('input[name="eventSpecifiesForm.links.0.link"]').clear().type('https://powerleague.com/powerplay');
    cy.wait(1000);
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.price"]').clear().type('12000');
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.deadlines"]').clear().type('Deadline are mentioned on Information Page');
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.draftAndSeeding"]').clear().type('Drafts & Seeding');
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.prizesAndAwards"]').clear().type('Prizes and Awards');
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.eventFormat"]').clear().type('EventFormat');
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.flagsRequired"]').clear().type('Flags Required');
    cy.get('textarea[name="eventSpecifiesForm.fieldsDetails"]').clear().type('Field Details');
    cy.get('input[name="eventSpecifiesForm.location"]').clear().type('Texas');
    cy.get('input[placeholder="ex : Field 17A, Field 17B"]').clear().type('Field 1{enter}');
    cy.wait(1000);
    cy.get('input[type="file"]').last().selectFile(paths.cover2, { force: true });
    cy.wait(2000);
    cy.contains('button[data-slot="button"]', /^Next\b/i).scrollIntoView().click({ force: true });
    cy.wait(2000);

    // ========== ADD ONS SECTION ==========
    cy.get('#logo-input-addOn\\.hotels\\.0\\.logo').selectFile(paths.addOnLogo, { force: true });
    cy.wait(2000);
    cy.get('input[name="addOn.hotels.0.name"]').clear().type('Grande Islamabad Hotel');
    cy.wait(500);
    cy.get('input[name="addOn.hotels.0.hyperlink"]').clear().type('www.grandislamabadhotel.com');
    cy.wait(500);
    cy.get('#logo-input-addOn\\.flights\\.0\\.logo').selectFile(paths.addOnLogo, { force: true });
    cy.wait(2000);
    cy.get('input[name="addOn.flights.0.name"]').clear().type('Emirates');
    cy.wait(500);
    cy.get('input[name="addOn.flights.0.hyperlink"]').clear().type('www.emirates.com');
    cy.wait(500);
    cy.get('#logo-input-addOn\\.tickets\\.0\\.logo').selectFile(paths.addOnLogo, { force: true });
    cy.wait(2000);
    cy.get('input[name="addOn.tickets.0.name"]').clear().type('Ticket');
    cy.wait(500);
    cy.get('input[name="addOn.tickets.0.hyperlink"]').clear().type('www.usaflag.com');
    cy.wait(500);

    // Add Merch (before Add Vendor/Sponsor)
    cy.window().then((win) => {
      const xp = "//div[contains(@class,'rounded-xl flex flex-col items-center py-8 text-gray')]";
      const node = win.document
        .evaluate(xp, win.document, null, win.XPathResult.FIRST_ORDERED_NODE_TYPE, null)
        .singleNodeValue;
      if (node) {
        cy.wrap(node).scrollIntoView().should('be.visible').click({ force: true });
      } else {
        cy.get("div[class*='rounded-xl'][class*='flex'][class*='items-center'][class*='py-8'][class*='text-gray']")
          .first()
          .scrollIntoView()
          .should('be.visible')
          .click({ force: true });
      }
    });
    cy.get('div[role="dialog"]', { timeout: 10000 }).should('be.visible').within(() => {
      // Confirm modal title contains Add merch (best effort)
      cy.contains(/Add\s*merch/i).should('exist');
      // Click Add button (type=button)
      cy.contains('button[data-slot="button"][type="button"]', /^Add$/i)
        .scrollIntoView()
        .click({ force: true });
      cy.wait(1000);
      // Click Finalise Merch (type=submit)
      cy.contains('button[data-slot="button"][type="submit"]', /Finalise\s*Merch/i)
        .scrollIntoView()
        .click({ force: true });
    });
    cy.wait(1500);

    // Add Vendor/Sponsor (best-effort)
    cy.get('body').then(($body) => {
      const vendorDiv = $body.find('div[class*="bg-[#EAECF0]"]').filter((i, el) => {
        const $el = Cypress.$(el);
        return $el.text().includes('Add Vendor') || $el.text().includes('Add Sponsor') || $el.text().includes('Vendor') || $el.text().includes('Sponsor');
      });
      if (vendorDiv.length > 0) {
        cy.wrap(vendorDiv.first()).scrollIntoView().should('be.visible').click({ force: true });
        cy.wait(1000);
        cy.get('div[role="dialog"]', { timeout: 5000 }).should('be.visible').within(() => {
          cy.contains('button', /^Add$/i).scrollIntoView().click({ force: true });
          cy.wait(1500);
          cy.contains('button[type="submit"]', /Add Sponsor/i).scrollIntoView().click({ force: true });
          cy.wait(1500);
        });
      }
    });

    // Optional Preview
    cy.get('body').then(($body) => {
      if ($body.find('button').filter((i, el) => Cypress.$(el).text().includes('Preview')).length > 0) {
        cy.contains('button', 'Preview').scrollIntoView().click({ force: true });
        cy.wait(2000);
      }
    });

    cy.log('✅ Full event creation (adult + youth) completed!');
  });
});



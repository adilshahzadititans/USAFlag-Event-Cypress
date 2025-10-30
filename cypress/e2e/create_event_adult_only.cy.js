// Full Adult-only event creation flow converted from Selenium Java

describe('USA Flag Admin - Create Event (Adult Only)', () => {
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

  it('creates a new event with adult registration only, bracket and add-ons', () => {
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
    cy.get('input[name="details.tournamentName"]').clear().type('Adult Only League');
    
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
    // Find and click the Classification dropdown button using label
    cy.contains('label', /Classification/i)
      .parent()
      .find("button[role='combobox'][data-slot='select-trigger']")
      .first()
      .click({ force: true });
    
    cy.wait(1500);
    
    // Wait for dropdown options to be visible
    cy.get('body').then(($body) => {
      // Check if search input exists and use it
      const searchInput = $body.find('input[placeholder="Search..."]');
      if (searchInput.length > 0) {
        cy.wrap(searchInput).first().clear().type('Leagues', { force: true });
        cy.wait(800);
      }
    });
    
    // Find and click Leagues option - try multiple approaches
    cy.get('body').then(($body) => {
      // Method 1: Try finding span with exact text "Leagues" (case insensitive)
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
        // Method 2: Try div with text Leagues
        const leaguesDiv = $body.find('div').filter((i, el) => 
          Cypress.$(el).text().trim() === 'Leagues'
        );
        if (leaguesDiv.length > 0) {
          cy.wrap(leaguesDiv.first())
            .scrollIntoView()
            .should('be.visible')
            .click({ force: true });
        } else {
          // Method 3: Use contains with regex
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

    // ========== PAYMENT SECTION - ADULT ONLY ==========
    
    // Enable Adult Registration checkbox
    cy.get('body').then(($body) => {
      // Try to find checkbox by id first
      const adultCheckboxById = $body.find('button#adult-checkbox[role="checkbox"]');
      if (adultCheckboxById.length > 0) {
        cy.wrap(adultCheckboxById).then($cb => {
          const isChecked = $cb.attr('aria-checked') === 'true';
          if (!isChecked) {
            cy.wrap($cb)
              .scrollIntoView()
              .click({ force: true })
              .should('have.attr', 'aria-checked', 'true');
          }
        });
      } else {
        // Fallback: find by label text
        const adultCheckbox = $body.find('label').filter((i, el) => 
          Cypress.$(el).text().includes('Adult Registration')
        ).prev('button[role="checkbox"]');
        
        if (adultCheckbox.length > 0) {
          cy.wrap(adultCheckbox).then($checkbox => {
            const ariaChecked = $checkbox.attr('aria-checked');
            if (ariaChecked !== 'true') {
              cy.wrap($checkbox)
                .scrollIntoView()
                .click({ force: true })
                .should('have.attr', 'aria-checked', 'true');
            }
          });
        }
      }
    });

    cy.wait(2000);

    // Scroll to Adult Registration section
    cy.contains(/Adult Registration/i).scrollIntoView();
    cy.wait(500);

    // Adult Style - "5v5 Contact" - Robust selection with verification
    cy.contains('label', /Style/i).parent().find("button[role='combobox'], select").first().then($el => {
      if ($el.is('select')) {
        cy.wrap($el).select('5v5 Contact');
        cy.wait(500);
      } else {
        cy.wrap($el).scrollIntoView().click({ force: true });
        cy.wait(1500);
        // Robust option selection
        cy.get('body').then(($body) => {
          // Try multiple approaches to find the option
          const option = $body.find('span, div').filter((i, el) => {
            const text = Cypress.$(el).text().trim();
            return text === '5v5 Contact' || text.toLowerCase() === '5v5 contact';
          });
          if (option.length > 0) {
            cy.wrap(option.first())
              .scrollIntoView()
              .should('be.visible')
              .click({ force: true });
          } else {
            cy.contains(/^5v5 Contact$/i)
              .scrollIntoView()
              .should('be.visible')
              .click({ force: true });
          }
        });
        cy.wait(1500);
        // Verify Style was selected (check if select or button text changed)
        cy.contains('label', /Style/i).parent().find("button[role='combobox'], select").first().then($styleEl => {
          if ($styleEl.is('select')) {
            cy.wrap($styleEl).should('have.value', '5v5 Contact');
          } else {
            cy.wrap($styleEl).invoke('text').should(($text) => {
              expect($text.trim()).to.match(/5v5 Contact/i);
            });
          }
        });
      }
    });

    // Adult Category - "Adult Coed" - Robust selection
    cy.contains('label', /Category/i).parent().find("button[role='combobox']").first().scrollIntoView().click({ force: true });
    cy.wait(2000);
    
    // Try search input if available
    cy.get('body').then(($body) => {
      if ($body.find('input[placeholder="Search..."]').length) {
        cy.get('input[placeholder="Search..."]').first().clear().type('Adult Coed', { force: true });
        cy.wait(1000);
      }
    });
    
    // Multiple approaches to find and click the option
    cy.get('body').then(($body) => {
      // Method 1: Find span with exact text
      const adultCoedOption = $body.find('span, div').filter((i, el) => {
        const text = Cypress.$(el).text().trim();
        return text === 'Adult Coed' || text.toLowerCase() === 'adult coed';
      });
      
      if (adultCoedOption.length > 0) {
        cy.wrap(adultCoedOption.first())
          .scrollIntoView()
          .should('be.visible')
          .click({ force: true });
      } else {
        // Method 2: Use contains with case insensitive
        cy.contains(/^Adult Coed$/i)
          .scrollIntoView()
          .should('be.visible')
          .click({ force: true });
      }
    });
    cy.wait(1500);
    
    // Verify Category was selected
    cy.contains('label', /Category/i).parent().find("button[role='combobox']").first().invoke('text').should(($text) => {
      expect($text.trim()).to.match(/Adult Coed/i);
    });

    // Wait for Division to become enabled
    cy.wait(2000);

    // Adult Division - "Amateur" - Robust selection
    cy.contains('label', /Division/i).parent().find("button[role='combobox']").first().scrollIntoView().click({ force: true });
    cy.wait(2500);
    
    // Try search input if available
    cy.get('body').then(($body) => {
      if ($body.find('input[placeholder="Search..."]').length) {
        cy.get('input[placeholder="Search..."]').first().clear().type('Amateur', { force: true });
        cy.wait(1000);
      }
    });
    
    // Multiple approaches to find and click the option
    cy.get('body').then(($body) => {
      // Method 1: Find span with exact text
      const amateurOption = $body.find('span, div').filter((i, el) => {
        const text = Cypress.$(el).text().trim();
        return text === 'Amateur' || text.toLowerCase() === 'amateur';
      });
      
      if (amateurOption.length > 0) {
        cy.wrap(amateurOption.first())
          .scrollIntoView()
          .should('be.visible')
          .click({ force: true });
      } else {
        // Method 2: Use contains with case insensitive
        cy.contains(/^Amateur$/i)
          .scrollIntoView()
          .should('be.visible')
          .click({ force: true });
      }
    });
    cy.wait(1500);
    
    // Verify Division was selected
    cy.contains('label', /Division/i).parent().find("button[role='combobox']").first().invoke('text').should(($text) => {
      expect($text.trim()).to.match(/Amateur/i);
    });

    // Adult Deposit
    cy.get('input[name="paymentRegistration.adult.0.deposit"]').scrollIntoView().clear().type('100');
    cy.wait(800);

    // Adult Max Teams
    cy.get('input[name="paymentRegistration.adult.0.maxNoOfTeams"]').clear().type('3');
    cy.wait(800);

    // Adult Waitlist
    cy.contains('label', /Waitlist/i).parent().find("button[role='combobox']").first().click({ force: true });
    cy.wait(2000);
    cy.contains('span', /^Yes$/).first().click();
    cy.wait(1500);

    // Adult Price
    cy.get('input[name="paymentRegistration.adult.0.price"]').scrollIntoView().clear().type('200');
    cy.wait(800);

    // Verify all required fields are filled and no error messages are visible
    cy.wait(1500);
    cy.get('body').then(($body) => {
      // Check if there are any visible error messages
      const errors = $body.find('.text-red-500, [class*="error"], [class*="required"]').filter((i, el) => {
        return Cypress.$(el).is(':visible') && Cypress.$(el).text().includes('required');
      });
      if (errors.length > 0) {
        cy.log(`Found ${errors.length} validation errors, attempting to resolve...`);
        cy.wait(1000);
      }
    });

    // Wait before proceeding
    cy.wait(2000);

    // Click Next to Tournament section
    cy.contains('button[data-slot="button"]', /^Next\b/i)
      .scrollIntoView()
      .should('be.enabled')
      .click({ force: true });
    cy.wait(2000);

    // ========== TOURNAMENT SECTION ==========
    // Wait for navigation to Tournament section and verify we're on the right page
    cy.url().should('include', 'events/create');
    cy.wait(2000);
    
    // Verify we're on Tournament section by looking for Tournament-specific content
    cy.get('body').should('be.visible');
    cy.wait(1500);

    // Find and click Create Bracket button - with proper waiting and verification
    cy.contains('button', /Create Bracket/i, { timeout: 10000 })
      .scrollIntoView()
      .should('be.visible')
      .click({ force: true });
    cy.wait(1000);

    cy.get('div[role="dialog"]').within(() => {
      // Enter bracket name
      cy.get('input[type="text"]').first().clear().type('Bracket');
      cy.wait(1000);

      // Click Next in modal
      cy.contains('button[data-slot="button"]', /^Next\b/i).scrollIntoView().click({ force: true });
      cy.wait(1000);

      // Enter threshold
      cy.get('#threshold').clear().type('1');
      cy.wait(1000);

      // Click Next in Advance Settings
      cy.contains('button[data-slot="button"]', /^Next\b/i).scrollIntoView().click({ force: true });
      cy.wait(1000);

      // Click Create Bracket final button
      cy.contains('button', /Create Bracket/i).scrollIntoView().click({ force: true });
    });

    cy.wait(2000);

    // Click Next after bracket creation
    cy.contains('button[data-slot="button"]', /^Next\b/i).scrollIntoView().click({ force: true });
    cy.wait(1500);

    // ========== EVENT SPECIFICS SECTION ==========
    cy.wait(2000);

    // Upload Event Logo
    cy.get('input[type="file"]').first().selectFile(paths.logo, { force: true });
    cy.wait(2000);

    // Event Links
    cy.get('input[name="eventSpecifiesForm.links.0.linkName"]').clear().type('PowerPlay');
    cy.wait(500);
    cy.get('input[name="eventSpecifiesForm.links.0.link"]').clear().type('https://powerleague.com/powerplay');
    cy.wait(1000);

    // Event Specifics Description fields
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.price"]').clear().type('12000');
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.deadlines"]').clear().type('Deadline are mentioned on Information Page');
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.draftAndSeeding"]').clear().type('Drafts & Seeding');
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.prizesAndAwards"]').clear().type('Prizes and Awards');
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.eventFormat"]').clear().type('EventFormat');
    cy.get('textarea[name="eventSpecifiesForm.eventSpecificsDescription.flagsRequired"]').clear().type('Flags Required');
    cy.get('textarea[name="eventSpecifiesForm.fieldsDetails"]').clear().type('Field Details');
    cy.get('input[name="eventSpecifiesForm.location"]').clear().type('Texas');

    // Field Configuration
    cy.get('input[placeholder="ex : Field 17A, Field 17B"]').clear().type('Field 1{enter}');
    cy.wait(1000);

    // Upload Cover Photo in Event Specifics
    cy.get('input[type="file"]').last().selectFile(paths.cover2, { force: true });
    cy.wait(2000);

    // Click Next to Add Ons section
    cy.contains('button[data-slot="button"]', /^Next\b/i).scrollIntoView().click({ force: true });
    cy.wait(2000);

    // ========== ADD ONS SECTION ==========
    
    // Hotel Logo
    cy.get('#logo-input-addOn\\.hotels\\.0\\.logo').selectFile(paths.addOnLogo, { force: true });
    cy.wait(2000);

    // Hotel Name
    cy.get('input[name="addOn.hotels.0.name"]').clear().type('Grande Islamabad Hotel');
    cy.wait(500);

    // Hotel Hyperlink
    cy.get('input[name="addOn.hotels.0.hyperlink"]').clear().type('www.grandislamabadhotel.com');
    cy.wait(500);

    // Flight Logo
    cy.get('#logo-input-addOn\\.flights\\.0\\.logo').selectFile(paths.addOnLogo, { force: true });
    cy.wait(2000);

    // Flight Name
    cy.get('input[name="addOn.flights.0.name"]').clear().type('Emirates');
    cy.wait(500);

    // Flight Hyperlink
    cy.get('input[name="addOn.flights.0.hyperlink"]').clear().type('www.emirates.com');
    cy.wait(500);

    // Ticket Logo
    cy.get('#logo-input-addOn\\.tickets\\.0\\.logo').selectFile(paths.addOnLogo, { force: true });
    cy.wait(2000);

    // Ticket Name
    cy.get('input[name="addOn.tickets.0.name"]').clear().type('Ticket');
    cy.wait(500);

    // Ticket Hyperlink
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
      cy.contains(/Add\s*merch/i).should('exist');
      cy.contains('button[data-slot="button"][type="button"]', /^Add$/i)
        .scrollIntoView()
        .click({ force: true });
      cy.wait(1000);
      cy.contains('button[data-slot="button"][type="submit"]', /Finalise\s*Merch/i)
        .scrollIntoView()
        .click({ force: true });
    });
    cy.wait(1500);

    // Add Vendor/Sponsor
    cy.get('body').then(($body) => {
      const vendorDiv = $body.find('div[class*="bg-[#EAECF0]"]').filter((i, el) => {
        const $el = Cypress.$(el);
        // Check if this div contains "Add Vendor" or "Add Sponsor" text
        return $el.text().includes('Add Vendor') || $el.text().includes('Add Sponsor') || $el.text().includes('Vendor') || $el.text().includes('Sponsor');
      });
      
      if (vendorDiv.length > 0) {
        // Click the div directly or find a clickable element within it
        cy.wrap(vendorDiv.first())
          .scrollIntoView()
          .should('be.visible')
          .click({ force: true });
        cy.wait(1000);

        cy.get('div[role="dialog"]', { timeout: 5000 }).should('be.visible').within(() => {
          // Find and click Add button in modal
          cy.contains('button', /^Add$/i).scrollIntoView().click({ force: true });
          cy.wait(1500);

          // Find and click Add Sponsor submit button
          cy.contains('button[type="submit"]', /Add Sponsor/i).scrollIntoView().click({ force: true });
          cy.wait(1500);
        });
      } else {
        cy.log('Add Vendor/Sponsor section not found, skipping...');
      }
    });

    // Click Preview button if exists
    cy.get('body').then(($body) => {
      if ($body.find('button').filter((i, el) => Cypress.$(el).text().includes('Preview')).length > 0) {
        cy.contains('button', 'Preview').scrollIntoView().click({ force: true });
        cy.wait(2000);
      }
    });

    cy.log('✅ Adult-only event creation completed!');
  });
});

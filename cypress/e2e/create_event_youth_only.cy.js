// Full Youth-only event creation flow converted from Selenium Java (CreateEventonlyYouth.java)

describe('USA Flag Admin - Create Event (Youth Only)', () => {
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

  it('creates a new event with youth registration only, bracket and add-ons', () => {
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

    // ========== PAYMENT SECTION - YOUTH ONLY ==========
    
    // Enable Youth Registration checkbox (use id when available)
    cy.get('button#youth-checkbox[role="checkbox"]').then($cb => {
      const isChecked = $cb.attr('aria-checked') === 'true';
      if (!isChecked) {
        cy.wrap($cb)
          .scrollIntoView()
          .click({ force: true })
          .should('have.attr', 'aria-checked', 'true');
      }
    });

    cy.wait(2000);

    // Scroll to Youth Registration section
    cy.contains(/Youth Registration/i).scrollIntoView();
    cy.wait(500);

    // Youth Style - "5v5 Collegiate"
    cy.contains('label', /Style/i).parent().find("button[role='combobox']").first().click({ force: true });
    cy.wait(1500);
    cy.contains('span', '5v5 Collegiate').click();
    cy.wait(1000);

    // Youth Category - "Youth Boys"
    cy.contains('label', /Category/i).parent().find("button[role='combobox']").first().click({ force: true });
    cy.wait(2000);
    cy.contains('span', 'Youth Boys').click();
    cy.wait(1000);

    // Wait for Division to become enabled
    cy.wait(3000);

    // Youth Division - "Amateur"
    cy.contains('label', /Division/i).parent().find("button[role='combobox']").first().click({ force: true });
    cy.wait(2500);
    cy.contains('span', 'Amateur').first().click();
    cy.wait(1500);

    // Youth Deposit
    cy.get('input[name="paymentRegistration.youth.0.deposit"]').scrollIntoView().clear().type('80');
    cy.wait(800);

    // Youth Max Teams
    cy.get('input[name="paymentRegistration.youth.0.maxNoOfTeams"]').clear().type('4');
    cy.wait(800);

    // Youth Waitlist
    cy.contains('label', /Waitlist/i).parent().find("button[role='combobox']").first().click({ force: true });
    cy.wait(2000);
    cy.contains('span', /^Yes$/).first().click();
    cy.wait(1500);

    // Youth Price
    cy.get('input[name="paymentRegistration.youth.0.price"]').scrollIntoView().clear().type('200');
    cy.wait(800);

    // Wait before proceeding
    cy.wait(2000);

    // Click Next to Tournament section
    cy.contains('button[data-slot="button"]', /^Next\b/i).scrollIntoView().click({ force: true });
    cy.wait(1500);

    // ========== TOURNAMENT SECTION ==========
    cy.wait(2000);

    // Find and click Create Bracket button
    cy.contains('button', /Create Bracket/i).scrollIntoView().click({ force: true });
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

    cy.log('✅ Youth-only event creation completed!');
  });
});

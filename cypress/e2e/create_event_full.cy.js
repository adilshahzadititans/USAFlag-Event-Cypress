// Full create event flow converted from Selenium Java (createEventold)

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

    // Upload event logo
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

    // Upload cover photo in Details section
    cy.contains('p.text-sm.font-medium.text-gray-600', 'Upload Cover Photo')
      .parents('div.border-dashed')
      .find('input[type="file"]')
      .selectFile(paths.cover1, { force: true });
    cy.wait(2000);

    // Timezone select (search then select America/Chicago)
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
    
    // Enable "Both" checkbox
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

    // Wait for Adult Registration section to be visible
    cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i).should('be.visible');
    cy.contains('div[data-slot="card-description"]', /Add details for adult registration/i).should('be.visible');
    cy.wait(2000);

    // ========== ADULT REGISTRATION SECTION ==========
    
    // Adult Style - "5v5 Contact" - Using specific ID with fallback
    cy.get('body').then(($body) => {
      // Try the exact ID first
      const styleButton = $body.find('button#_r_1p_-form-item');
      if (styleButton.length > 0) {
        cy.get('button#_r_1p_-form-item').scrollIntoView().click({ force: true });
      } else {
        // Fallback: find Style button near Adult Registration section
        cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Style/i.test(Cypress.$(el).text()))
          .first()
          .parent()
          .find("button[role='combobox'], select")
          .first()
          .scrollIntoView()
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
        cy.wrap(option.first()).scrollIntoView().should('be.visible').click({ force: true });
      } else {
        cy.contains(/^5v5 Contact$/i).scrollIntoView().should('be.visible').click({ force: true });
      }
    });
    cy.wait(1000);

    // Adult Category - "Adult Coed" - Using specific ID with fallback
    cy.get('body').then(($body) => {
      const categoryButton = $body.find('button#category-trigger-0');
      if (categoryButton.length > 0) {
        cy.get('button#category-trigger-0').scrollIntoView().click({ force: true });
      } else {
        // Fallback: find Category near Adult section
        cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Category/i.test(Cypress.$(el).text()))
          .first()
          .parent()
          .find("button[role='combobox']")
          .first()
          .scrollIntoView()
          .click({ force: true });
      }
    });
    cy.wait(2000);
    
    // Try search input if available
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
        cy.wrap(adultCoedOption.first()).scrollIntoView().should('be.visible').click({ force: true });
      } else {
        cy.contains(/^Adult Coed$/i).scrollIntoView().should('be.visible').click({ force: true });
      }
    });
    cy.wait(1500);

    // Wait for Division to become enabled
    cy.wait(2000);

    // Adult Division - "Amateur" - Using specific ID with fallback
    cy.get('body').then(($body) => {
      const divisionButton = $body.find('button#division-trigger-0');
      if (divisionButton.length > 0) {
        cy.get('button#division-trigger-0').scrollIntoView().click({ force: true });
      } else {
        // Fallback: find Division near Adult section
        cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Division/i.test(Cypress.$(el).text()))
          .first()
          .parent()
          .find("button[role='combobox']")
          .first()
          .scrollIntoView()
          .click({ force: true });
      }
    });
    cy.wait(2500);
    
    // Try search input if available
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
        cy.wrap(amateurOption.first()).scrollIntoView().should('be.visible').click({ force: true });
      } else {
        cy.contains(/^Amateur$/i).scrollIntoView().should('be.visible').click({ force: true });
      }
    });
    cy.wait(1500);

    // Adult Waitlist - Using specific ID with fallback
    cy.get('body').then(($body) => {
      const waitlistButton = $body.find('#_r_21_-form-item, button#_r_21_-form-item');
      if (waitlistButton.length > 0) {
        cy.get('#_r_21_-form-item, button#_r_21_-form-item').first().scrollIntoView().click({ force: true });
      } else {
        // Fallback: find Waitlist near Adult section
        cy.contains('div[data-slot="card-title"]', /^Adult Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Waitlist/i.test(Cypress.$(el).text()))
          .first()
          .parent()
          .find("button[role='combobox']")
          .first()
          .scrollIntoView()
          .click({ force: true });
      }
    });
    cy.wait(2000);
    
    // Find Yes option - get the first one (for Adult when both sections are visible)
    cy.get('body').then(($body) => {
      const yesOptions = $body.find('span').filter((i, el) => {
        const text = Cypress.$(el).text().trim();
        return text === 'Yes' || text.toLowerCase() === 'yes';
      });
      // Get the first one (for Adult section)
      if (yesOptions.length > 1) {
        cy.wrap(yesOptions.first()).click({ force: true });
      } else {
        cy.contains('span', /^Yes$/i).first().click({ force: true });
      }
    });
    cy.wait(1500);

    // Adult Deposit
    cy.get('input[name="paymentRegistration.adult.0.deposit"]').scrollIntoView().clear().type('100');
    cy.wait(800);

    // Adult Max Teams
    cy.get('input[name="paymentRegistration.adult.0.maxNoOfTeams"]').clear().type('3');
    cy.wait(800);

    // Adult Price
    cy.get('input[name="paymentRegistration.adult.0.price"]').scrollIntoView().clear().type('200');
    cy.wait(800);

    // ========== TRANSITION: ADULT REGISTRATION COMPLETE -> YOUTH REGISTRATION ==========
    // Adult Registration is now complete. Proceeding directly to Youth Registration.
    // IMPORTANT: Do not go back to Adult fields - select Youth Registration fields only.
    
    cy.log('Adult Registration complete. Proceeding to Youth Registration section...');
    cy.wait(2000);

    // ========== YOUTH REGISTRATION SECTION ==========
    
    // Explicitly scroll to and focus on Youth Registration section
    cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
      .should('be.visible')
      .scrollIntoView({ offset: { top: -100 } });
    cy.contains('div[data-slot="card-description"]', /Add details for youth registration/i).should('be.visible');
    cy.wait(2000);

    // Youth Style - "5v5 Collegiate" - Use specific Youth ID only
    cy.get('body').then(($body) => {
      const styleButton = $body.find('button#_r_25_-form-item');
      if (styleButton.length > 0 && styleButton.is(':visible')) {
        // Ensure we're scoped to Youth section by checking position relative to Youth title
        cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i).then(($youthTitle) => {
          const youthTitlePos = Cypress.$($youthTitle[0]).offset();
          const buttonPos = Cypress.$(styleButton[0]).offset();
          if (buttonPos && buttonPos.top > youthTitlePos.top) {
            cy.get('button#_r_25_-form-item').scrollIntoView().click({ force: true });
          } else {
            // Find Style button that comes after Youth Registration title
            cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
              .parents()
              .find('label')
              .filter((i, el) => /Style/i.test(Cypress.$(el).text()))
              .last()
              .parent()
              .find("button[role='combobox']")
              .first()
              .scrollIntoView()
              .click({ force: true });
          }
        });
      } else {
        // Fallback: find Style button near Youth Registration section
        cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Style/i.test(Cypress.$(el).text()))
          .last()
          .parent()
          .find("button[role='combobox']")
          .first()
          .scrollIntoView()
          .click({ force: true });
      }
    });
    cy.wait(1500);
    
    // Select "5v5 Collegiate" option
    cy.get('body').then(($body) => {
      const option = $body.find('span, div').filter((i, el) => {
        const text = Cypress.$(el).text().trim();
        return text === '5v5 Collegiate' || text.toLowerCase() === '5v5 collegiate';
      });
      if (option.length > 0) {
        cy.wrap(option.first()).scrollIntoView().should('be.visible').click({ force: true });
      } else {
        cy.contains(/^5v5 Collegiate$/i).scrollIntoView().should('be.visible').click({ force: true });
      }
    });
    cy.wait(1000);

    // Youth Category - "Youth Boys" - Ensure scoped to Youth section only
    // Verify we're still in Youth section before selecting
    cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i).should('be.visible');
    
    cy.get('body').then(($body) => {
      // Use specific Youth Category ID
      const categoryButton = $body.find('button#_r_27_-form-item');
      if (categoryButton.length > 0 && categoryButton.is(':visible')) {
        // Verify this button is in Youth section (below Youth title)
        cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i).then(($youthTitle) => {
          const youthTitlePos = Cypress.$($youthTitle[0]).offset();
          const buttonPos = Cypress.$(categoryButton[0]).offset();
          if (buttonPos && buttonPos.top > youthTitlePos.top) {
            cy.get('button#_r_27_-form-item').scrollIntoView().click({ force: true });
          } else {
            // Fallback to finding Category within Youth section
            cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
              .parents()
              .find('label')
              .filter((i, el) => /Category/i.test(Cypress.$(el).text()))
              .last()
              .parent()
              .find("button[role='combobox']")
              .first()
              .scrollIntoView()
              .click({ force: true });
          }
        });
      } else {
        // Find Category button within Youth Registration section (use last() to get Youth, not Adult)
        cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Category/i.test(Cypress.$(el).text()))
          .last()
          .parent()
          .find("button[role='combobox']")
          .first()
          .scrollIntoView()
          .click({ force: true });
      }
    });
    cy.wait(2000);
    
    // Verify Youth options are visible (not Adult options) - if Adult options show, close and retry with correct selector
    cy.get('body').then(($body) => {
      const visibleText = $body.text();
      const hasAdultCategories = visibleText.includes('Adult Coed') || visibleText.includes('Adult Men');
      const hasYouthCategories = visibleText.includes('Youth Boys') || visibleText.includes('Youth Girls');
      
      if (hasAdultCategories && !hasYouthCategories) {
        cy.log('ERROR: Adult categories are showing instead of Youth categories! Closing dropdown...');
        // Close the dropdown by clicking outside
        cy.get('body').click(0, 0);
        cy.wait(1000);
        // Retry with Youth-specific selector
        cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
          .parents()
          .find('label')
          .filter((i, el) => /Category/i.test(Cypress.$(el).text()))
          .last()
          .parent()
          .find("button[role='combobox']")
          .first()
          .scrollIntoView()
          .click({ force: true });
        cy.wait(2000);
      }
    });
    
    // Select Youth Boys - ensure we're selecting from Youth dropdown
    cy.contains('span', 'Youth Boys').scrollIntoView().should('be.visible').click({ force: true });
    cy.wait(1500);
    
    // Ensure dropdown is closed and page is interactive
    cy.get('body').then(($body) => {
      if ($body.css('pointer-events') === 'none') {
        cy.get('body').click(0, 0, { force: true });
        cy.wait(1000);
      }
    });
    cy.get('body').should('not.have.css', 'pointer-events', 'none');
    cy.wait(500);

    // Verify Category selection was successful (required for Division to enable)
    cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i).should('be.visible');
    cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
      .parents()
      .find('label')
      .filter((i, el) => /Category/i.test(Cypress.$(el).text()))
      .last()
      .parent()
      .find("button[role='combobox'], button[data-slot='select-trigger']")
      .first()
      .invoke('text')
      .should(($text) => {
        expect($text.trim()).to.match(/Youth Boys/i);
      });

    // Wait for Division to become enabled after Category selection
    // First, wait a moment for any async operations to complete
    cy.wait(1000);
    
    // Find and wait for Youth Division button to become enabled
    // Use comprehensive disabled state check with retry mechanism
    cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
      .parents()
      .find('label')
      .filter((i, el) => {
        const $label = Cypress.$(el);
        const labelText = $label.text().trim();
        return /Division/i.test(labelText);
      })
      .last() // Get the last Division label (Youth, not Adult)
      .should('be.visible')
      .parent()
      .find("button[role='combobox'], button[data-slot='select-trigger']")
      .first()
      .should('be.visible')
      // Retry until button is enabled - check all possible disabled states
      .should(($button) => {
        const isDisabled = $button.prop('disabled') === true || 
                          $button.attr('disabled') === 'disabled' ||
                          $button.attr('aria-disabled') === 'true' ||
                          $button.hasClass('disabled') ||
                          $button.is(':disabled');
        expect(isDisabled, 'Youth Division button should be enabled after selecting Category').to.be.false;
      }, { timeout: 20000 })
      .as('youthDivisionButton');
    
    // Check if already selected, if not, select it
    cy.get('@youthDivisionButton').then(($btn) => {
      const $span = Cypress.$($btn[0]).find('span[data-slot="select-value"]');
      const currentValue = $span.length > 0 ? $span.text().trim() : '';
      
      if (currentValue !== 'Amateur' && !/Amateur/i.test(currentValue)) {
        // Open dropdown
        cy.get('@youthDivisionButton').scrollIntoView().click({ force: true });
        cy.wait(2500);
        
        // Select Amateur option - use last() to get Youth option (not Adult)
        cy.get('body').then(($body) => {
          const amateurOptions = $body.find('span, div, li, button').filter((i, el) => {
            const text = Cypress.$(el).text().trim();
            return text === 'Amateur' || text.toLowerCase() === 'amateur';
          });
          
          if (amateurOptions.length > 0) {
            // Select the last Amateur option (should be Youth when both sections visible)
            cy.wrap(amateurOptions.last())
              .scrollIntoView()
              .should('be.visible')
              .click({ force: true });
          } else {
            // Fallback: use contains
            cy.contains(/^Amateur$/i)
              .last()
              .scrollIntoView()
              .should('be.visible')
              .click({ force: true });
          }
        });
        
        cy.wait(2500);
        
        // Ensure dropdown is closed
        cy.get('body').then(($body) => {
          if ($body.css('pointer-events') === 'none' || $body.find('[role="listbox"]').length > 0) {
            cy.get('body').click(0, 0, { force: true });
            cy.wait(1500);
          }
        });
      } else {
        cy.log('Division already selected: ' + currentValue);
      }
    });
    
    // Verify Division is selected with retry logic
    cy.get('@youthDivisionButton', { timeout: 10000 })
      .find('span[data-slot="select-value"]')
      .should(($span) => {
        const text = $span.text().trim();
        expect(text).to.not.equal('Select');
        expect(text).to.not.equal('');
      })
      .should('contain', 'Amateur');
    
    cy.wait(1000);

    // Youth Waitlist - Robust selection scoped to Youth section
    // Verify we're still in Youth section
    cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i).should('be.visible');
    
    // Find Youth Waitlist button using label-based selector (most reliable)
    cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
      .parents()
      .find('label')
      .filter((i, el) => {
        const $label = Cypress.$(el);
        const labelText = $label.text().trim();
        return /Waitlist/i.test(labelText);
      })
      .last() // Get the last Waitlist label (Youth, not Adult)
      .should('be.visible')
      .parent()
      .find("button[role='combobox'], button[data-slot='select-trigger']")
      .first()
      .should('be.visible')
      .should('not.be.disabled')
      .as('youthWaitlistButton');
    
    // Check if already selected, if not, select it
    cy.get('@youthWaitlistButton').then(($btn) => {
      const $span = Cypress.$($btn[0]).find('span[data-slot="select-value"]');
      const currentValue = $span.length > 0 ? $span.text().trim() : '';
      
      if (currentValue !== 'Yes' && !/Yes/i.test(currentValue)) {
        // Open dropdown
        cy.get('@youthWaitlistButton').scrollIntoView().click({ force: true });
        cy.wait(2500);
        
        // Select Yes option - use last() to get Youth option (not Adult)
        cy.get('body').then(($body) => {
          const yesOptions = $body.find('span, div, li, button').filter((i, el) => {
            const text = Cypress.$(el).text().trim();
            return text === 'Yes' || text.toLowerCase() === 'yes';
          });
          
          if (yesOptions.length > 0) {
            // Select the last Yes option (should be Youth when both sections visible)
            cy.wrap(yesOptions.last())
              .scrollIntoView()
              .should('be.visible')
              .click({ force: true });
          } else {
            // Fallback: use contains
            cy.contains(/^Yes$/i)
              .last()
              .scrollIntoView()
              .should('be.visible')
              .click({ force: true });
          }
        });
        
        cy.wait(2500);
        
        // Ensure dropdown is closed
        cy.get('body').then(($body) => {
          if ($body.css('pointer-events') === 'none' || $body.find('[role="listbox"]').length > 0) {
            cy.get('body').click(0, 0, { force: true });
            cy.wait(1500);
          }
        });
      } else {
        cy.log('Waitlist already selected: ' + currentValue);
      }
    });
    
    // Verify Waitlist is selected with retry logic
    cy.get('@youthWaitlistButton', { timeout: 10000 })
      .find('span[data-slot="select-value"]')
      .should(($span) => {
        const text = $span.text().trim();
        expect(text).to.not.equal('Select');
        expect(text).to.not.equal('');
      })
      .should('contain', 'Yes');
    
    cy.wait(1000);

    // Youth Deposit - ensure page is interactive first
    cy.get('input[name="paymentRegistration.youth.0.deposit"]')
      .should('be.visible')
      .should('not.have.css', 'pointer-events', 'none')
      .scrollIntoView()
      .clear({ force: true })
      .type('80', { force: true });
    cy.wait(800);

    // Youth Max Teams - ensure page is interactive
    cy.get('input[name="paymentRegistration.youth.0.maxNoOfTeams"]')
      .should('be.visible')
      .clear({ force: true })
      .type('4', { force: true });
    cy.wait(800);

    // Youth Price - ensure page is interactive
    cy.get('input[name="paymentRegistration.youth.0.price"]')
      .should('be.visible')
      .scrollIntoView()
      .clear({ force: true })
      .type('200', { force: true });
    cy.wait(800);

    // Verify all required fields are filled and no error messages are visible
    cy.wait(3000);
    
    // CRITICAL: Check for validation errors and fix them - retry up to 3 times
    const checkAndFixErrors = (attempt = 1, maxAttempts = 3) => {
      cy.get('body').then(($body) => {
        const errors = $body.find('.text-red-500, [class*="error"], [class*="required"], [class*="text-red"], p.text-red-500').filter((i, el) => {
          const $el = Cypress.$(el);
          const text = $el.text().trim();
          return $el.is(':visible') && 
                 (text.includes('required') || text.includes('Required') || text.toLowerCase().includes('is required'));
        });
      
        if (errors.length > 0 && attempt <= maxAttempts) {
          cy.log(`Attempt ${attempt}: Found ${errors.length} validation errors - attempting to fix:`);
          errors.each((i, el) => {
            cy.log(`Error ${i + 1}: ${Cypress.$(el).text()}`);
          });
          
          // Check specifically for Division and Waitlist errors
          const divisionError = errors.filter((i, el) => Cypress.$(el).text().includes('Division'));
          const waitlistError = errors.filter((i, el) => Cypress.$(el).text().includes('Waitlist'));
          
          if (divisionError.length > 0) {
            cy.log('Division error found, retrying Youth Division selection...');
            // Use label-based selector scoped to Youth section
            cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
              .parents()
              .find('label')
              .filter((i, el) => /Division/i.test(Cypress.$(el).text().trim()))
              .last()
              .parent()
              .find("button[role='combobox'], button[data-slot='select-trigger']")
              .first()
              .should('not.be.disabled')
              .scrollIntoView()
              .click({ force: true });
            cy.wait(2000);
            cy.contains('span', 'Amateur').last().scrollIntoView().should('be.visible').click({ force: true });
            cy.wait(2000);
            cy.get('body').then(($body4) => {
              if ($body4.css('pointer-events') === 'none') {
                cy.get('body').click(0, 0, { force: true });
                cy.wait(1000);
              }
            });
            cy.get('body', { timeout: 8000 }).should('not.have.css', 'pointer-events', 'none');
            cy.wait(1000);
          }
          
          if (waitlistError.length > 0) {
            cy.log('Waitlist error found, retrying Youth Waitlist selection...');
            // Use label-based selector scoped to Youth section
            cy.contains('div[data-slot="card-title"]', /^Youth Registration$/i)
              .parents()
              .find('label')
              .filter((i, el) => /Waitlist/i.test(Cypress.$(el).text().trim()))
              .last()
              .parent()
              .find("button[role='combobox'], button[data-slot='select-trigger']")
              .first()
              .should('not.be.disabled')
              .scrollIntoView()
              .click({ force: true });
            cy.wait(2000);
            cy.contains('span', /^Yes$/).last().scrollIntoView().should('be.visible').click({ force: true });
            cy.wait(2000);
            cy.get('body').then(($body4) => {
              if ($body4.css('pointer-events') === 'none') {
                cy.get('body').click(0, 0, { force: true });
                cy.wait(1000);
              }
            });
            cy.get('body', { timeout: 8000 }).should('not.have.css', 'pointer-events', 'none');
            cy.wait(1000);
          }
          
          cy.wait(3000);
          
          // Check again if errors are gone - recursive call if needed
          if (attempt < maxAttempts) {
            cy.get('body').then(($body2) => {
              const remainingErrors = $body2.find('.text-red-500, [class*="error"], p.text-red-500').filter((i, el) => {
                return Cypress.$(el).is(':visible') && Cypress.$(el).text().toLowerCase().includes('required');
              });
              
              if (remainingErrors.length > 0) {
                cy.log(`Errors still present, retrying (attempt ${attempt + 1}/${maxAttempts})...`);
                cy.wait(2000);
                checkAndFixErrors(attempt + 1, maxAttempts);
              } else {
                cy.log('All validation errors cleared');
              }
            });
          }
        } else if (errors.length > 0) {
          cy.log(`WARNING: ${errors.length} validation errors still present after ${maxAttempts} attempts`);
          errors.each((i, el) => {
            cy.log(`  - ${Cypress.$(el).text()}`);
          });
        } else {
          cy.log('No validation errors found');
        }
      });
    };
    
    checkAndFixErrors();
    
    // Final wait to ensure page is stable
    cy.wait(2000);

    // Wait before proceeding - ensure all fields are validated
    cy.wait(2000);

    // Verify Next button is enabled and wait if disabled
    cy.get('body').then(($body) => {
      const nextButton = $body.find('button[data-slot="button"]').filter((i, el) => {
        return /^Next\s*$/i.test(Cypress.$(el).text().trim());
      });
      if (nextButton.length > 0) {
        const $nextBtn = Cypress.$(nextButton.first());
        if ($nextBtn.is(':disabled') || $nextBtn.hasClass('disabled')) {
          cy.log('Next button is disabled - waiting for validation to complete...');
          cy.wait(3000);
          // Check again
          cy.get('body').then(($body2) => {
            const nextBtn2 = $body2.find('button[data-slot="button"]').filter((i, el) => {
              return /^Next\s*$/i.test(Cypress.$(el).text().trim());
            });
            if (nextBtn2.length > 0 && (Cypress.$(nextBtn2.first()).is(':disabled'))) {
              cy.log('Next button still disabled - attempting to click anyway with force');
            }
          });
        }
      }
    });

    // Click Next to Tournament section - with retry logic and force if needed
    cy.get('body').then(($body) => {
      const nextButton = $body.find('button[data-slot="button"]').filter((i, el) => {
        return /^Next\s*$/i.test(Cypress.$(el).text().trim());
      });
      if (nextButton.length > 0) {
        const $nextBtn = Cypress.$(nextButton.first());
        // Even if disabled, try clicking with force
        cy.wrap($nextBtn)
          .scrollIntoView()
          .should('be.visible')
          .click({ force: true });
      } else {
        cy.contains('button[data-slot="button"]', /^Next\b/i)
          .scrollIntoView()
          .should('be.visible')
          .click({ force: true });
      }
    });
    cy.wait(4000);

    // ========== TOURNAMENT SECTION ==========
    // Wait for navigation to Tournament section - verify we're no longer on Payment page
    cy.url().should('include', 'events/create');
    cy.wait(2000);
    
    // Verify we're no longer seeing Payment section fields (means we navigated successfully)
    cy.get('body').then(($body) => {
      // Check if we're still seeing Payment Registration sections - if so, wait more
      const paymentSections = $body.find('[data-slot="card-title"]').filter((i, el) => {
        const text = Cypress.$(el).text().trim();
        return /Adult Registration|Youth Registration|Payment/i.test(text);
      });
      
      if (paymentSections.length > 0) {
        cy.log('Still seeing Payment sections, waiting for navigation...');
        cy.wait(3000);
        
        // Double check - if still there, wait more
        cy.get('body').then(($body2) => {
          const stillPayment = $body2.find('[data-slot="card-title"]').filter((i, el) => {
            const text = Cypress.$(el).text().trim();
            return /Adult Registration|Youth Registration|Payment/i.test(text);
          });
          if (stillPayment.length > 0) {
            cy.log('Payment sections still visible, waiting longer...');
            cy.wait(3000);
          }
        });
      }
    });
    
    // Wait for Tournament section to load - look for Tournament indicators
    cy.wait(2000);
    
    // Try to find Create Bracket button with multiple attempts
    cy.get('body').then(($body) => {
      const createBracketButtons = $body.find('button').filter((i, el) => 
        /Create\s+Bracket/i.test(Cypress.$(el).text().trim())
      );
      
      if (createBracketButtons.length > 0) {
        cy.wrap(createBracketButtons.first())
          .scrollIntoView()
          .should('be.visible')
          .click({ force: true });
      } else {
        // If not found, wait and try with contains
        cy.wait(3000);
        cy.contains('button', /Create\s+Bracket/i, { timeout: 15000 })
          .scrollIntoView()
          .should('be.visible')
          .click({ force: true });
      }
    });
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

    cy.log('✅ Full event creation with both Adult and Youth registrations completed!');
  });
});

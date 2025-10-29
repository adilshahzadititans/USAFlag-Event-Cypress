# Running Cypress Tests - Quick Start

## ✅ Setup Complete!
Cypress has been installed successfully. You can now run the tests.

## Run Tests

### Option 1: Interactive GUI (Recommended for Development)
```bash
npm run cypress:open
```
This opens the Cypress Test Runner where you can:
- See all your tests
- Click to run individual tests
- Watch tests execute in real-time
- Debug failures easily

### Option 2: Headless Mode (CI/CD)
```bash
# Run all tests
npm run cypress:run

# Run specific test file
npm run cypress:run -- --spec "cypress/e2e/create_event_full.cy.js"
npm run cypress:run -- --spec "cypress/e2e/create_event_adult_only.cy.js"
npm run cypress:run -- --spec "cypress/e2e/create_event_youth_only.cy.js"
```

## Available Test Files

1. **create_event_full.cy.js** - Complete event creation flow with Adult & Youth registrations
2. **create_event_adult_only.cy.js** - Event creation with Adult registration only
3. **create_event_youth_only.cy.js** - Event creation with Youth registration only

## Configuration

- **Base URL**: Configured in `cypress.config.js`
- **Credentials**: Stored in `cypress.env.json`
  - ADMIN_EMAIL: rony13ching@gmail.com
  - ADMIN_PASSWORD: Flag!2025

## File Paths

The tests use absolute Windows paths for file uploads. Make sure these files exist:
- `C:/Users/User/Desktop/USAFlag-selenium/logo/imagesa.png`
- `C:/Users/User/Desktop/profile-pics/CP/360_F_517255588_qKuaEjpnGD7xkuIenozqUEd54z7SoT8u.jpg`
- `C:/Users/User/Desktop/profile-pics/CP/360_F_517255559_tP0Sq5ZJLW8naWm4bCaKuwXTMUuqT2aB.jpg`
- `C:/Users/User/Desktop/profile-pics/logo/imagesa.png`

Or update the paths in the test files if your images are in different locations.

## Troubleshooting

**Chrome Policy Warning**: If you see Chrome policy warnings, they're usually safe to ignore for local testing.

**File Upload Errors**: Make sure the image file paths exist on your system.

**Timeout Errors**: Increase `defaultCommandTimeout` in `cypress.config.js` if tests time out.

## Next Steps

1. Open Cypress GUI: `npm run cypress:open`
2. Select a test file to run
3. Watch the test execute in the browser


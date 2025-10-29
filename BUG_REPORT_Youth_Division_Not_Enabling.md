# Bug Report: Youth Division Dropdown Remains Disabled After Category Selection in "Both" Registration Flow

## **Severity:** High
## **Priority:** High
## **Component:** Frontend - Event Creation Form (Payment Registration Section)
## **Assigned To:** Frontend Development Team

---

## **Summary**
The Youth Division dropdown remains disabled after successfully selecting "Youth Boys" as the Category when both Adult and Youth registrations are enabled simultaneously in the event creation form. This prevents users from completing the event creation process.

---

## **Steps to Reproduce**
1. Navigate to: `https://stage-usaflag-admin-portal-hefnfdgvhdgwfbck.eastus2-01.azurewebsites.net/events/create`
2. Complete the Details section and click "Next"
3. In Payment Registration section:
   - Enable "Both" checkbox (adult and youth registrations)
4. Complete Adult Registration section:
   - Select Style: "5v5 Collegiate"
   - Select Category: "Adult Coed"
   - Select Division: "Amateur"
5. Complete Youth Registration section:
   - Select Style: "5v5 Collegiate" ✓ (Works)
   - Select Category: "Youth Boys" ✓ (Works - selection confirmed)
   - Attempt to select Division: ❌ **Division dropdown remains disabled**

---

## **Expected Behavior**
After selecting "Youth Boys" as the Youth Category, the Youth Division dropdown should become enabled and allow selection of divisions (e.g., "Amateur").

---

## **Actual Behavior**
The Youth Division dropdown remains disabled even after:
- Category "Youth Boys" is successfully selected (verified by checking button text)
- Waiting up to 20 seconds
- Confirming the dropdown element is visible and present in the DOM

---

## **Environment**
- **URL:** Stage Environment: `https://stage-usaflag-admin-portal-hefnfdgvhdgwfbck.eastus2-01.azurewebsites.net`
- **Browser:** Chrome 141
- **Screen Resolution:** 1366x768
- **Date/Time:** [Current Date]

---

## **Technical Details**

### Element Information
- **Dropdown ID/Selector:** `button[role='combobox']` or `button[data-slot='select-trigger']`
- **Location:** Youth Registration section, Division field (last Division label in DOM when both sections are active)
- **Disabled State Indicators Found:**
  - `disabled` attribute/property
  - `aria-disabled="true"` 
  - CSS class `disabled`
  - `:disabled` pseudo-selector

### Workaround Behavior
- **Youth-Only Flow:** Works correctly when only Youth registration is enabled
- **Adult-Only Flow:** Works correctly when only Adult registration is enabled
- **Both Flow:** Fails when both Adult and Youth registrations are enabled simultaneously

### Console Errors
No JavaScript console errors observed during the interaction.

---

## **Evidence**
1. **Screenshot:** See attached Cypress test failure screenshot showing the disabled state
2. **Test File:** `cypress/e2e/create_event_full.cy.js` (line ~519-541)
3. **Comparison Tests:**
   - `create_event_youth_only.cy.js` - ✅ Works (simple 3s wait succeeds)
   - `create_event_adult_only.cy.js` - ✅ Works
   - `create_event_full.cy.js` - ❌ Fails (comprehensive 20s wait still fails)

---

## **Root Cause Hypothesis**
The issue appears to be a **frontend form state management bug** that occurs specifically when:
- Both Adult and Youth registration sections are active simultaneously
- The form's reactive state update mechanism fails to properly enable the Youth Division dropdown after Category selection
- Possible causes:
  1. State dependency conflict between Adult and Youth sections
  2. Missing event handler or state update for the "Both" flow scenario
  3. Race condition in form validation/reactive state updates
  4. Incorrect dependency chain: Division enable logic may not account for "Both" mode

---

## **Suggested Fixes**
1. **Verify State Management:**
   - Check that the Youth Division enable/disable logic listens to Youth Category changes when in "Both" mode
   - Ensure no state conflicts between Adult and Youth sections

2. **Check Dependency Chain:**
   - Verify: Style selection → Category selection → Division enable
   - Confirm all prerequisites are checked for Youth section independently of Adult section

3. **Review Reactive Forms Logic:**
   - Check if form validators/controllers properly handle concurrent Adult and Youth sections
   - Verify the Division dropdown enable logic doesn't have conflicting conditions

4. **Test Scenarios:**
   - Test with both sections enabled (this scenario)
   - Test that Division enables after Category in "Both" mode
   - Test that Adult and Youth sections operate independently

---

## **Impact**
- **User Impact:** Users cannot complete event creation when needing both Adult and Youth registrations
- **Business Impact:** Blocking critical workflow for tournament/event creation
- **Workaround:** Users must create separate events for Adult and Youth (not ideal)

---

## **Additional Notes**
- The automation test has been updated with comprehensive waiting logic and verification, confirming this is not an automation timing issue
- The test verifies Category selection is successful before attempting Division interaction
- This is specifically a frontend behavior issue, not a test automation problem

---

## **Contact**
**Reported By:** QA/Automation Team  
**Date Reported:** [Current Date]  
**Status:** New - Awaiting Frontend Team Review

---

**Please prioritize this issue as it blocks the primary event creation workflow.**


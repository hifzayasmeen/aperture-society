
# Development Log - Aperture Society

Roll-number value used: R = 5 (discount 10%, service charge PKR 200, quantity limit = smaller of capacity and 7).

## Development stages

1. **Data first.** I created `data.js` with 9 records in one array (3 categories) and the rule constants made from R. I checked the values with `console.log` before building any page.
2. **Planner logic.** I built the search/filter, add/update/remove functions and `calculateQuotation()`. At first I only printed results in the console, then I connected them to the page with DOM code.
3. **Budget, clear plan and extra rule.** I added `checkBudget()`, the `confirm()` before clearing the plan, and my business rule "training before trips".
4. **Form and testing.** I wrote one validator function for each form field, then added the confirmation summary, styling, responsive checks, testing and validation.

## Bugs

### Bug 1: a budget of 0 was rejected

- **Symptom:** When I typed `0` in the budget box and pressed "Check budget", the page said the budget must be a number.
- **Cause:** I tested with `if (!budget)`. In JavaScript, `0` is a falsy value, so the code treated a valid zero like an invalid or empty value.
- **Correction:** I first check for empty text with `text === ""`, then convert with `Number()`, then use `Number.isFinite()` to check it is a real number. Now `0` is accepted.
- **Test:** Budget `0` with a plan total of 2300 shows "Over budget by PKR 2300.00". Budget `0` with an empty plan shows "Exactly on budget". A blank budget still shows "Please enter a budget amount."

### Bug 2: the character counter did not reset

- **Symptom:** After I typed in the comments box and pressed "Reset form", the box became empty but the counter still showed the old number (for example 18 / 200).
- **Cause:** The `reset` event runs before the browser clears the fields. My code read the comment length too early, so it still saw the old text.
- **Correction:** I put the counter update inside `setTimeout(updateCommentCount, 0)`. This waits until the form has finished resetting, then reads the empty box.
- **Test:** I typed text, pressed Reset, and the counter showed "0 / 200 characters". Errors and the confirmation summary were also cleared.

## Scope mistake I corrected

I once declared `let subtotal = 0;` outside `calculateQuotation()`, so it was a global variable. Every time the quotation was calculated, the new prices were added to the old subtotal, and the total kept growing. I moved the line inside the function, so `subtotal` is a local variable that starts again from 0 on each call. After that, the same plan always gave the same total (for example 5780.00 for my first manual quotation).

## Design decision I changed

At first, adding an item that was already in the plan replaced its quantity. I saw that a user could lose the earlier quantity by mistake. I changed it so adding the same item again **adds** to the existing quantity (and stops at the maximum). Exact changes are made with the quantity box in the "My plan" table.

## Version control

My commits followed these stages: data and styles, home and planner pages, registration form, then README and TESTING files.
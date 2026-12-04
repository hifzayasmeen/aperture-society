# Aperture Society - Interactive Activity Planner

Web Technologies, Assignment 3 (BSCS Semester 5). Topic: University Society (a photography and film club).
Pages: `index.html` (Home), `planner.html` (Interactive Planner), `registration.html` (Membership Request).

**Roll-number value used: R = 5** (discount 10%, service charge PKR 200, quantity limit = smaller of capacity and 7).

## Explanation

HTML gives each page its structure: headings, tables, a form and empty containers such as the table bodies and the quotation fields. CSS in the shared `style.css` controls the look and the responsive layout. JavaScript reads the page through the DOM, calculates things, and changes the page by creating rows, writing text with `textContent` and switching CSS classes such as `hidden`, `msg-error` or `status-over`. Together they make a page that reacts to clicks, typing and form submission without any server.

JavaScript appears in three ways. The Home page has one inline handler (`onclick` on the "Say hello" button, showing an `alert()`) and an embedded script that calculates the summary. The planner and the form use external files, `planner.js` and `registration.js`, which attach events with `addEventListener()`. A third external file, `data.js`, is loaded first so the data exists before any script uses it. `loop-practice.js` is a separate console test.

All activities live in one array of objects called `catalogue`. Each object has `id`, `name`, `category`, `price`, `capacity` and `description`. The plan is a second array of objects (`id`, `name`, `category`, `price`, `quantity`), kept apart from the catalogue so filtering never changes it. Important functions are `filterCatalogue()`, `addToPlan()`, `removeFromPlan()`, `calculateQuotation()` and `checkBudget()`.

An example of parameters, return values and scope: `calculateQuotation(plan)` receives the plan as a parameter and returns an object with the subtotal, discount, service charge and final total. The variables `subtotal` and `line` exist only inside the function, so other code cannot change them by accident. One scope mistake I corrected is described in `DEV_LOG.md`.

Numeric conversion prevents a calculation error because everything typed into a box is text. Without conversion, `"2" + "3"` becomes `"23"`. `parseQuantity()` and `checkBudget()` use `Number()`, reject blanks, negatives and non-numbers, and a budget of `0` is accepted because the code compares with `""` rather than testing truthiness. If a price or quantity is invalid, `calculateQuotation()` uses `throw` and the caller uses `try...catch` to show a helpful message.

My additional business rule is "training before trips". A Field Trip can be added only when the plan already holds a Workshop, and removing the last Workshop also removes the trips. The purpose is to make sure members learn the basics of camera handling before outdoor shoots. It is implemented in `addToPlan()` and `removeFromPlan()` using the helper `planHasCategory()`.

One limitation is that the plan is stored only in memory. Refreshing the page, or moving to the form, loses the plan, and the form does not receive the selected activities.

## Assistance Declaration

*(Edit this so it is true for you.)* AI assistance (Claude by Anthropic) was used to generate the first version of the code, the documentation and the test script. I read the code, ran it in the browser, checked the two manual quotations by hand, and can explain every function. The topic, data and business rule were chosen with the assistant. No other external code was copied; the course notes and MDN were my references.

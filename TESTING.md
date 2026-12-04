# TESTING.md - Aperture Society

Roll-number value: **R = 5** -> discount 10% (needs 3 distinct items), service charge PKR 200, quantity limit = min(capacity, 7).
Tests were run on 4 December 2026. Planner and form actions were executed against the real pages (Chromium + a DOM test script); results below are the actual outputs.

## 1. Test cases

| Test | Input / action | Expected result | Actual result | Pass/Fail |
| --- | --- | --- | --- | --- |
| T1 Empty plan | Open planner, add nothing | Count 0; subtotal, discount, service charge and total all PKR 0.00; "plan is empty" message shown | Count 0, all four amounts PKR 0.00, empty-plan message visible | Pass |
| T2 Add existing item again | Add Portrait Lighting Workshop x2, then x3 | One row only, quantity updated to 5 | 1 row, quantity 5: "Updated Portrait Lighting Workshop to quantity 5." | Pass |
| T3 Quantity at maximum | Add 2 more to the same item (5 + 2) | Accepted: max is min(20, 7) = 7 | Quantity 7, accepted | Pass |
| T4 Quantity above maximum | Add 1 more (7 + 1); also 48-Hour Short Film x7 (capacity 6) | Both rejected with a message; plan unchanged | First: quantity stays 7 with "most you can have is 7". Second: not added, "at most 6 ... (capacity 6, general limit 7)" | Pass |
| T5 Discount, 2 vs 3 distinct | W01 x2 + W02 x1, then add C01 x1 | Two items: no discount. Three items: 10% of subtotal | Two: subtotal 3200, discount 0, total 3400.00. Three: subtotal 3700, discount 370.00, total 3530.00 | Pass |
| T6 Remove item, discount lost | Remove C01 from the three-item plan | Discount returns to 0 | Count 2, discount PKR 0.00, total PKR 3400.00 | Pass |
| T7 Search mixed case + spaces | Type `   PoRtRaIt  ` in search | Only Portrait Lighting Workshop shown; plan unchanged | 1 row shown; plan still had its item | Pass |
| T7b Search + category together | Search "portrait" with category Competition | No rows, no-match message | 0 rows, message visible | Pass |
| T8 Search with no matches | Type `zzzz` | "No activities match" message, count 0 of 9; Show full list restores all | Message visible, "Showing 0 of 9"; after reset 9 rows, search empty, category All | Pass |
| T9 Budget equals final total | Plan total 5780.00, budget 5780 | "Exactly on budget" with status-exact class | "Exactly on budget: nothing left over." (status-exact) | Pass |
| T9b Budget above / below total | Budgets 6000 and 5000 | Remaining 220.00 / over by 780.00 | "Within budget: ... PKR 220.00 remaining." / "Over budget by PKR 780.00." | Pass |
| T10 Blank, zero, negative, text budget | `   `, `0`, `-50`, `abc` | Blank, negative, text: invalid. Zero: valid | Blank: "Please enter a budget amount." Negative: "cannot be negative." Text: "must be a number". Zero with plan total 2300: valid, "Over budget by PKR 2300.00". Zero with empty plan: valid, "Exactly on budget" | Pass |
| T11a Invalid form, all blank | Click Send request on empty form | Errors beside name, email, age, date, wing, checkboxes; no summary | 6 errors shown next to the right controls; summary hidden | Pass |
| T11b Invalid form with past date | Name `   `, email `bad@mail`, age 15, date 2020-01-01 | Errors for each, including past date | Name, email, age ("between 16 and 65"), date ("cannot be earlier than today"), wing, checkbox errors; no summary | Pass |
| T11c Age and date boundaries | Age 16 and today's date; age 65; age 66 | 16, 65 and today accepted; 66 rejected | 16/65/today produced no error; 66 rejected | Pass |
| T11d Comment limit | 201 characters, then exactly 200 | Counter turns "over" at 201 and submit is blocked; 200 allowed | "201 / 200 characters" with over-limit class and error; 200 allowed | Pass |
| T12 Valid submission then Reset | Fill valid dummy data (comment contains `<b>Hi</b>`), submit, press Reset | Summary appears with comment shown as plain text; Reset clears errors, summary, counter | Summary shown; `<b>` displayed as text (no bold element); after Reset summary hidden, 0 errors, counter "0 / 200 characters", fields empty | Pass |
| T13 Plan quantity edit | Change plan quantity of a quantity-1 item to 9 | Rejected, old value restored | "The most you can have of ... is 7."; box returned to 1 | Pass |
| T14 Cancel clear | Click Clear plan and press Cancel in the confirm box | Plan unchanged | "Clear cancelled. Your plan is unchanged." (row still present) | Pass |
| T15 Business rule: trip first | Add Walled City Photo Walk to an empty plan | Rejected, asks for a Workshop | "Add at least one Workshop before adding the field trip ..." | Pass |
| T16 Business rule: remove last workshop | Remove the last Workshop while a trip is in the plan | Trips removed too, total returns to zero | Message "No workshops are left, so 1 field trip(s) were removed too."; plan empty, all PKR 0.00 | Pass |
| T17 Home summary | Open index.html | Calculated: 9 activities, lowest 500, highest 2500 | 9, PKR 500.00, PKR 2500.00 | Pass |
| T18 Invalid quantity text | Quantity `abc` (blank), `0`, `1.5` in the catalogue box | Error message, nothing added | "Please enter a quantity." / "Quantity must be a whole number of 1 or more." (both 0 and 1.5) | Pass |

## 2. Manual quotations compared with the program

**Quotation 1:** Portrait Lighting x2, Mobile Photography x1, Walled City Photo Walk x3.
Subtotal = 2 x 1200 + 1 x 800 + 3 x 1000 = 2400 + 800 + 3000 = **6200**. Three distinct items, so discount = 10% of 6200 = **620**. Service charge = 100 + 20 x 5 = **200**. Final = 6200 - 620 + 200 = **5780.00**.
Program output: subtotal 6200.00, discount 620.00, service 200.00, total **5780.00**. Match.

**Quotation 2:** Mobile Photography x2, Inter-University Photo Contest Entry x1.
Subtotal = 2 x 800 + 500 = **2100**. Two distinct items, so discount = **0**. Service = **200**. Final = 2100 + 200 = **2300.00**.
Program output: subtotal 2100.00, discount 0.00, service 200.00, total **2300.00**. Match.

## 3. Browser, screen, console and HTML checks

| Check | How | Result |
| --- | --- | --- |
| Browser 1: Chromium | Automated run, all three pages | All features worked; no differences from expected |
| Browser 2: ______ (Firefox / Edge) | **Student to test by hand and fill in** | _Write "no differences observed" or describe any difference, e.g. date-picker look_ |
| Narrow screen | 375 px wide viewport (screenshots 05 and 06) | No sideways page scroll (page width stayed 375 px); tables scroll inside their own box; buttons and inputs remain usable |
| Console errors | Opened all three pages in Chromium and used the features | No errors or warnings |
| HTML validation | **Student to run** each page through https://validator.w3.org/#validate_by_upload and paste a screenshot | _Record "0 errors" or the fixes you made_ |

## 4. Screenshots (in the main repository folder)

`01-home.png`, `02-planner.png`, `03-validation-errors.png`, `04-success.png`, `05-planner-mobile.png`, `06-form-mobile.png`. Add the two HTML validation screenshots yourself.

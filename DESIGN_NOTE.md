# Design Note - Aperture Society (one page)

> Draft prepared with AI help. Re-read it, change the wording to your own, and redraw the sketches by hand if your teacher wants hand-drawn sketches.

## 1. Sketch of the three pages

```
HOME (index.html)                PLANNER (planner.html)               FORM (registration.html)
+--------------------------+     +-------------------------------+    +---------------------------+
| Aperture Society  [nav]  |     | header + nav                  |    | header + nav              |
+--------------------------+     | [note: trips need a workshop] |    | fieldset: About you       |
| Intro text  [Say hello]  |     | message bar                   |    |  name, email, age, date   |
| [ frame ][ frame ][frame]|     | +--------------+ +----------+ |    | fieldset: Membership      |
|  count    lowest  highest|     | | search,filter| | Quotation| |    |  wing (dropdown)          |
| How it works + JS notice |     | | catalogue tbl| | budget   | |    |  radios, checkboxes       |
+--------------------------+     | +--------------+ +----------+ |    |  comments + 0/200 counter |
                                 | My plan table  [Clear plan]   |    | [Send request] [Reset]    |
                                 +-------------------------------+    | confirmation summary      |
                                                                      +---------------------------+
```

## 2. Record structure

```js
{ id: "W01", name: "Portrait Lighting Workshop", category: "Workshop",
  price: 1200, capacity: 20, description: "..." }          // catalogue: array of 9 objects, 3 categories
{ id: "W01", name: "...", category: "Workshop", price: 1200, quantity: 2 }   // selectedPlan item
```

## 3. Pseudocode

**Add an item** (id, quantity)
```
find the item in the catalogue; if missing -> fail
maxAllowed = min(item.capacity, 2 + R)
if item is a Field Trip and plan has no Workshop -> fail with message
position = search the plan for id (while loop)
if position is -1:
    if quantity > maxAllowed -> fail
    push a new object into the plan
else:
    newQuantity = old quantity + quantity
    if newQuantity > maxAllowed -> fail
    set the plan item's quantity to newQuantity
return success message
```

**Calculate the quotation** (plan)
```
subtotal = 0
for each line in plan:
    if price or quantity is invalid -> throw an Error
    subtotal = subtotal + price * quantity
distinct = number of lines
discount = 0
if distinct >= 3: discount = subtotal * (5 + R) / 100
service = 0
if plan is not empty: service = 100 + 20 * R
final = subtotal - discount + service
return all five numbers
```

## 4. Additional business rule: "Training before trips"

A Field Trip can be added only if the plan already contains a Workshop; removing the last Workshop also removes any Field Trips. **Justification:** outdoor shoots are crowded and use expensive equipment, so the society wants every member on a trip to have had basic training first. It changes behaviour because it can block an add and can change the plan on removal. It does not repeat the discount, service charge or quantity rules.

## 5. DOM tree of one section (quotation panel on planner.html)

```
aside#quotation-panel                (PARENT)
 |-- h2#quote-heading                (child 1; sibling of dl and h3)
 |     `-- "Your quotation"          (TEXT NODE)
 |-- p#quote-error                   (child 2)
 |-- dl.quote                        (child 3; sibling of h2)
 |     |-- div > dt "Distinct activities" + dd#quote-count
 |     |-- div > dt "Subtotal"            + dd#quote-subtotal
 |     |-- div > dt #discount-label       + dd#quote-discount
 |     |-- div > dt "Service charge"      + dd#quote-service
 |     `-- div.final > dt "Final total"   + dd#quote-total
 |-- h3 "Check your budget"          (child 4)
 |-- label, input#budget-input, button#budget-button, p#budget-result
```
Parent: `aside#quotation-panel`. Children: `h2`, `p`, `dl`, `h3`, `label`, `input`, `button`, `p`. Two siblings: `h2#quote-heading` and `dl.quote`. Text node: the text "Your quotation" inside the `h2`.

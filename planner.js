// planner.js - catalogue display, plan building, quotation and budget check.
// Needs data.js to be loaded first (catalogue + rule constants).

// ---------- grabbing page elements once ----------
const searchInput = document.getElementById("search-input");
const categorySelect = document.getElementById("category-filter");
const resetFilterButton = document.getElementById("reset-filter");
const resultCount = document.getElementById("result-count");
const noResults = document.getElementById("no-results");
const catalogueBody = document.querySelector("#catalogue-table tbody");

const planBody = document.querySelector("#plan-table tbody");
const planTable = document.getElementById("plan-table");
const planEmpty = document.getElementById("plan-empty");
const clearButton = document.getElementById("clear-button");
const planMessage = document.getElementById("plan-message");

const quoteCount = document.getElementById("quote-count");
const quoteSubtotal = document.getElementById("quote-subtotal");
const quoteDiscount = document.getElementById("quote-discount");
const quoteService = document.getElementById("quote-service");
const quoteTotal = document.getElementById("quote-total");
const quoteError = document.getElementById("quote-error");
const discountLabel = document.getElementById("discount-label");

const budgetInput = document.getElementById("budget-input");
const budgetButton = document.getElementById("budget-button");
const budgetResult = document.getElementById("budget-result");

// The plan: an array of objects { id, name, category, price, quantity }.
// It is separate from the catalogue, so filtering never changes it.
const selectedPlan = [];

// ---------- small helper functions ----------

// Returns text like "PKR 1200.00". The number itself is NOT changed.
function formatMoney(amount) {
  return "PKR " + amount.toFixed(2);
}

// Maximum quantity = smaller of the item's capacity and (2 + R).
function getMaxQuantity(item) {
  return Math.min(item.capacity, QUANTITY_RULE_BASE);
}

// Finds a catalogue record by id. Returns the object or undefined.
function findItemById(id) {
  return catalogue.find(function (item) {
    return item.id === id;
  });
}

// WHILE loop: looks through the plan for an id.
// Returns its position, or -1 when the item is not in the plan yet.
function findSelectedIndex(id) {
  let position = 0;
  while (position < selectedPlan.length && selectedPlan[position].id !== id) {
    position++;
  }
  if (position < selectedPlan.length) {
    return position;
  }
  return -1;
}

// Does the plan contain at least one item of this category?
function planHasCategory(category) {
  return selectedPlan.some(function (line) {
    return line.category === category;
  });
}

// Converts the text typed in a quantity box into a number.
// THROWS an Error when the text is not a whole number of at least 1.
function parseQuantity(text) {
  const cleaned = String(text).trim();
  if (cleaned === "") {
    throw new Error("Please enter a quantity.");
  }
  const number = Number(cleaned);          // text -> number conversion
  if (!Number.isInteger(number) || number < 1) {
    throw new Error("Quantity must be a whole number of 1 or more.");
  }
  return number;
}

// ---------- showing messages ----------
function showMessage(text, type) {
  planMessage.textContent = text;
  planMessage.classList.remove("msg-ok", "msg-error", "msg-info");
  planMessage.classList.add("msg-" + type);
  console.log("[planner] " + text);
}

// ---------- searching and filtering ----------

// Returns a NEW array of items that match both the search text and the category.
function filterCatalogue(searchText, category) {
  const cleanText = searchText.trim().toLowerCase();   // ignore spaces and case
  return catalogue.filter(function (item) {
    const nameMatches = item.name.toLowerCase().includes(cleanText);
    const categoryMatches = category === "All" || item.category === category;
    return nameMatches && categoryMatches;
  });
}

// Small helper: makes a <td> with plain text (textContent is safe).
function makeCell(text, className) {
  const cell = document.createElement("td");
  cell.textContent = text;
  if (className) {
    cell.className = className;
  }
  return cell;
}

function renderCatalogue(list) {
  catalogueBody.textContent = "";   // empty the old rows

  list.forEach(function (item) {
    const row = document.createElement("tr");

    // name cell with the description underneath
    const nameCell = document.createElement("td");
    const nameText = document.createElement("strong");
    nameText.textContent = item.name;
    const descText = document.createElement("div");
    descText.className = "desc";
    descText.textContent = item.description;
    nameCell.appendChild(nameText);
    nameCell.appendChild(descText);

    row.appendChild(nameCell);
    row.appendChild(makeCell(item.category));
    row.appendChild(makeCell(item.price.toFixed(2), "num"));
    row.appendChild(makeCell(String(getMaxQuantity(item)), "num"));

    // quantity box
    const qtyCell = document.createElement("td");
    const qtyInput = document.createElement("input");
    qtyInput.type = "number";
    qtyInput.className = "qty";
    qtyInput.value = "1";
    qtyInput.min = "1";
    qtyInput.setAttribute("aria-label", "Quantity for " + item.name);
    qtyCell.appendChild(qtyInput);
    row.appendChild(qtyCell);

    // add button
    const buttonCell = document.createElement("td");
    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "small";
    addButton.textContent = "Add to plan";
    addButton.addEventListener("click", function () {
      handleAddClick(item, qtyInput.value);
    });
    buttonCell.appendChild(addButton);
    row.appendChild(buttonCell);

    catalogueBody.appendChild(row);
  });
}

function applyFilters() {
  const matches = filterCatalogue(searchInput.value, categorySelect.value);
  renderCatalogue(matches);

  if (matches.length === 0) {
    noResults.classList.remove("hidden");
  } else {
    noResults.classList.add("hidden");
  }
  resultCount.textContent = "Showing " + matches.length + " of " + catalogue.length + " activities.";
}

// ---------- changing the plan ----------

// Adds an item (or increases its quantity). Returns { ok, message }.
function addToPlan(id, quantity) {
  const item = findItemById(id);
  if (!item) {
    return { ok: false, message: "That activity could not be found." };
  }
  const maxAllowed = getMaxQuantity(item);

  // additional business rule: trips need a workshop first
  if (item.category === TRIP_CATEGORY && !planHasCategory(PREREQUISITE_CATEGORY)) {
    return {
      ok: false,
      message: "Add at least one Workshop before adding the field trip \"" + item.name + "\"."
    };
  }

  const index = findSelectedIndex(id);

  if (index === -1) {
    // not in the plan yet
    if (quantity > maxAllowed) {
      return {
        ok: false,
        message: "You can add at most " + maxAllowed + " of \"" + item.name + "\" (capacity " +
          item.capacity + ", general limit " + QUANTITY_RULE_BASE + ")."
      };
    }
    selectedPlan.push({
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      quantity: quantity
    });
    return { ok: true, message: "Added " + quantity + " x " + item.name + " to your plan." };
  }

  // already in the plan: update the quantity instead of adding a duplicate row
  const newQuantity = selectedPlan[index].quantity + quantity;
  if (newQuantity > maxAllowed) {
    return {
      ok: false,
      message: "\"" + item.name + "\" is already in your plan with " + selectedPlan[index].quantity +
        ". The most you can have is " + maxAllowed + "."
    };
  }
  selectedPlan[index].quantity = newQuantity;
  return { ok: true, message: "Updated " + item.name + " to quantity " + newQuantity + "." };
}

// Sets an exact quantity for an item already in the plan.
function setPlanQuantity(id, quantity) {
  const index = findSelectedIndex(id);
  if (index === -1) {
    return { ok: false, message: "That activity is not in your plan." };
  }
  const item = findItemById(id);
  const maxAllowed = getMaxQuantity(item);
  if (quantity > maxAllowed) {
    return { ok: false, message: "The most you can have of \"" + item.name + "\" is " + maxAllowed + "." };
  }
  selectedPlan[index].quantity = quantity;
  return { ok: true, message: "Quantity of " + item.name + " is now " + quantity + "." };
}

// Removes an item. Also applies the business rule: with no workshops
// left, field trips are removed too. Returns a message string.
function removeFromPlan(id) {
  const index = findSelectedIndex(id);
  if (index === -1) {
    return "That activity is not in your plan.";
  }
  const removedName = selectedPlan[index].name;
  selectedPlan.splice(index, 1);
  let message = "Removed " + removedName + " from your plan.";

  if (!planHasCategory(PREREQUISITE_CATEGORY)) {
    let removedTrips = 0;
    // go backwards so splice does not skip items
    for (let i = selectedPlan.length - 1; i >= 0; i--) {
      if (selectedPlan[i].category === TRIP_CATEGORY) {
        selectedPlan.splice(i, 1);
        removedTrips++;
      }
    }
    if (removedTrips > 0) {
      message += " No workshops are left, so " + removedTrips + " field trip(s) were removed too.";
    }
  }
  return message;
}

// ---------- the quotation ----------

// Takes the plan array and returns an object with all the amounts.
// THROWS an Error if a price or quantity is not a valid number.
function calculateQuotation(plan) {
  let subtotal = 0;

  for (let i = 0; i < plan.length; i++) {
    const line = plan[i];
    if (typeof line.price !== "number" || Number.isNaN(line.price) || line.price < 0) {
      throw new Error("The price of \"" + line.name + "\" is not a valid number.");
    }
    if (!Number.isInteger(line.quantity) || line.quantity < 1) {
      throw new Error("The quantity of \"" + line.name + "\" must be a whole number of 1 or more.");
    }
    subtotal += line.price * line.quantity;
  }

  const distinctCount = plan.length;   // the plan never holds duplicates

  let discount = 0;
  if (distinctCount >= DISCOUNT_MIN_ITEMS) {
    // Math.round keeps the result to 2 decimal places
    discount = Math.round(subtotal * DISCOUNT_PERCENT) / 100;
  }

  let serviceCharge = 0;
  if (distinctCount > 0) {
    serviceCharge = SERVICE_CHARGE;
  }

  const finalTotal = subtotal - discount + serviceCharge;
  return {
    distinctCount: distinctCount,
    subtotal: subtotal,
    discount: discount,
    serviceCharge: serviceCharge,
    finalTotal: finalTotal
  };
}

// Reads the latest quotation (or null if something went wrong).
let latestQuotation = null;

function renderQuotation() {
  try {
    const quote = calculateQuotation(selectedPlan);
    latestQuotation = quote;

    quoteError.classList.add("hidden");
    quoteCount.textContent = quote.distinctCount;
    quoteSubtotal.textContent = formatMoney(quote.subtotal);
    quoteDiscount.textContent = formatMoney(quote.discount);
    quoteService.textContent = formatMoney(quote.serviceCharge);
    quoteTotal.textContent = formatMoney(quote.finalTotal);

    // label explains why a discount is (not) applied
    if (quote.discount > 0) {
      discountLabel.textContent = "Discount (" + DISCOUNT_PERCENT + "%)";
    } else {
      discountLabel.textContent = "Discount (needs " + DISCOUNT_MIN_ITEMS + " different activities)";
    }

    // direct style change: grey total for an empty plan, dark otherwise
    if (quote.distinctCount === 0) {
      quoteTotal.style.color = "#6b7a85";
    } else {
      quoteTotal.style.color = "#1b2a3a";
    }
  } catch (error) {
    latestQuotation = null;
    quoteError.textContent = "Could not calculate the quotation: " + error.message;
    quoteError.classList.remove("hidden");
  }
}

// ---------- the plan table ----------
function renderPlan() {
  planBody.textContent = "";

  const isEmpty = selectedPlan.length === 0;
  planEmpty.classList.toggle("hidden", !isEmpty);
  planTable.classList.toggle("hidden", isEmpty);

  selectedPlan.forEach(function (line) {
    const row = document.createElement("tr");
    row.appendChild(makeCell(line.name));
    row.appendChild(makeCell(line.price.toFixed(2), "num"));

    const qtyCell = document.createElement("td");
    const qtyInput = document.createElement("input");
    qtyInput.type = "number";
    qtyInput.className = "qty";
    qtyInput.min = "1";
    qtyInput.value = String(line.quantity);
    qtyInput.setAttribute("aria-label", "Quantity of " + line.name + " in plan");
    qtyInput.addEventListener("change", function () {
      handleQuantityChange(line.id, qtyInput.value);
    });
    qtyCell.appendChild(qtyInput);
    row.appendChild(qtyCell);

    row.appendChild(makeCell((line.price * line.quantity).toFixed(2), "num"));

    const buttonCell = document.createElement("td");
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "small secondary";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", function () {
      handleRemoveClick(line.id);
    });
    buttonCell.appendChild(removeButton);
    row.appendChild(buttonCell);

    planBody.appendChild(row);
  });
}

// Redraws everything that depends on the plan.
function refreshPlanView() {
  renderPlan();
  renderQuotation();
  // if the user already typed a budget, keep its result up to date
  if (budgetInput.value.trim() !== "") {
    runBudgetCheck();
  }
}

// ---------- budget ----------

// Takes the typed text and the final total. Returns an object describing the result.
// Note: 0 is a VALID budget, so we compare with "" instead of using !budget.
function checkBudget(rawText, finalTotal) {
  const text = rawText.trim();
  if (text === "") {
    return { valid: false, cssClass: "status-invalid", message: "Please enter a budget amount." };
  }

  const budget = Number(text);
  if (!Number.isFinite(budget)) {
    return { valid: false, cssClass: "status-invalid", message: "The budget must be a number, for example 5000." };
  }
  if (budget < 0) {
    return { valid: false, cssClass: "status-invalid", message: "The budget cannot be negative." };
  }

  // round to 2 decimals to avoid tiny floating point differences
  const difference = Math.round((budget - finalTotal) * 100) / 100;

  if (difference > 0) {
    return {
      valid: true,
      cssClass: "status-within",
      message: "Within budget: you have " + formatMoney(difference) + " remaining."
    };
  } else if (difference === 0) {
    return { valid: true, cssClass: "status-exact", message: "Exactly on budget: nothing left over." };
  } else {
    return {
      valid: true,
      cssClass: "status-over",
      message: "Over budget by " + formatMoney(Math.abs(difference)) + "."
    };
  }
}

function runBudgetCheck() {
  const total = latestQuotation ? latestQuotation.finalTotal : 0;
  const result = checkBudget(budgetInput.value, total);

  budgetResult.textContent = result.message;
  budgetResult.classList.remove("hidden", "status-within", "status-exact", "status-over", "status-invalid");
  budgetResult.classList.add(result.cssClass);
}

// ---------- event handlers ----------
function handleAddClick(item, quantityText) {
  try {
    const quantity = parseQuantity(quantityText);
    const result = addToPlan(item.id, quantity);
    showMessage(result.message, result.ok ? "ok" : "error");
    refreshPlanView();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

function handleQuantityChange(id, quantityText) {
  try {
    const quantity = parseQuantity(quantityText);
    const result = setPlanQuantity(id, quantity);
    showMessage(result.message, result.ok ? "ok" : "error");
  } catch (error) {
    showMessage(error.message, "error");
  }
  refreshPlanView();   // also puts the old value back if the new one was rejected
}

function handleRemoveClick(id) {
  const message = removeFromPlan(id);
  showMessage(message, "info");
  refreshPlanView();
}

searchInput.addEventListener("input", applyFilters);
categorySelect.addEventListener("change", applyFilters);

resetFilterButton.addEventListener("click", function () {
  searchInput.value = "";
  categorySelect.value = "All";
  applyFilters();
  showMessage("Filters cleared. Showing the full list.", "info");
});

budgetButton.addEventListener("click", runBudgetCheck);

clearButton.addEventListener("click", function () {
  if (selectedPlan.length === 0) {
    showMessage("Your plan is already empty.", "info");
    return;
  }
  const sure = confirm("Clear your whole plan? This cannot be undone.");
  if (sure) {
    selectedPlan.length = 0;   // empties the same array
    showMessage("Your plan has been cleared.", "info");
    refreshPlanView();
  } else {
    showMessage("Clear cancelled. Your plan is unchanged.", "info");
  }
});

// ---------- start-up ----------
applyFilters();
refreshPlanView();

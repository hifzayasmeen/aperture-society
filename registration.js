// registration.js - validation and confirmation for the membership request form.
// Scripts are loaded at the end of <body>, so every element below already exists.

const form = document.getElementById("member-form");
const nameInput = document.getElementById("full-name");
const emailInput = document.getElementById("email");
const ageInput = document.getElementById("age");
const dateInput = document.getElementById("pref-date");
const wingSelect = document.getElementById("wing");
const commentsInput = document.getElementById("comments");
const commentCount = document.getElementById("comment-count");
const confirmation = document.getElementById("confirmation");

const MAX_COMMENT_LENGTH = 200;
const MIN_AGE = 16;
const MAX_AGE = 65;

// ---------- validators ----------
// Each one takes a value and RETURNS an error message ("" means the value is fine).

function validateName(value) {
  if (value.trim() === "") {
    return "Please enter your full name (spaces alone are not accepted).";
  }
  return "";
}

function validateEmail(value) {
  const email = value.trim();
  if (email === "") {
    return "Please enter your email address.";
  }
  // simple pattern: something@something.something with no spaces
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(email)) {
    return "Enter a valid email such as name@example.com.";
  }
  return "";
}

function validateAge(value) {
  if (value.trim() === "") {
    return "Please enter your age.";
  }
  const age = Number(value);              // convert text to number first
  if (!Number.isInteger(age)) {
    return "Age must be a whole number.";
  }
  if (age < MIN_AGE || age > MAX_AGE) {
    return "Age must be between " + MIN_AGE + " and " + MAX_AGE + " (inclusive).";
  }
  return "";
}

function validateDate(value) {
  if (value === "") {
    return "Please choose a preferred date.";
  }
  const chosen = new Date(value + "T00:00:00");   // midnight at the start of the chosen day
  if (Number.isNaN(chosen.getTime())) {
    return "That date is not valid.";
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);                     // midnight today, so "today" is allowed
  if (chosen < today) {
    return "The date cannot be earlier than today.";
  }
  return "";
}

function validateWing(value) {
  if (value === "") {
    return "Please choose a wing from the list.";
  }
  return "";
}

function validateMembership(selectedValue) {
  if (selectedValue === null) {
    return "Please choose a membership type.";
  }
  return "";
}

function validateInterests(checkedCount) {
  if (checkedCount === 0) {
    return "Tick at least one option.";
  }
  return "";
}

function validateComments(text) {
  if (text.length > MAX_COMMENT_LENGTH) {
    return "Comments are too long by " + (text.length - MAX_COMMENT_LENGTH) + " character(s).";
  }
  return "";
}

// ---------- showing and clearing errors ----------
function showError(errorId, message, control) {
  document.getElementById(errorId).textContent = message;
  if (control && message !== "") {
    control.classList.add("invalid");
  }
}

function clearErrors() {
  const errorSpans = document.querySelectorAll(".error");
  errorSpans.forEach(function (span) {
    span.textContent = "";
  });
  const invalidControls = document.querySelectorAll(".invalid");
  invalidControls.forEach(function (control) {
    control.classList.remove("invalid");
  });
}

// ---------- reading the form ----------
function getSelectedMembership() {
  const chosen = document.querySelector('input[name="membership"]:checked');
  if (chosen) {
    return chosen.value;
  }
  return null;
}

function getCheckedInterests() {
  const boxes = document.querySelectorAll('input[name="interests"]:checked');
  const values = [];
  boxes.forEach(function (box) {
    values.push(box.value);
  });
  return values;
}

// ---------- live character counter ----------
function updateCommentCount() {
  const length = commentsInput.value.length;
  commentCount.textContent = length + " / " + MAX_COMMENT_LENGTH + " characters";
  if (length > MAX_COMMENT_LENGTH) {
    commentCount.classList.add("over-limit");
  } else {
    commentCount.classList.remove("over-limit");
  }
}

// ---------- confirmation summary (built with textContent, never innerHTML) ----------
function addSummaryRow(list, label, value) {
  const term = document.createElement("dt");
  term.textContent = label;
  const detail = document.createElement("dd");
  detail.textContent = value;
  list.appendChild(term);
  list.appendChild(detail);
}

function showConfirmation(data) {
  confirmation.textContent = "";

  const heading = document.createElement("h2");
  heading.textContent = "Request received (demo only)";
  const intro = document.createElement("p");
  intro.textContent = "Thank you, " + data.name.trim() + ". Here is what you entered:";

  const list = document.createElement("dl");
  addSummaryRow(list, "Email", data.email.trim());
  addSummaryRow(list, "Age", data.age);
  addSummaryRow(list, "Preferred date", data.date);
  addSummaryRow(list, "Wing", data.wing);
  addSummaryRow(list, "Membership type", data.membership);
  addSummaryRow(list, "Options chosen", data.interests.join(", "));
  if (data.comments.trim() !== "") {
    addSummaryRow(list, "Comments", data.comments.trim());
  }

  confirmation.appendChild(heading);
  confirmation.appendChild(intro);
  confirmation.appendChild(list);
  confirmation.classList.remove("hidden");
}

// ---------- events ----------
form.addEventListener("submit", function (event) {
  event.preventDefault();          // stop the page from reloading
  clearErrors();
  confirmation.textContent = "";
  confirmation.classList.add("hidden");

  const interests = getCheckedInterests();
  const membership = getSelectedMembership();

  // run every check and remember each message
  const problems = [
    { id: "full-name-error", message: validateName(nameInput.value), control: nameInput },
    { id: "email-error", message: validateEmail(emailInput.value), control: emailInput },
    { id: "age-error", message: validateAge(ageInput.value), control: ageInput },
    { id: "pref-date-error", message: validateDate(dateInput.value), control: dateInput },
    { id: "wing-error", message: validateWing(wingSelect.value), control: wingSelect },
    { id: "membership-error", message: validateMembership(membership), control: null },
    { id: "interests-error", message: validateInterests(interests.length), control: null },
    { id: "comments-error", message: validateComments(commentsInput.value), control: commentsInput }
  ];

  let errorCount = 0;
  problems.forEach(function (problem) {
    if (problem.message !== "") {
      errorCount++;
      showError(problem.id, problem.message, problem.control);
    }
  });

  if (errorCount > 0) {
    console.log("Form not sent: " + errorCount + " problem(s) found.");
    return;
  }

  showConfirmation({
    name: nameInput.value,
    email: emailInput.value,
    age: ageInput.value,
    date: dateInput.value,
    wing: wingSelect.value,
    membership: membership,
    interests: interests,
    comments: commentsInput.value
  });
  confirmation.scrollIntoView({ behavior: "smooth" });
});

commentsInput.addEventListener("input", updateCommentCount);

form.addEventListener("reset", function () {
  clearErrors();
  confirmation.textContent = "";
  confirmation.classList.add("hidden");
  // the reset event fires BEFORE the fields are emptied,
  // so update the counter on the next tick
  setTimeout(updateCommentCount, 0);
});

updateCommentCount();

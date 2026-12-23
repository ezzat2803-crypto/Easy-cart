// Client-side validation with regular expressions. api/order.php repeats these checks.
const RULES = {
  fullName: [/^[\p{L}\p{M} .'-]{3,80}$/u, "Enter your name (3 to 80 letters)."],
  email:    [/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i, "Enter an email like name@example.com."],
  phone:    [/^01[0125][0-9]{8}$/, "Enter an 11-digit Egyptian mobile number."],
  city:     [/^.+$/, "Choose a city."],
  address:  [/^.{5,150}$/, "Enter your street address (at least 5 characters)."],
  notes:    [/^[\s\S]{0,250}$/, "Keep notes under 250 characters."]
};

// Puts a message under one input (or clears it when the message is empty).
function setError(field, message) {
  let box = field.parentElement.querySelector(".error");
  if (!box) {
    box = document.createElement("span");
    box.className = "error";
    field.parentElement.appendChild(box);
  }
  box.textContent = message;
  field.classList.toggle("invalid", Boolean(message));
}

// Returns true when the field passes its rule.
function checkField(field) {
  const rule = RULES[field.name];
  if (!rule) return true;
  const valid = rule[0].test(field.value.trim());
  setError(field, valid ? "" : rule[1]);
  return valid;
}

// Checks every field so the user sees all mistakes at once.
function validateForm(form) {
  return Object.keys(RULES).map(name => checkField(form.elements[name])).every(Boolean);
}

// Shows the messages sent back by the server.
function showErrors(form, errors) {
  Object.entries(errors).forEach(([name, message]) => {
    if (form.elements[name]) setError(form.elements[name], message);
  });
}

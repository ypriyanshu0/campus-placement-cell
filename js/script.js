// ===== 1. Mobile menu =====
const menuButton = document.getElementById("menuButton");
const menu = document.getElementById("menu");

menuButton.addEventListener("click", function () {
  const isOpen = menu.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", isOpen);
});

// ===== 2. Dropdown menu =====
const dropButton = document.getElementById("dropButton");
const dropList = document.getElementById("dropList");

function setDropdown(isOpen) {
  dropList.classList.toggle("open", isOpen);
  dropButton.setAttribute("aria-expanded", isOpen);
}

dropButton.addEventListener("click", function (event) {
  event.stopPropagation();
  setDropdown(!dropList.classList.contains("open"));
});

// Close the dropdown on an outside click or the Escape key
document.addEventListener("click", function () { setDropdown(false); });
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") { setDropdown(false); }
});

// ===== 3. Expandable FAQs (loop through every question) =====
const questions = document.querySelectorAll(".faq-question");

for (const question of questions) {
  question.addEventListener("click", function () {
    const answer = question.nextElementSibling;
    answer.hidden = !answer.hidden;
    question.setAttribute("aria-expanded", !answer.hidden);
  });
}

// ===== 4. FAQ search =====
const search = document.getElementById("faqSearch");

if (search) {
  search.addEventListener("input", function () {
    const word = search.value.trim().toLowerCase();
    let found = 0;
    for (const item of document.querySelectorAll(".faq")) {
      const match = item.textContent.toLowerCase().includes(word);
      item.hidden = !match;
      if (match) { found++; }
    }
    document.getElementById("noResult").hidden = found > 0;
  });
}

// ===== 5. Inquiry form validation =====
const form = document.getElementById("inquiryForm");

function showError(field, text) {
  const status = document.getElementById("formStatus");
  status.className = "";
  status.textContent = text;
  field.classList.add("invalid");
  field.focus();
}

if (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const status = document.getElementById("formStatus");
    const name = document.getElementById("name");
    const email = document.getElementById("email");
    const message = document.getElementById("message");

    // Remove old error marks
    for (const field of [name, email, message]) {
      field.classList.remove("invalid");
    }

    // Check that no field is empty
    for (const field of [name, email, message]) {
      if (field.value.trim() === "") {
        showError(field, "Please fill in the " + field.id + " field.");
        return;
      }
    }

    // Check the email format: text @ text . text
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.value.trim())) {
      showError(email, "Please enter a valid email address.");
      return;
    }

    status.className = "success";
    status.textContent = "Your details are valid. This is a demo, so nothing was sent.";
    alert("Thank you, " + name.value.trim() + "! Your inquiry passed validation.");
    form.reset();
  });
}

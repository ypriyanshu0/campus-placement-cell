// ===== Safe browser storage (works even if storage is blocked) =====
function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch (error) { return fallback; }
}
function writeStore(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (error) { /* the feature still works for this visit */ }
}
const byId = (id) => document.getElementById(id);

// ===== 1. Dark / light mode =====
const themeButton = byId("themeButton");
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.textContent = theme === "light" ? "Dark mode" : "Light mode";
}
setTheme(readStore("theme", "dark"));
themeButton.addEventListener("click", function () {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  setTheme(next);
  writeStore("theme", next);
});

// ===== 2. Back to top button =====
const topButton = byId("topButton");
window.addEventListener("scroll", function () { topButton.hidden = window.scrollY < 300; });
topButton.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

// ===== 3. Countdown to the next drive (home page) =====
if (byId("days")) {
  const timerId = setInterval(updateCountdown, 1000);
  function updateCountdown() {
    const now = new Date();
    const next = drives.find((d) => new Date(d.date + "T09:00:00") > now);
    if (!next) {
      byId("nextName").textContent = ": no upcoming sample drive";
      clearInterval(timerId);
      return;
    }
    let left = Math.floor((new Date(next.date + "T09:00:00") - now) / 1000);
    byId("nextName").textContent = ": " + next.company;
    byId("days").textContent = Math.floor(left / 86400);
    byId("hours").textContent = Math.floor((left % 86400) / 3600);
    byId("minutes").textContent = Math.floor((left % 3600) / 60);
    byId("seconds").textContent = left % 60;
  }
  updateCountdown();
}

// ===== 4. Counting numbers (home page) =====
for (const counter of document.querySelectorAll(".count")) {
  const target = Number(counter.dataset.target);
  let value = 0;
  counter.textContent = value;
  const step = setInterval(function () {
    value++;
    counter.textContent = value;
    if (value >= target) { clearInterval(step); }
  }, 200);
}

// ===== 5. Search, filter, sort and save drives (updates page) =====
if (byId("driveRows")) {
  let saved = readStore("savedDrives", []);

  function showDrives() {
    const word = byId("driveSearch").value.trim().toLowerCase();
    const type = byId("driveType").value;
    const sortBy = byId("driveSort").value;

    const list = drives
      .filter((d) => (d.company + " " + d.role).toLowerCase().includes(word))
      .filter((d) => type === "all" || d.type === type)
      .filter((d) => !byId("savedOnly").checked || saved.includes(d.company))
      .sort((a, b) => a[sortBy].localeCompare(b[sortBy]));

    const rows = byId("driveRows");
    rows.textContent = "";
    for (const d of list) {
      const row = rows.insertRow();
      const dateText = new Date(d.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
      for (const text of [d.company, d.role, d.type, dateText, eligibilityText(d)]) {
        row.insertCell().textContent = text;
      }
      const button = document.createElement("button");
      const isSaved = saved.includes(d.company);
      button.type = "button";
      button.className = "save";
      button.textContent = isSaved ? "★ Saved" : "☆ Save";
      button.setAttribute("aria-pressed", isSaved);
      button.addEventListener("click", function () {
        saved = isSaved ? saved.filter((name) => name !== d.company) : [...saved, d.company];
        writeStore("savedDrives", saved);
        showDrives();
      });
      row.insertCell().appendChild(button);
    }
    byId("driveCount").textContent = list.length ? list.length + " drive(s) shown" : "No matching drives.";
  }

  for (const id of ["driveSearch", "driveType", "driveSort", "savedOnly"]) {
    byId(id).addEventListener("input", showDrives);
  }
  showDrives();
}

// ===== 6. Eligibility checker (tools page) =====
if (byId("eligibilityForm")) {
  byId("eligibilityForm").addEventListener("submit", function (event) {
    event.preventDefault();
    const result = byId("eligibilityResult");
    const marksText = byId("marks").value;
    const backlogText = byId("backlogs").value;
    const marks = Number(marksText);
    const backlogs = Number(backlogText);
    result.textContent = "";

    function addLine(text, className) {
      const item = document.createElement("li");
      item.textContent = text;
      item.className = className;
      result.appendChild(item);
    }

    if (marksText === "" || marks < 0 || marks > 100) {
      addLine("Enter a percentage from 0 to 100.", "no");
      return;
    }
    if (backlogText === "" || backlogs < 0 || !Number.isInteger(backlogs)) {
      addLine("Enter backlogs as a whole number, 0 or more.", "no");
      return;
    }
    for (const d of drives) {
      const eligible = marks >= d.minMarks && (!d.noBacklog || backlogs === 0);
      addLine((eligible ? "✔ Eligible: " : "✖ Not eligible: ") + d.company + " (needs " + eligibilityText(d) + ")", eligible ? "yes" : "no");
    }
  });

  // ===== 7. Resume checklist with progress bar =====
  const boxes = document.querySelectorAll("#checklist input");
  const ticked = readStore("checklist", []);
  function updateProgress() {
    const done = [...boxes].filter((box) => box.checked);
    const percent = Math.round((done.length / boxes.length) * 100);
    byId("progress").value = percent;
    byId("progressText").textContent = percent + "% complete";
    writeStore("checklist", done.map((box) => box.value));
  }
  for (const box of boxes) {
    box.checked = ticked.includes(box.value);
    box.addEventListener("change", updateProgress);
  }
  updateProgress();

  // ===== 8. Interview practice with 60-second timer =====
  const practice = [
    "Tell me about yourself.",
    "Describe one project you worked on.",
    "What are your strengths?",
    "Why do you want to join this company?",
    "How did you solve a problem in a team?"
  ];
  let last = -1;
  let clock;
  byId("practiceButton").addEventListener("click", function () {
    let pick;
    do { pick = Math.floor(Math.random() * practice.length); } while (pick === last);
    last = pick;
    byId("practiceQuestion").textContent = practice[pick];
    let seconds = 60;
    byId("practiceTime").textContent = seconds;
    clearInterval(clock);
    clock = setInterval(function () {
      seconds--;
      byId("practiceTime").textContent = seconds;
      if (seconds === 0) { clearInterval(clock); }
    }, 1000);
  });
}

// ===== 9. Message character counter (contact page) =====
if (byId("charCount")) {
  const message = byId("message");
  const showCount = () => { byId("charCount").textContent = message.value.length + " / 300 characters"; };
  message.addEventListener("input", showCount);
  byId("inquiryForm").addEventListener("reset", () => setTimeout(showCount));
}

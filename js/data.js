// Sample drive data (not real companies). Edit this list to update the website.
const drives = [
  { company: "Alpha Tech (sample)", role: "Software Trainee", type: "Job", date: "2027-01-12", minMarks: 60, noBacklog: false },
  { company: "Beta Systems (sample)", role: "Web Developer Intern", type: "Internship", date: "2027-01-19", minMarks: 65, noBacklog: false },
  { company: "Gamma Labs (sample)", role: "Support Engineer", type: "Job", date: "2027-02-02", minMarks: 0, noBacklog: true }
];

// Turn the rules of one drive into readable text
function eligibilityText(drive) {
  return drive.noBacklog ? "No active backlog" : drive.minMarks + "% and above";
}



var sample = [
  { id: 1, type: "lost", name: "Black Wallet", category: "Wallet", location: "Library", date: "2026-11-20",
    description: "Black leather wallet with college ID card inside.", contact: "Rohan - 98xxxxxx01", status: "open" },
  { id: 2, type: "found", name: "Blue Water Bottle", category: "Other", location: "Canteen", date: "2026-11-21",
    description: "Blue steel bottle found on a table near the counter.", contact: "Priya - 98xxxxxx02", status: "open" },
  { id: 3, type: "lost", name: "Casio Calculator", category: "Electronics", location: "Exam Hall B", date: "2026-11-23",
    description: "Scientific calculator with name written on the back.", contact: "Aman - 98xxxxxx03", status: "open" },
  { id: 4, type: "found", name: "Room Keys", category: "Keys", location: "Parking Area", date: "2026-11-24",
    description: "Set of 3 keys with a red keychain.", contact: "Neha - 98xxxxxx04", status: "open" }
];


function getItems() {
  var data = localStorage.getItem("lostFoundItems");
  if (data === null) { saveItems(sample); return sample; }
  return JSON.parse(data);                       // text -> array
}
function saveItems(items) {
  localStorage.setItem("lostFoundItems", JSON.stringify(items));   
}
// Stops user text from being treated as HTML (basic security)
function esc(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}


function updateStats() {
  if (!document.getElementById("lostCount")) { return; }
  var items = getItems(), lost = 0, found = 0, claimed = 0;
  for (var i = 0; i < items.length; i++) {
    if (items[i].status === "claimed") { claimed++; }
    else if (items[i].type === "lost") { lost++; }
    else { found++; }
  }
  document.getElementById("lostCount").textContent = lost;
  document.getElementById("foundCount").textContent = found;
  document.getElementById("claimedCount").textContent = claimed;
}


function createCard(item) {
  var html = '<div class="card ' + item.type + (item.status === "claimed" ? " claimed" : "") + '">' +
    '<span class="badge ' + item.type + '">' + item.type + '</span>' +
    (item.status === "claimed" ? ' <span class="badge found">claimed</span>' : "") +
    "<h3>" + esc(item.name) + "</h3>" +
    "<p>" + esc(item.description) + "</p>" +
    "<p><b>Place:</b> " + esc(item.location) + " | <b>Date:</b> " + item.date + "<br>" +
    "<b>Category:</b> " + esc(item.category) + "<br><b>Contact:</b> " + esc(item.contact) + "</p>";

  if (item.mine) {                               // buttons only for the user's own items
    if (item.status !== "claimed") { html += '<button onclick="markClaimed(' + item.id + ')">Mark as claimed</button>'; }
    html += '<button onclick="removeItem(' + item.id + ')">Remove</button>';
  }
  return html + "</div>";
}

function showItems() {
  var text = document.getElementById("searchBox").value.toLowerCase();
  var type = document.getElementById("typeFilter").value;
  var category = document.getElementById("categoryFilter").value;

  // newest first, then keep only the items that match search + filters
  var list = getItems().slice().reverse().filter(function (item) {
    var words = (item.name + " " + item.description + " " + item.location).toLowerCase();
    return words.indexOf(text) !== -1 &&
           (type === "all" || item.type === type) &&
           (category === "all" || item.category === category);
  });

  var html = "";
  for (var i = 0; i < list.length; i++) { html += createCard(list[i]); }
  if (html === "") { html = '<div class="empty-msg">No items found. Try different words.</div>'; }
  document.getElementById("itemsList").innerHTML = html;
}

function markClaimed(id) {
  var items = getItems();
  for (var i = 0; i < items.length; i++) {
    if (items[i].id === id) { items[i].status = "claimed"; }
  }
  saveItems(items);
  showItems();
}

function removeItem(id) {
  if (!confirm("Remove this item from the list?")) { return; }
  saveItems(getItems().filter(function (item) { return item.id !== id; }));
  showItems();
}


// [field id, minimum length, error message]
var rules = [
  ["itemName", 3, "Enter the item name (at least 3 letters)."],
  ["category", 1, "Choose a category."],
  ["location", 1, "Enter where it was lost or found."],
  ["date", 1, "Choose a date."],
  ["description", 10, "Describe the item (at least 10 characters)."],
  ["contact", 5, "Enter your name and phone number or email."]
];

function validateForm() {
  var ok = true;
  for (var i = 0; i < rules.length; i++) {
    var field = document.getElementById(rules[i][0]);
    var bad = field.value.trim().length < rules[i][1];
    document.getElementById(rules[i][0] + "Error").textContent = bad ? rules[i][2] : "";
    field.classList.toggle("invalid", bad);
    if (bad) { ok = false; }
  }
  return ok;
}

function submitReport(event) {
  event.preventDefault();                        
  if (!validateForm()) { return; }

  var items = getItems();
  items.push({
    id: Date.now(),                                  type: document.querySelector('input[name="type"]:checked').value,
    name: document.getElementById("itemName").value.trim(),
    category: document.getElementById("category").value,
    location: document.getElementById("location").value.trim(),
    date: document.getElementById("date").value,
    description: document.getElementById("description").value.trim(),
    contact: document.getElementById("contact").value.trim(),
    status: "open",
    mine: true                                   
  });
  saveItems(items);

  document.getElementById("reportForm").reset();
  document.getElementById("successMsg").style.display = "block";
  updateStats();
}


document.addEventListener("DOMContentLoaded", function () {
  updateStats();
  if (document.getElementById("itemsList")) {
    showItems();
    document.getElementById("searchBox").addEventListener("input", showItems);
    document.getElementById("typeFilter").addEventListener("change", showItems);
    document.getElementById("categoryFilter").addEventListener("change", showItems);
  }
  if (document.getElementById("reportForm")) {
    document.getElementById("reportForm").addEventListener("submit", submitReport);
    document.getElementById("date").max = new Date().toISOString().split("T")[0];   
  }
});

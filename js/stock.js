
let ledgerFilter = "all";
const inMed = document.getElementById("stockInMedicine");
const outMed = document.getElementById("stockOutMedicine");
const inQty = document.getElementById("stockInQty");
const outQty = document.getElementById("stockOutQty");

document.getElementById("stockInDate").value = PharmaStore.todayISO();
document.getElementById("stockOutDate").value = PharmaStore.todayISO();

function updatePreviews() {
  const db = PharmaStore.loadDB();
  const m1 = db.medicines.find(function (m) { return m.id === inMed.value; });
  const q1 = parseInt(inQty.value, 10) || 0;
  document.getElementById("stockInPreview").value = m1 ? m1.quantity + " + " + q1 + " = " + (m1.quantity + q1) + " units" : "";

  const m2 = db.medicines.find(function (m) { return m.id === outMed.value; });
  const q2 = parseInt(outQty.value, 10) || 0;
  if (m2) {
    const left = m2.quantity - q2;
    document.getElementById("stockOutPreview").value = left < 0 ? "Insufficient stock (" + m2.quantity + " left)" : m2.quantity + " - " + q2 + " = " + left + " units";
  }
}

function renderStockPage() {
  const db = PharmaStore.loadDB();
  inMed.innerHTML = db.medicines.map(function (m) { return '<option value="' + m.id + '">' + m.name + ' (Stock: ' + m.quantity + ')</option>'; }).join("");
  outMed.innerHTML = inMed.innerHTML;

  document.getElementById("stockInSupplier").innerHTML = db.entities
    .filter(function (e) { return e.type === "Source"; })
    .map(function (e) { return '<option value="' + e.id + '">' + e.name + '</option>'; }).join("");

  document.getElementById("stockOutDestination").innerHTML = db.entities
    .filter(function (e) { return e.type === "Destination"; })
    .map(function (e) { return '<option value="' + e.id + '">' + e.name + '</option>'; }).join("");

  updatePreviews();

  const rows = PharmaStore.getAllLedgerEntries(db).filter(function (r) { return ledgerFilter === "all" || r.type === ledgerFilter; });
  let html = "";
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const med = db.medicines.find(function (m) { return m.id === r.medicineId; });
    const ent = db.entities.find(function (e) { return e.id === r.entityId; });
    const badge = r.type === "IN" ? "badge-success" : "badge-warning";
    html += '<tr><td>' + r.id + '</td><td><span class="badge ' + badge + '">' + (r.type === "IN" ? "Stock In" : "Stock Out") + '</span></td>' +
            '<td>' + r.date + '</td><td><strong>' + (med ? med.name : r.medicineId) + '</strong></td><td>' + (ent ? ent.name : r.entityId) + '</td>' +
            '<td>' + (r.type === "IN" ? "+" : "-") + r.quantity + '</td><td>' + r.balanceAfter + ' units</td><td>' + r.loggedBy + '</td></tr>';
  }
  document.getElementById("ledgerTableBody").innerHTML = html || '<tr><td colspan="8" class="empty-state">No transactions recorded.</td></tr>';
}

inMed.onchange = updatePreviews;
inQty.oninput = updatePreviews;
outMed.onchange = updatePreviews;
outQty.oninput = updatePreviews;

document.getElementById("ledgerFilterPills").onclick = function (e) {
  if (!e.target.dataset.ledger) return;
  ledgerFilter = e.target.dataset.ledger;
  const pills = document.querySelectorAll("#ledgerFilterPills .pill");
  for (let i = 0; i < pills.length; i++) pills[i].classList.toggle("active", pills[i] === e.target);
  renderStockPage();
};

document.getElementById("stockInForm").onsubmit = function (e) {
  e.preventDefault();
  const db = PharmaStore.loadDB();
  const med = db.medicines.find(function (m) { return m.id === inMed.value; });
  const qty = parseInt(inQty.value, 10);
  if (!med || qty <= 0) return;

  med.quantity += qty;
  db.stockIn.push({
    id: "IN-" + (1001 + db.stockIn.length),
    medicineId: med.id,
    entityId: document.getElementById("stockInSupplier").value,
    quantity: qty,
    date: document.getElementById("stockInDate").value,
    balanceAfter: med.quantity,
    loggedBy: PharmaLayout.session.name
  });

  PharmaStore.saveDB(db);
  inQty.value = "";
  PharmaLayout.updateAlertBadges();
  renderStockPage();
  PharmaLayout.showToast("Added +" + qty + " units to " + med.name);
};

document.getElementById("stockOutForm").onsubmit = function (e) {
  e.preventDefault();
  const db = PharmaStore.loadDB();
  const med = db.medicines.find(function (m) { return m.id === outMed.value; });
  const qty = parseInt(outQty.value, 10);
  if (!med || qty <= 0) return;

  if (qty > med.quantity) {
    PharmaLayout.showToast("Insufficient stock! Only " + med.quantity + " units available.");
    return;
  }

  med.quantity -= qty;
  db.stockOut.push({
    id: "OUT-" + (2001 + db.stockOut.length),
    medicineId: med.id,
    entityId: document.getElementById("stockOutDestination").value,
    quantity: qty,
    date: document.getElementById("stockOutDate").value,
    balanceAfter: med.quantity,
    loggedBy: PharmaLayout.session.name
  });

  PharmaStore.saveDB(db);
  outQty.value = "";
  PharmaLayout.updateAlertBadges();
  renderStockPage();
  PharmaLayout.showToast("Issued -" + qty + " units of " + med.name);
};

PharmaLayout.initLayout(renderStockPage);
renderStockPage();

const restockId = new URLSearchParams(window.location.search).get("restock");
if (restockId) {
  inMed.value = restockId;
  inQty.value = 50;
  updatePreviews();
}

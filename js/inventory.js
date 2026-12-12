
let activeFilter = "all";
const searchBox = document.getElementById("inventorySearch");
const modal = document.getElementById("medicineModal");
const form = document.getElementById("medicineForm");

const urlQ = new URLSearchParams(window.location.search).get("q");
if (urlQ) searchBox.value = urlQ;

function renderInventory() {
  const db = PharmaStore.loadDB();
  const q = searchBox.value.trim().toLowerCase();
  let html = "";

  for (let i = 0; i < db.medicines.length; i++) {
    const m = db.medicines[i];
    const st = PharmaStore.getMedicineStatus(m);
    if (activeFilter === "in-stock" && (st.isLow || st.isOut || st.isExpired)) continue;
    if (activeFilter === "low" && !st.isLow) continue;
    if (activeFilter === "out" && !st.isOut) continue;
    if (activeFilter === "expiring" && !(st.isExpiringSoon || st.isExpired)) continue;
    if (q && (m.id + " " + m.name + " " + m.batchNumber + " " + m.category).toLowerCase().indexOf(q) === -1) continue;

    html += '<tr><td>' + m.id + '</td><td><strong>' + m.name + '</strong></td><td>' + m.batchNumber + '</td><td>' + m.category + '</td>' +
            '<td>' + PharmaStore.renderStockMeterHtml(m, st) + '</td><td>' + PharmaStore.formatINR(m.unitPrice) + '</td><td>' + m.expiryDate + '</td>' +
            '<td><span class="badge badge-' + st.tone + '">' + st.label + '</span></td>' +
            '<td><div class="row-actions"><button type="button" class="btn btn-secondary btn-xs" onclick="openMedModal(\'' + m.id + '\')">Edit</button>' +
            '<button type="button" class="btn btn-danger-ghost btn-xs" onclick="deleteMed(\'' + m.id + '\')">Delete</button></div></td></tr>';
  }

  document.getElementById("inventoryTableBody").innerHTML = html || '<tr><td colspan="9" class="empty-state">No medicines found.</td></tr>';
  PharmaStore.applyMeterWidths();
}

function openMedModal(id) {
  form.reset();
  document.getElementById("medEditId").value = "";
  document.getElementById("medicineModalTitle").textContent = id ? "Edit Medicine" : "Add New Medicine";
  if (id) {
    const m = PharmaStore.loadDB().medicines.find(function (x) { return x.id === id; });
    if (m) {
      document.getElementById("medEditId").value = m.id;
      document.getElementById("medName").value = m.name;
      document.getElementById("medBatch").value = m.batchNumber;
      document.getElementById("medCategory").value = m.category;
      document.getElementById("medExpiry").value = m.expiryDate;
      document.getElementById("medPrice").value = m.unitPrice;
      document.getElementById("medQty").value = m.quantity;
      document.getElementById("medMinStock").value = m.minStock;
    }
  }
  modal.classList.remove("hidden");
}

function deleteMed(id) {
  const db = PharmaStore.loadDB();
  db.medicines = db.medicines.filter(function (m) { return m.id !== id; });
  PharmaStore.saveDB(db);
  PharmaLayout.updateAlertBadges();
  renderInventory();
  PharmaLayout.showToast("Medicine deleted.");
}

document.getElementById("addMedicineBtn").onclick = function () { openMedModal(null); };
document.getElementById("closeMedicineModal").onclick = function () { modal.classList.add("hidden"); };
document.getElementById("cancelMedicineModal").onclick = function () { modal.classList.add("hidden"); };
searchBox.oninput = renderInventory;

document.getElementById("inventoryFilterPills").onclick = function (e) {
  if (!e.target.dataset.filter) return;
  activeFilter = e.target.dataset.filter;
  const pills = document.querySelectorAll("#inventoryFilterPills .pill");
  for (let i = 0; i < pills.length; i++) pills[i].classList.toggle("active", pills[i] === e.target);
  renderInventory();
};

form.onsubmit = function (e) {
  e.preventDefault();
  const db = PharmaStore.loadDB();
  const editId = document.getElementById("medEditId").value;
  const item = {
    name: document.getElementById("medName").value.trim(),
    batchNumber: document.getElementById("medBatch").value.trim(),
    category: document.getElementById("medCategory").value,
    expiryDate: document.getElementById("medExpiry").value,
    unitPrice: parseFloat(document.getElementById("medPrice").value),
    quantity: parseInt(document.getElementById("medQty").value, 10),
    minStock: parseInt(document.getElementById("medMinStock").value, 10)
  };

  if (editId) {
    const old = db.medicines.find(function (m) { return m.id === editId; });
    if (old) Object.assign(old, item);
  } else {
    item.id = "M" + String(db.medicines.length + 1).padStart(3, "0");
    db.medicines.push(item);
  }

  PharmaStore.saveDB(db);
  modal.classList.add("hidden");
  PharmaLayout.updateAlertBadges();
  renderInventory();
  PharmaLayout.showToast("Saved " + item.name + ".");
};

PharmaLayout.initLayout(renderInventory);
renderInventory();

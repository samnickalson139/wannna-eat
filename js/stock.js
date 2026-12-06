/* Stock In / Out Controller — stock.html */
(function () {
  "use strict";

  const Store = window.PharmaStore;
  const Layout = window.PharmaLayout;
  if (!Layout) return;

  let ledgerFilter = "all";
  const stockInMed = document.getElementById("stockInMedicine");
  const stockOutMed = document.getElementById("stockOutMedicine");
  const stockInQty = document.getElementById("stockInQty");
  const stockOutQty = document.getElementById("stockOutQty");

  document.getElementById("stockInDate").value = Store.todayISO();
  document.getElementById("stockOutDate").value = Store.todayISO();

  function renderDropdowns() {
    const db = Store.loadDB();
    const medOptions = db.medicines.map(function (m) {
      return '<option value="' + Store.escapeHtml(m.id) + '">' + Store.escapeHtml(m.name) + ' (Stock: ' + m.quantity + ')</option>';
    }).join("");

    const sources = db.entities.filter(function (e) { return e.type === "Source"; });
    const destinations = db.entities.filter(function (e) { return e.type === "Destination"; });

    stockInMed.innerHTML = medOptions;
    stockOutMed.innerHTML = medOptions;

    document.getElementById("stockInSupplier").innerHTML = sources.map(function (e) {
      return '<option value="' + Store.escapeHtml(e.id) + '">' + Store.escapeHtml(e.name) + '</option>';
    }).join("");

    document.getElementById("stockOutDestination").innerHTML = destinations.map(function (e) {
      return '<option value="' + Store.escapeHtml(e.id) + '">' + Store.escapeHtml(e.name) + '</option>';
    }).join("");

    updatePreviews();
  }

  function updatePreviews() {
    const db = Store.loadDB();
    const inM = db.medicines.find(function (m) { return m.id === stockInMed.value; });
    const inQ = parseInt(stockInQty.value, 10) || 0;
    document.getElementById("stockInPreview").value = inM
      ? inM.quantity + " + " + inQ + " = " + (inM.quantity + inQ) + " units"
      : "";

    const outM = db.medicines.find(function (m) { return m.id === stockOutMed.value; });
    const outQ = parseInt(stockOutQty.value, 10) || 0;
    if (outM) {
      const rem = outM.quantity - outQ;
      document.getElementById("stockOutPreview").value = rem < 0
        ? "Insufficient stock (" + outM.quantity + " available)"
        : outM.quantity + " - " + outQ + " = " + rem + " units";
    } else {
      document.getElementById("stockOutPreview").value = "";
    }
  }

  function renderLedger() {
    const db = Store.loadDB();
    const entries = Store.getAllLedgerEntries(db).filter(function (row) {
      return ledgerFilter === "all" || row.type === ledgerFilter;
    });
    const tbody = document.getElementById("ledgerTableBody");

    if (entries.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No stock transactions recorded.</td></tr>';
      return;
    }

    tbody.innerHTML = entries.map(function (row) {
      const med = db.medicines.find(function (m) { return m.id === row.medicineId; });
      const ent = db.entities.find(function (e) { return e.id === row.entityId; });
      const badgeClass = row.type === "IN" ? "badge-success" : "badge-warning";
      const label = row.type === "IN" ? "Stock In" : "Stock Out";
      return (
        '<tr>' +
          '<td>' + Store.escapeHtml(row.id) + '</td>' +
          '<td><span class="badge ' + badgeClass + '">' + label + '</span></td>' +
          '<td>' + Store.escapeHtml(row.date) + '</td>' +
          '<td><strong>' + Store.escapeHtml(med ? med.name : row.medicineId) + '</strong></td>' +
          '<td>' + Store.escapeHtml(ent ? ent.name : row.entityId) + '</td>' +
          '<td>' + (row.type === "IN" ? "+" : "-") + row.quantity + '</td>' +
          '<td>' + row.balanceAfter + ' units</td>' +
          '<td>' + Store.escapeHtml(row.loggedBy) + '</td>' +
        '</tr>'
      );
    }).join("");
  }

  function renderAll() {
    renderDropdowns();
    renderLedger();
  }

  [stockInMed, stockInQty, stockOutMed, stockOutQty].forEach(function (el) {
    el.addEventListener("input", updatePreviews);
    el.addEventListener("change", updatePreviews);
  });

  document.getElementById("ledgerFilterPills").addEventListener("click", function (e) {
    const pill = e.target.closest(".pill");
    if (!pill) return;
    ledgerFilter = pill.dataset.ledger;
    document.querySelectorAll("#ledgerFilterPills .pill").forEach(function (p) {
      p.classList.toggle("active", p === pill);
    });
    renderLedger();
  });

  document.getElementById("stockInForm").addEventListener("submit", function (e) {
    e.preventDefault();
    const db = Store.loadDB();
    const medId = stockInMed.value;
    const entityId = document.getElementById("stockInSupplier").value;
    const qty = parseInt(stockInQty.value, 10);
    const date = document.getElementById("stockInDate").value || Store.todayISO();

    const med = db.medicines.find(function (m) { return m.id === medId; });
    if (!med || !qty || qty <= 0) return;

    med.quantity += qty;
    db.stockIn.push({
      id: "IN-" + (1001 + db.stockIn.length),
      medicineId: medId,
      entityId: entityId,
      quantity: qty,
      date: date,
      balanceAfter: med.quantity,
      loggedBy: Layout.session.name
    });

    Store.saveDB(db);
    stockInQty.value = "";
    Layout.updateAlertBadges();
    renderAll();
    Layout.showToast("Added +" + qty + " units to " + med.name + ". New balance: " + med.quantity);
  });

  document.getElementById("stockOutForm").addEventListener("submit", function (e) {
    e.preventDefault();
    const db = Store.loadDB();
    const medId = stockOutMed.value;
    const entityId = document.getElementById("stockOutDestination").value;
    const qty = parseInt(stockOutQty.value, 10);
    const date = document.getElementById("stockOutDate").value || Store.todayISO();

    const med = db.medicines.find(function (m) { return m.id === medId; });
    if (!med || !qty || qty <= 0) return;

    if (qty > med.quantity) {
      Layout.showToast("Cannot issue " + qty + " units. Only " + med.quantity + " available.");
      return;
    }

    med.quantity -= qty;
    db.stockOut.push({
      id: "OUT-" + (2001 + db.stockOut.length),
      medicineId: medId,
      entityId: entityId,
      quantity: qty,
      date: date,
      balanceAfter: med.quantity,
      loggedBy: Layout.session.name
    });

    Store.saveDB(db);
    stockOutQty.value = "";
    Layout.updateAlertBadges();
    renderAll();
    Layout.showToast("Issued -" + qty + " units of " + med.name + ". Remaining: " + med.quantity);
  });

  Layout.initLayout(renderAll);
  renderAll();

  // Support ?restock=M002 deep-link from Dashboard / Alerts pages
  const params = new URLSearchParams(window.location.search);
  const restockId = params.get("restock");
  if (restockId) {
    stockInMed.value = restockId;
    stockInQty.value = 50;
    updatePreviews();
    stockInQty.focus();
  }
})();

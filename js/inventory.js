/* Medicine Inventory Controller — inventory.html */
(function () {
  "use strict";

  const Store = window.PharmaStore;
  const Layout = window.PharmaLayout;
  if (!Layout) return;

  let activeFilter = "all";
  const inventorySearch = document.getElementById("inventorySearch");
  const medicineModal = document.getElementById("medicineModal");
  const medicineForm = document.getElementById("medicineForm");

  // Support incoming ?q= search from topbar on other pages
  const params = new URLSearchParams(window.location.search);
  if (params.get("q")) {
    inventorySearch.value = params.get("q");
  }

  function renderInventory() {
    const db = Store.loadDB();
    const query = (inventorySearch.value || "").trim().toLowerCase();
    const tbody = document.getElementById("inventoryTableBody");

    const filtered = db.medicines.filter(function (med) {
      const st = Store.getMedicineStatus(med);
      if (activeFilter === "in-stock" && (st.isLow || st.isOut || st.isExpired)) return false;
      if (activeFilter === "low" && !st.isLow) return false;
      if (activeFilter === "out" && !st.isOut) return false;
      if (activeFilter === "expiring" && !(st.isExpiringSoon || st.isExpired)) return false;

      if (query) {
        const hay = (med.id + " " + med.name + " " + med.batchNumber + " " + med.category).toLowerCase();
        if (hay.indexOf(query) === -1) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No medicines match the selected filter.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (med) {
      const st = Store.getMedicineStatus(med);
      return (
        '<tr>' +
          '<td>' + Store.escapeHtml(med.id) + '</td>' +
          '<td><strong>' + Store.escapeHtml(med.name) + '</strong></td>' +
          '<td>' + Store.escapeHtml(med.batchNumber) + '</td>' +
          '<td>' + Store.escapeHtml(med.category) + '</td>' +
          '<td>' + Store.renderStockMeterHtml(med, st) + '</td>' +
          '<td>' + Store.formatINR(med.unitPrice) + '</td>' +
          '<td>' + Store.escapeHtml(med.expiryDate) + '</td>' +
          '<td><span class="badge badge-' + st.tone + '">' + Store.escapeHtml(st.label) + '</span></td>' +
          '<td>' +
            '<div class="row-actions">' +
              '<button type="button" class="btn btn-secondary btn-xs" data-action="edit" data-id="' + Store.escapeHtml(med.id) + '">Edit</button>' +
              '<button type="button" class="btn btn-danger-ghost btn-xs" data-action="delete" data-id="' + Store.escapeHtml(med.id) + '">Delete</button>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join("");

    Store.applyMeterWidths();
  }

  function openModal(medId) {
    medicineForm.reset();
    document.getElementById("medEditId").value = "";
    document.getElementById("medicineModalTitle").textContent = "Add New Medicine";

    if (medId) {
      const db = Store.loadDB();
      const med = db.medicines.find(function (m) { return m.id === medId; });
      if (!med) return;
      document.getElementById("medicineModalTitle").textContent = "Edit Medicine Record";
      document.getElementById("medEditId").value = med.id;
      document.getElementById("medName").value = med.name;
      document.getElementById("medBatch").value = med.batchNumber;
      document.getElementById("medCategory").value = med.category;
      document.getElementById("medExpiry").value = med.expiryDate;
      document.getElementById("medPrice").value = med.unitPrice;
      document.getElementById("medQty").value = med.quantity;
      document.getElementById("medMinStock").value = med.minStock;
    }

    medicineModal.classList.remove("hidden");
  }

  function closeModal() {
    medicineModal.classList.add("hidden");
  }

  document.getElementById("addMedicineBtn").addEventListener("click", function () { openModal(null); });
  document.getElementById("closeMedicineModal").addEventListener("click", closeModal);
  document.getElementById("cancelMedicineModal").addEventListener("click", closeModal);
  inventorySearch.addEventListener("input", renderInventory);

  document.getElementById("inventoryFilterPills").addEventListener("click", function (e) {
    const pill = e.target.closest(".pill");
    if (!pill) return;
    activeFilter = pill.dataset.filter;
    document.querySelectorAll("#inventoryFilterPills .pill").forEach(function (p) {
      p.classList.toggle("active", p === pill);
    });
    renderInventory();
  });

  medicineForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const db = Store.loadDB();
    const editId = document.getElementById("medEditId").value;
    const payload = {
      name: document.getElementById("medName").value.trim(),
      batchNumber: document.getElementById("medBatch").value.trim(),
      category: document.getElementById("medCategory").value,
      expiryDate: document.getElementById("medExpiry").value,
      unitPrice: parseFloat(document.getElementById("medPrice").value),
      quantity: parseInt(document.getElementById("medQty").value, 10),
      minStock: parseInt(document.getElementById("medMinStock").value, 10)
    };

    if (editId) {
      const existing = db.medicines.find(function (m) { return m.id === editId; });
      if (existing) {
        Object.assign(existing, payload);
        Layout.showToast("Updated " + payload.name + ".");
      }
    } else {
      const newId = "M" + String(db.medicines.length + 1).padStart(3, "0");
      db.medicines.push(Object.assign({ id: newId }, payload));
      Layout.showToast("Added " + payload.name + " to inventory.");
    }

    Store.saveDB(db);
    closeModal();
    Layout.updateAlertBadges();
    renderInventory();
  });

  document.getElementById("inventoryTableBody").addEventListener("click", function (e) {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const id = btn.dataset.id;

    if (btn.dataset.action === "edit") {
      openModal(id);
    } else if (btn.dataset.action === "delete") {
      const db = Store.loadDB();
      const med = db.medicines.find(function (m) { return m.id === id; });
      if (!med) return;
      db.medicines = db.medicines.filter(function (m) { return m.id !== id; });
      Store.saveDB(db);
      Layout.updateAlertBadges();
      renderInventory();
      Layout.showToast("Deleted " + med.name + ".");
    }
  });

  Layout.initLayout(renderInventory);
  renderInventory();
})();

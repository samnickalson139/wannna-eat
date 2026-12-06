/* Suppliers & Destinations Controller — suppliers.html */
(function () {
  "use strict";

  const Store = window.PharmaStore;
  const Layout = window.PharmaLayout;
  if (!Layout) return;

  const entityModal = document.getElementById("entityModal");
  const entityForm = document.getElementById("entityForm");

  function renderEntities() {
    const db = Store.loadDB();
    const tbody = document.getElementById("entitiesTableBody");
    const allTxns = Store.getAllLedgerEntries(db);

    tbody.innerHTML = db.entities.map(function (ent) {
      const count = allTxns.filter(function (t) { return t.entityId === ent.id; }).length;
      const badgeClass = ent.type === "Source" ? "badge-teal" : "badge-warning";
      return (
        '<tr>' +
          '<td>' + Store.escapeHtml(ent.id) + '</td>' +
          '<td><strong>' + Store.escapeHtml(ent.name) + '</strong></td>' +
          '<td><span class="badge ' + badgeClass + '">' + Store.escapeHtml(ent.type) + '</span></td>' +
          '<td>' + Store.escapeHtml(ent.contact) + '</td>' +
          '<td>' + count + ' transaction(s)</td>' +
          '<td><button type="button" class="btn btn-danger-ghost btn-xs" data-action="delete" data-id="' + Store.escapeHtml(ent.id) + '">Remove</button></td>' +
        '</tr>'
      );
    }).join("");
  }

  function openModal() {
    entityForm.reset();
    entityModal.classList.remove("hidden");
  }

  function closeModal() {
    entityModal.classList.add("hidden");
  }

  document.getElementById("addEntityBtn").addEventListener("click", openModal);
  document.getElementById("closeEntityModal").addEventListener("click", closeModal);
  document.getElementById("cancelEntityModal").addEventListener("click", closeModal);

  entityForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const db = Store.loadDB();
    const newEntity = {
      id: "E" + String(db.entities.length + 1).padStart(3, "0"),
      name: document.getElementById("entityName").value.trim(),
      type: document.getElementById("entityType").value,
      contact: document.getElementById("entityContact").value.trim()
    };
    db.entities.push(newEntity);
    Store.saveDB(db);
    closeModal();
    renderEntities();
    Layout.showToast("Added " + newEntity.name + " (" + newEntity.type + ").");
  });

  document.getElementById("entitiesTableBody").addEventListener("click", function (e) {
    const btn = e.target.closest("[data-action='delete']");
    if (!btn) return;
    const db = Store.loadDB();
    const ent = db.entities.find(function (item) { return item.id === btn.dataset.id; });
    if (!ent) return;
    db.entities = db.entities.filter(function (item) { return item.id !== btn.dataset.id; });
    Store.saveDB(db);
    renderEntities();
    Layout.showToast("Removed " + ent.name + ".");
  });

  Layout.initLayout(renderEntities);
  renderEntities();
})();

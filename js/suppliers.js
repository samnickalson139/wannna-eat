
const entityModal = document.getElementById("entityModal");
const entityForm = document.getElementById("entityForm");

function renderEntities() {
  const db = PharmaStore.loadDB();
  const txns = PharmaStore.getAllLedgerEntries(db);
  let html = "";

  for (let i = 0; i < db.entities.length; i++) {
    const e = db.entities[i];
    const count = txns.filter(function (t) { return t.entityId === e.id; }).length;
    const badge = e.type === "Source" ? "badge-teal" : "badge-warning";
    html += '<tr><td>' + e.id + '</td><td><strong>' + e.name + '</strong></td>' +
            '<td><span class="badge ' + badge + '">' + e.type + '</span></td><td>' + e.contact + '</td>' +
            '<td>' + count + ' transaction(s)</td>' +
            '<td><button type="button" class="btn btn-danger-ghost btn-xs" onclick="removeEntity(\'' + e.id + '\')">Remove</button></td></tr>';
  }
  document.getElementById("entitiesTableBody").innerHTML = html;
}

function removeEntity(id) {
  const db = PharmaStore.loadDB();
  db.entities = db.entities.filter(function (e) { return e.id !== id; });
  PharmaStore.saveDB(db);
  renderEntities();
  PharmaLayout.showToast("Entry removed.");
}

document.getElementById("addEntityBtn").onclick = function () { entityForm.reset(); entityModal.classList.remove("hidden"); };
document.getElementById("closeEntityModal").onclick = function () { entityModal.classList.add("hidden"); };
document.getElementById("cancelEntityModal").onclick = function () { entityModal.classList.add("hidden"); };

entityForm.onsubmit = function (e) {
  e.preventDefault();
  const db = PharmaStore.loadDB();
  db.entities.push({
    id: "E" + String(db.entities.length + 1).padStart(3, "0"),
    name: document.getElementById("entityName").value.trim(),
    type: document.getElementById("entityType").value,
    contact: document.getElementById("entityContact").value.trim()
  });
  PharmaStore.saveDB(db);
  entityModal.classList.add("hidden");
  renderEntities();
  PharmaLayout.showToast("Supplier / Destination added.");
};

PharmaLayout.initLayout(renderEntities);
renderEntities();

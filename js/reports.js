
function renderReports() {
  const locked = document.getElementById("adminLockedNotice");
  const content = document.getElementById("adminReportsContent");

  if (PharmaLayout.session.role !== "Admin") {
    locked.classList.remove("hidden");
    content.classList.add("hidden");
    return;
  }

  locked.classList.add("hidden");
  content.classList.remove("hidden");

  const db = PharmaStore.loadDB();
  let valuation = 0, reorderCost = 0, expiryRisk = 0, html = "";

  for (let i = 0; i < db.medicines.length; i++) {
    const m = db.medicines[i];
    const st = PharmaStore.getMedicineStatus(m);
    valuation += m.quantity * m.unitPrice;
    if (st.isExpired || st.isExpiringSoon) expiryRisk += m.quantity * m.unitPrice;

    const target = m.minStock * 3;
    const needed = Math.max(0, target - m.quantity);
    const cost = needed * m.unitPrice;
    if (st.isLow || st.isOut) reorderCost += cost;

    const priority = st.isOut ? "Critical" : (st.isLow ? "High" : "Normal");
    const tone = st.isOut ? "danger" : (st.isLow ? "warning" : "success");

    html += '<tr><td><strong>' + m.name + '</strong></td><td>' + m.batchNumber + '</td><td>' + m.quantity + '</td>' +
            '<td>' + target + '</td><td>' + needed + '</td><td>' + PharmaStore.formatINR(m.unitPrice) + '</td>' +
            '<td>' + PharmaStore.formatINR(cost) + '</td><td><span class="badge badge-' + tone + '">' + priority + '</span></td></tr>';
  }

  document.getElementById("repValuation").textContent = PharmaStore.formatINR(valuation);
  document.getElementById("repReorderCost").textContent = PharmaStore.formatINR(reorderCost);
  document.getElementById("repExpiryRisk").textContent = PharmaStore.formatINR(expiryRisk);
  document.getElementById("repTotalTxns").textContent = db.stockIn.length + db.stockOut.length;
  document.getElementById("reorderTableBody").innerHTML = html;
}

document.getElementById("exportCsvBtn").onclick = function () {
  const db = PharmaStore.loadDB();
  const lines = ["ID,Name,Batch,Category,Quantity,MinStock,UnitPrice,Expiry,Status"];
  for (let i = 0; i < db.medicines.length; i++) {
    const m = db.medicines[i];
    const st = PharmaStore.getMedicineStatus(m);
    lines.push([m.id, m.name, m.batchNumber, m.category, m.quantity, m.minStock, m.unitPrice, m.expiryDate, st.label].join(","));
  }
  const blob = new Blob([lines.join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "pharmastock_inventory_report.csv";
  a.click();
  PharmaLayout.showToast("Inventory report exported as CSV.");
};

PharmaLayout.initLayout(renderReports);
renderReports();

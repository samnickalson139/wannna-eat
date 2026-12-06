/* Admin Reports Controller — reports.html */
(function () {
  "use strict";

  const Store = window.PharmaStore;
  const Layout = window.PharmaLayout;
  if (!Layout) return;

  function renderReports() {
    const locked = document.getElementById("adminLockedNotice");
    const content = document.getElementById("adminReportsContent");

    if (Layout.session.role !== "Admin") {
      locked.classList.remove("hidden");
      content.classList.add("hidden");
      return;
    }

    locked.classList.add("hidden");
    content.classList.remove("hidden");

    const db = Store.loadDB();
    let valuation = 0;
    let reorderCost = 0;
    let expiryRisk = 0;
    const rows = [];

    db.medicines.forEach(function (med) {
      const st = Store.getMedicineStatus(med);
      valuation += med.quantity * med.unitPrice;
      if (st.isExpired || st.isExpiringSoon) {
        expiryRisk += med.quantity * med.unitPrice;
      }

      const targetQty = med.minStock * 3;
      const needed = Math.max(0, targetQty - med.quantity);
      const estCost = needed * med.unitPrice;
      if (st.isLow || st.isOut) {
        reorderCost += estCost;
      }

      let priority = "Normal";
      let tone = "success";
      if (st.isOut) {
        priority = "Critical";
        tone = "danger";
      } else if (st.isLow) {
        priority = "High";
        tone = "warning";
      }

      rows.push({
        med: med,
        targetQty: targetQty,
        needed: needed,
        estCost: estCost,
        priority: priority,
        tone: tone
      });
    });

    document.getElementById("repValuation").textContent = Store.formatINR(valuation);
    document.getElementById("repReorderCost").textContent = Store.formatINR(reorderCost);
    document.getElementById("repExpiryRisk").textContent = Store.formatINR(expiryRisk);
    document.getElementById("repTotalTxns").textContent = db.stockIn.length + db.stockOut.length;

    document.getElementById("reorderTableBody").innerHTML = rows.map(function (r) {
      return (
        '<tr>' +
          '<td><strong>' + Store.escapeHtml(r.med.name) + '</strong></td>' +
          '<td>' + Store.escapeHtml(r.med.batchNumber) + '</td>' +
          '<td>' + r.med.quantity + '</td>' +
          '<td>' + r.targetQty + '</td>' +
          '<td>' + r.needed + '</td>' +
          '<td>' + Store.formatINR(r.med.unitPrice) + '</td>' +
          '<td>' + Store.formatINR(r.estCost) + '</td>' +
          '<td><span class="badge badge-' + r.tone + '">' + r.priority + '</span></td>' +
        '</tr>'
      );
    }).join("");
  }

  document.getElementById("exportCsvBtn").addEventListener("click", function () {
    const db = Store.loadDB();
    const headers = ["ID", "Name", "Batch Number", "Category", "Quantity", "Min Stock", "Unit Price (INR)", "Expiry Date", "Status"];
    const lines = [headers.join(",")];

    db.medicines.forEach(function (m) {
      const st = Store.getMedicineStatus(m);
      const row = [
        m.id,
        '"' + m.name.replace(/"/g, '""') + '"',
        m.batchNumber,
        '"' + m.category + '"',
        m.quantity,
        m.minStock,
        m.unitPrice.toFixed(2),
        m.expiryDate,
        st.label
      ];
      lines.push(row.join(","));
    });

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "pharmastock_inventory_report.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    Layout.showToast("Inventory report exported as CSV.");
  });

  Layout.initLayout(renderReports);
  renderReports();
})();

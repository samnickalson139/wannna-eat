/* Dashboard Overview Controller — dashboard.html */
(function () {
  "use strict";

  const Store = window.PharmaStore;
  const Layout = window.PharmaLayout;
  if (!Layout) return;

  function renderDashboard() {
    const db = Store.loadDB();
    let totalUnits = 0;
    let lowOrOutCount = 0;
    let expiringOrExpiredCount = 0;
    let totalValue = 0;
    const watchlist = [];

    db.medicines.forEach(function (med) {
      const st = Store.getMedicineStatus(med);
      totalUnits += med.quantity;
      totalValue += med.quantity * med.unitPrice;
      if (st.isLow || st.isOut) lowOrOutCount += 1;
      if (st.isExpiringSoon || st.isExpired) expiringOrExpiredCount += 1;
      if (st.isLow || st.isOut || st.isExpiringSoon || st.isExpired) {
        watchlist.push({ med: med, st: st });
      }
    });

    document.getElementById("kpiTotalMeds").textContent = db.medicines.length;
    document.getElementById("kpiTotalUnits").textContent = totalUnits.toLocaleString("en-IN") + " total units in stock";
    document.getElementById("kpiLowStock").textContent = lowOrOutCount;
    document.getElementById("kpiExpiring").textContent = expiringOrExpiredCount;
    document.getElementById("kpiTotalValue").textContent = Store.formatINR(totalValue);

    const banner = document.getElementById("criticalBanner");
    if (watchlist.length > 0) {
      banner.classList.remove("hidden");
      document.getElementById("criticalBannerMsg").textContent =
        lowOrOutCount + " medicine(s) below stock threshold and " +
        expiringOrExpiredCount + " batch(es) expired or expiring within 90 days.";
    } else {
      banner.classList.add("hidden");
    }

    const recentList = document.getElementById("recentActivityList");
    const recent = Store.getAllLedgerEntries(db).slice(0, 5);
    if (recent.length === 0) {
      recentList.innerHTML = '<li class="empty-state">No stock movements logged yet.</li>';
    } else {
      recentList.innerHTML = recent.map(function (entry) {
        const med = db.medicines.find(function (m) { return m.id === entry.medicineId; });
        const ent = db.entities.find(function (e) { return e.id === entry.entityId; });
        const badgeClass = entry.type === "IN" ? "badge-success" : "badge-warning";
        const sign = entry.type === "IN" ? "+" : "-";
        return (
          '<li class="activity-item">' +
            '<div>' +
              '<div class="activity-title">' + Store.escapeHtml(med ? med.name : entry.medicineId) + '</div>' +
              '<div class="activity-meta">' + Store.escapeHtml(ent ? ent.name : entry.entityId) + ' &bull; ' + Store.escapeHtml(entry.date) + '</div>' +
            '</div>' +
            '<span class="badge ' + badgeClass + '">' + sign + entry.quantity + ' units</span>' +
          '</li>'
        );
      }).join("");
    }

    const watchBody = document.getElementById("watchlistTableBody");
    if (watchlist.length === 0) {
      watchBody.innerHTML = '<tr><td colspan="7" class="empty-state">All medicines are healthy and within safe stock &amp; expiry windows.</td></tr>';
    } else {
      watchBody.innerHTML = watchlist.map(function (item) {
        const med = item.med;
        const st = item.st;
        return (
          '<tr>' +
            '<td><strong>' + Store.escapeHtml(med.name) + '</strong></td>' +
            '<td>' + Store.escapeHtml(med.batchNumber) + '</td>' +
            '<td>' + Store.escapeHtml(med.category) + '</td>' +
            '<td>' + Store.renderStockMeterHtml(med, st) + '</td>' +
            '<td>' + Store.escapeHtml(med.expiryDate) + '</td>' +
            '<td><span class="badge badge-' + st.tone + '">' + Store.escapeHtml(st.label) + '</span></td>' +
            '<td><a href="stock.html?restock=' + encodeURIComponent(med.id) + '" class="btn btn-primary btn-xs">Restock</a></td>' +
          '</tr>'
        );
      }).join("");
    }

    Store.applyMeterWidths();
    drawCategoryChart(db);
  }

  function drawCategoryChart(db) {
    const canvas = document.getElementById("categoryChart");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const totals = {};
    db.medicines.forEach(function (m) {
      totals[m.category] = (totals[m.category] || 0) + m.quantity;
    });

    const labels = Object.keys(totals);
    const values = labels.map(function (k) { return totals[k]; });
    const maxVal = Math.max.apply(null, values.concat([50]));

    const padLeft = 48;
    const padRight = 20;
    const padTop = 24;
    const padBottom = 46;
    const chartW = w - padLeft - padRight;
    const chartH = h - padTop - padBottom;

    ctx.strokeStyle = "#e2e8f0";
    ctx.fillStyle = "#64748b";
    ctx.font = "11px Segoe UI, sans-serif";
    ctx.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const y = padTop + (chartH / 4) * i;
      const val = Math.round(maxVal - (maxVal / 4) * i);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - padRight, y);
      ctx.stroke();
      ctx.fillText(String(val), padLeft - 8, y + 4);
    }

    if (labels.length === 0) return;

    const slotW = chartW / labels.length;
    const barW = Math.min(54, slotW * 0.56);
    const palette = ["#0b4d37", "#0d8a72", "#e07b15", "#15803d", "#0284c7", "#6366f1"];

    labels.forEach(function (label, idx) {
      const val = values[idx];
      const barH = (val / maxVal) * chartH;
      const x = padLeft + idx * slotW + (slotW - barW) / 2;
      const y = padTop + chartH - barH;

      ctx.fillStyle = palette[idx % palette.length];
      ctx.fillRect(x, y, barW, barH);

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(val), x + barW / 2, y - 6);

      ctx.fillStyle = "#334155";
      ctx.font = "11px Segoe UI, sans-serif";
      const shortLabel = label.length > 13 ? label.slice(0, 12) + "\u2026" : label;
      ctx.fillText(shortLabel, x + barW / 2, h - 18);
    });
  }

  Layout.initLayout(renderDashboard);
  renderDashboard();
})();

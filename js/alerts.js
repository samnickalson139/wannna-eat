/* Smart Alerts Controller — alerts.html */
(function () {
  "use strict";

  const Store = window.PharmaStore;
  const Layout = window.PharmaLayout;
  if (!Layout) return;

  function renderAlerts() {
    const db = Store.loadDB();
    const lowList = document.getElementById("lowStockAlertsList");
    const expList = document.getElementById("expiryAlertsList");

    let lowCount = 0;
    let outCount = 0;
    const lowItems = [];
    const expItems = [];

    db.medicines.forEach(function (med) {
      const st = Store.getMedicineStatus(med);
      if (st.isOut) {
        outCount += 1;
        lowItems.push({ med: med, st: st });
      } else if (st.isLow) {
        lowCount += 1;
        lowItems.push({ med: med, st: st });
      }
      if (st.isExpired || st.isExpiringSoon) {
        expItems.push({ med: med, st: st });
      }
    });

    document.getElementById("alertKpiLow").textContent = lowCount;
    document.getElementById("alertKpiOut").textContent = outCount;
    document.getElementById("alertKpiExpiry").textContent = expItems.length;
    document.getElementById("lowAlertCountBadge").textContent = lowItems.length + " items";
    document.getElementById("expiryAlertCountBadge").textContent = expItems.length + " items";

    if (lowItems.length === 0) {
      lowList.innerHTML = '<p class="empty-state">No low-stock or stock-out warnings.</p>';
    } else {
      lowList.innerHTML = lowItems.map(function (item) {
        return (
          '<div class="alert-row">' +
            '<div>' +
              '<strong>' + Store.escapeHtml(item.med.name) + ' (' + Store.escapeHtml(item.med.batchNumber) + ')</strong>' +
              '<span>Current: ' + item.med.quantity + ' units &bull; Min Threshold: ' + item.med.minStock + '</span>' +
            '</div>' +
            '<a href="stock.html?restock=' + encodeURIComponent(item.med.id) + '" class="btn btn-primary btn-xs">Restock Now</a>' +
          '</div>'
        );
      }).join("");
    }

    if (expItems.length === 0) {
      expList.innerHTML = '<p class="empty-state">No expired or near-expiry batches.</p>';
    } else {
      expList.innerHTML = expItems.map(function (item) {
        const msg = item.st.isExpired
          ? "Expired " + Math.abs(item.st.daysLeft) + " day(s) ago"
          : "Expires in " + item.st.daysLeft + " day(s)";
        return (
          '<div class="alert-row">' +
            '<div>' +
              '<strong>' + Store.escapeHtml(item.med.name) + ' (' + Store.escapeHtml(item.med.batchNumber) + ')</strong>' +
              '<span>Expiry: ' + Store.escapeHtml(item.med.expiryDate) + ' &bull; ' + msg + '</span>' +
            '</div>' +
            '<span class="badge badge-' + item.st.tone + '">' + Store.escapeHtml(item.st.label) + '</span>' +
          '</div>'
        );
      }).join("");
    }
  }

  Layout.initLayout(renderAlerts);
  renderAlerts();
})();

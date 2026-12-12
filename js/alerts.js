
function renderAlerts() {
  const db = PharmaStore.loadDB();
  let lowCount = 0, outCount = 0, lowHtml = "", expHtml = "", expCount = 0;

  for (let i = 0; i < db.medicines.length; i++) {
    const m = db.medicines[i];
    const st = PharmaStore.getMedicineStatus(m);

    if (st.isOut || st.isLow) {
      if (st.isOut) outCount++; else lowCount++;
      lowHtml += '<div class="alert-row"><div><strong>' + m.name + ' (' + m.batchNumber + ')</strong>' +
                 '<span>Current: ' + m.quantity + ' units &bull; Min: ' + m.minStock + '</span></div>' +
                 '<a href="stock.html?restock=' + m.id + '" class="btn btn-primary btn-xs">Restock Now</a></div>';
    }

    if (st.isExpired || st.isExpiringSoon) {
      expCount++;
      const msg = st.isExpired ? "Expired " + Math.abs(st.daysLeft) + " day(s) ago" : "Expires in " + st.daysLeft + " day(s)";
      expHtml += '<div class="alert-row"><div><strong>' + m.name + ' (' + m.batchNumber + ')</strong>' +
                 '<span>Expiry: ' + m.expiryDate + ' &bull; ' + msg + '</span></div>' +
                 '<span class="badge badge-' + st.tone + '">' + st.label + '</span></div>';
    }
  }

  document.getElementById("alertKpiLow").textContent = lowCount;
  document.getElementById("alertKpiOut").textContent = outCount;
  document.getElementById("alertKpiExpiry").textContent = expCount;
  document.getElementById("lowAlertCountBadge").textContent = (lowCount + outCount) + " items";
  document.getElementById("expiryAlertCountBadge").textContent = expCount + " items";
  document.getElementById("lowStockAlertsList").innerHTML = lowHtml || '<p class="empty-state">No low-stock warnings.</p>';
  document.getElementById("expiryAlertsList").innerHTML = expHtml || '<p class="empty-state">No expiry warnings.</p>';
}

PharmaLayout.initLayout(renderAlerts);
renderAlerts();

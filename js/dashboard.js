/* Dashboard Controller — dashboard.html */
function renderDashboard() {
  const db = PharmaStore.loadDB();
  let units = 0, lowCount = 0, expCount = 0, value = 0;
  const watch = [];

  for (let i = 0; i < db.medicines.length; i++) {
    const m = db.medicines[i];
    const st = PharmaStore.getMedicineStatus(m);
    units += m.quantity;
    value += m.quantity * m.unitPrice;
    if (st.isLow || st.isOut) lowCount++;
    if (st.isExpiringSoon || st.isExpired) expCount++;
    if (st.isLow || st.isOut || st.isExpiringSoon || st.isExpired) watch.push({ m: m, st: st });
  }

  document.getElementById("kpiTotalMeds").textContent = db.medicines.length;
  document.getElementById("kpiTotalUnits").textContent = units + " total units in stock";
  document.getElementById("kpiLowStock").textContent = lowCount;
  document.getElementById("kpiExpiring").textContent = expCount;
  document.getElementById("kpiTotalValue").textContent = PharmaStore.formatINR(value);

  const banner = document.getElementById("criticalBanner");
  if (watch.length > 0) {
    banner.classList.remove("hidden");
    document.getElementById("criticalBannerMsg").textContent = lowCount + " low-stock item(s) and " + expCount + " expiring/expired batch(es).";
  } else {
    banner.classList.add("hidden");
  }

  const recent = PharmaStore.getAllLedgerEntries(db).slice(0, 5);
  let actHtml = "";
  for (let i = 0; i < recent.length; i++) {
    const r = recent[i];
    const med = db.medicines.find(function (x) { return x.id === r.medicineId; });
    const ent = db.entities.find(function (x) { return x.id === r.entityId; });
    const badge = r.type === "IN" ? "badge-success" : "badge-warning";
    const sign = r.type === "IN" ? "+" : "-";
    actHtml += '<li class="activity-item"><div><div class="activity-title">' + (med ? med.name : r.medicineId) + '</div>' +
               '<div class="activity-meta">' + (ent ? ent.name : r.entityId) + ' &bull; ' + r.date + '</div></div>' +
               '<span class="badge ' + badge + '">' + sign + r.quantity + ' units</span></li>';
  }
  document.getElementById("recentActivityList").innerHTML = actHtml || '<li class="empty-state">No movements yet.</li>';

  let watchHtml = "";
  for (let i = 0; i < watch.length; i++) {
    const m = watch[i].m, st = watch[i].st;
    watchHtml += '<tr><td><strong>' + m.name + '</strong></td><td>' + m.batchNumber + '</td><td>' + m.category + '</td>' +
                 '<td>' + PharmaStore.renderStockMeterHtml(m, st) + '</td><td>' + m.expiryDate + '</td>' +
                 '<td><span class="badge badge-' + st.tone + '">' + st.label + '</span></td>' +
                 '<td><a href="stock.html?restock=' + m.id + '" class="btn btn-primary btn-xs">Restock</a></td></tr>';
  }
  document.getElementById("watchlistTableBody").innerHTML = watchHtml || '<tr><td colspan="7" class="empty-state">All medicines are healthy.</td></tr>';

  PharmaStore.applyMeterWidths();
  drawChart(db);
}

function drawChart(db) {
  const canvas = document.getElementById("categoryChart");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const totals = {};
  for (let i = 0; i < db.medicines.length; i++) {
    const m = db.medicines[i];
    totals[m.category] = (totals[m.category] || 0) + m.quantity;
  }

  const names = Object.keys(totals);
  let maxVal = 50;
  for (let i = 0; i < names.length; i++) {
    if (totals[names[i]] > maxVal) maxVal = totals[names[i]];
  }

  ctx.strokeStyle = "#e2e8f0";
  ctx.fillStyle = "#64748b";
  ctx.font = "11px Segoe UI";
  ctx.textAlign = "right";
  for (let i = 0; i <= 4; i++) {
    const y = 24 + (170 / 4) * i;
    ctx.beginPath();
    ctx.moveTo(48, y);
    ctx.lineTo(540, y);
    ctx.stroke();
    ctx.fillText(Math.round(maxVal - (maxVal / 4) * i), 40, y + 4);
  }

  const colors = ["#0b4d37", "#0d8a72", "#e07b15", "#15803d", "#0284c7", "#6366f1"];
  const step = 490 / (names.length || 1);

  for (let i = 0; i < names.length; i++) {
    const val = totals[names[i]];
    const barH = (val / maxVal) * 170;
    const x = 55 + i * step;
    const y = 194 - barH;

    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(x, y, 42, barH);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 12px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText(val, x + 21, y - 6);

    ctx.font = "11px Segoe UI";
    ctx.fillText(names[i].slice(0, 12), x + 21, 218);
  }
}

PharmaLayout.initLayout(renderDashboard);
renderDashboard();

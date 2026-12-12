
const DB_KEY = "pharmastock_codex_db_v2";
const SESSION_KEY = "pharmastock_codex_session_v2";

const DEFAULT_DB = {
  users: [
    { id: "U001", username: "admin", password: "admin123", name: "Rithish M K", role: "Admin" },
    { id: "U002", username: "staff", password: "staff123", name: "Riya Sri", role: "Staff" },
    { id: "U003", username: "renu", password: "staff123", name: "Renu R G", role: "Staff" },
    { id: "U004", username: "sam", password: "staff123", name: "Sam Nickal Son W", role: "Staff" }
  ],
  medicines: [
    { id: "M001", name: "Paracetamol 500mg", batchNumber: "B2026-101", category: "Analgesic", expiryDate: "2026-12-20", unitPrice: 12.0, quantity: 250, minStock: 50 },
    { id: "M002", name: "Amoxicillin 250mg", batchNumber: "B2026-204", category: "Antibiotic", expiryDate: "2027-04-15", unitPrice: 45.0, quantity: 14, minStock: 40 },
    { id: "M003", name: "Metformin 500mg", batchNumber: "B2026-309", category: "Antidiabetic", expiryDate: "2027-09-30", unitPrice: 18.5, quantity: 0, minStock: 60 },
    { id: "M004", name: "Ibuprofen 400mg", batchNumber: "B2026-412", category: "Analgesic", expiryDate: "2028-08-10", unitPrice: 22.0, quantity: 400, minStock: 60 },
    { id: "M005", name: "Atorvastatin 20mg", batchNumber: "B2026-518", category: "Cardiovascular", expiryDate: "2027-10-12", unitPrice: 68.0, quantity: 8, minStock: 35 },
    { id: "M006", name: "Lisinopril 10mg", batchNumber: "B2026-622", category: "Cardiovascular", expiryDate: "2027-11-25", unitPrice: 54.0, quantity: 210, minStock: 40 },
    { id: "M007", name: "Omeprazole 20mg", batchNumber: "B2026-705", category: "Gastrointestinal", expiryDate: "2027-01-18", unitPrice: 31.0, quantity: 95, minStock: 40 },
    { id: "M008", name: "Vitamin D3 60K", batchNumber: "B2025-880", category: "Vitamin & Supplement", expiryDate: "2026-11-15", unitPrice: 85.0, quantity: 22, minStock: 25 }
  ],
  entities: [
    { id: "E001", name: "Apollo Wholesale Pharma", type: "Source", contact: "+91 98401 22110 | supply@apollowholesale.in" },
    { id: "E002", name: "SunMed Distributors Chennai", type: "Source", contact: "+91 98402 44890 | orders@sunmed.in" },
    { id: "E003", name: "Cipla Regional Depot", type: "Source", contact: "+91 94440 77312 | depot@ciplaregional.in" },
    { id: "E004", name: "Outpatient Pharmacy Counter 1", type: "Destination", contact: "Ext. 104 | Main Ground Floor" },
    { id: "E005", name: "Emergency & ICU Ward", type: "Destination", contact: "Ext. 201 | Block B First Floor" },
    { id: "E006", name: "General Medicine Ward", type: "Destination", contact: "Ext. 305 | Block A Second Floor" }
  ],
  stockIn: [
    { id: "IN-1001", medicineId: "M001", entityId: "E001", quantity: 150, date: "2026-11-26", balanceAfter: 250, loggedBy: "Riya Sri" },
    { id: "IN-1002", medicineId: "M004", entityId: "E002", quantity: 200, date: "2026-11-28", balanceAfter: 400, loggedBy: "Renu R G" },
    { id: "IN-1003", medicineId: "M006", entityId: "E003", quantity: 110, date: "2026-11-30", balanceAfter: 210, loggedBy: "Riya Sri" }
  ],
  stockOut: [
    { id: "OUT-2001", medicineId: "M002", entityId: "E004", quantity: 36, date: "2026-11-29", balanceAfter: 14, loggedBy: "Riya Sri" },
    { id: "OUT-2002", medicineId: "M003", entityId: "E005", quantity: 40, date: "2026-12-01", balanceAfter: 0, loggedBy: "Riya Sri" },
    { id: "OUT-2003", medicineId: "M005", entityId: "E006", quantity: 22, date: "2026-12-01", balanceAfter: 8, loggedBy: "Rithish M K" }
  ]
};

const PharmaStore = {
  loadDB: function () {
    const saved = localStorage.getItem(DB_KEY);
    if (!saved) {
      localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
      return JSON.parse(JSON.stringify(DEFAULT_DB));
    }
    return JSON.parse(saved);
  },

  saveDB: function (db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  },

  resetDB: function () {
    const fresh = JSON.parse(JSON.stringify(DEFAULT_DB));
    this.saveDB(fresh);
    return fresh;
  },

  getSession: function () {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  setSession: function (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, username: user.username, name: user.name, role: user.role }));
  },

  clearSession: function () {
    localStorage.removeItem(SESSION_KEY);
  },

  getMedicineStatus: function (med) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(med.expiryDate + "T00:00:00");
    const daysLeft = Math.ceil((exp - today) / 86400000);

    const isExpired = daysLeft < 0;
    const isExpiringSoon = daysLeft >= 0 && daysLeft <= 90;
    const isOut = med.quantity <= 0;
    const isLow = med.quantity > 0 && med.quantity <= med.minStock;

    let label = "In Stock";
    let tone = "success";
    if (isExpired) { label = "Expired"; tone = "danger"; }
    else if (isOut) { label = "Out of Stock"; tone = "danger"; }
    else if (isExpiringSoon) { label = "Expiring Soon"; tone = "warning"; }
    else if (isLow) { label = "Low Stock"; tone = "warning"; }

    return { label, tone, daysLeft, isExpired, isExpiringSoon, isOut, isLow };
  },

  getAlertCount: function (db) {
    let count = 0;
    for (let i = 0; i < db.medicines.length; i++) {
      const st = this.getMedicineStatus(db.medicines[i]);
      if (st.isLow || st.isOut || st.isExpiringSoon || st.isExpired) count++;
    }
    return count;
  },

  getAllLedgerEntries: function (db) {
    const list = [];
    for (let i = 0; i < db.stockIn.length; i++) list.push(Object.assign({ type: "IN" }, db.stockIn[i]));
    for (let j = 0; j < db.stockOut.length; j++) list.push(Object.assign({ type: "OUT" }, db.stockOut[j]));
    return list.sort(function (a, b) {
      return b.date !== a.date ? b.date.localeCompare(a.date) : b.id.localeCompare(a.id);
    });
  },

  renderStockMeterHtml: function (med, st) {
    const target = Math.max(med.minStock * 3, 100);
    const pct = Math.min(100, Math.round((med.quantity / target) * 100));
    const fill = st.isOut ? "fill-out" : (st.isLow ? "fill-low" : "fill-good");
    return '<div class="stock-meter"><span><strong>' + med.quantity + '</strong> / min ' + med.minStock + '</span>' +
           '<div class="stock-bar-track"><div class="stock-bar-fill ' + fill + '" data-width="' + pct + '"></div></div></div>';
  },

  applyMeterWidths: function () {
    const bars = document.querySelectorAll(".stock-bar-fill[data-width]");
    for (let i = 0; i < bars.length; i++) bars[i].style.width = bars[i].dataset.width + "%";
  },

  formatINR: function (val) {
    return "₹" + Number(val || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  },

  todayISO: function () {
    return new Date().toISOString().split("T")[0];
  }
};

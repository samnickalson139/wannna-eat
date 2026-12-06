# PharmaStock — Medicine Inventory Management System

Pure HTML, CSS, and JavaScript web application with separate HTML, CSS, and JS files per page (zero inline CSS or inline JS).

## Project Structure
```text
medicine-inventory-system/
├── index.html          # Clean Login Page
├── dashboard.html      # Dashboard Overview
├── inventory.html      # Medicine Inventory (Search, Filter, Add/Edit/Delete)
├── stock.html          # Stock In / Stock Out & Movement Ledger
├── alerts.html         # Smart Alerts (Low Stock, Out of Stock, Expiry)
├── suppliers.html      # Suppliers & Destinations Directory
├── reports.html        # Admin Reports & CSV Export
├── css/
│   ├── common.css      # Shared tokens, buttons, forms, badges, modals
│   ├── login.css       # Login page styling
│   └── dashboard.css   # Portal sidebar, KPIs, tables, alerts, reports
├── js/
│   ├── store.js        # Shared 5-table localStorage store
│   ├── layout.js       # Shared auth guard, sidebar, topbar, toast
│   ├── login.js        # Login page logic
│   ├── dashboard.js    # Dashboard overview & category chart logic
│   ├── inventory.js    # Medicine inventory CRUD & filter logic
│   ├── stock.js        # Stock In / Out & auto-calculation logic
│   ├── alerts.js       # Smart alerts page logic
│   ├── suppliers.js    # Suppliers & destinations page logic
│   └── reports.js      # Admin analytics & CSV export logic
└── README.md
```

## Demo Credentials
- **System Admin:** `admin` / `admin123` (Rithish M K)
- **Pharmacy Staff:** `staff` / `staff123` (Riya Sri)

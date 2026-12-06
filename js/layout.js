/* Shared Portal Layout Controller */
(function (global) {
  "use strict";

  const Store = global.PharmaStore;
  const session = Store.getSession();

  if (!session) {
    window.location.href = "index.html";
    return;
  }

  let toastTimer = null;

  function initLayout(onDataReset) {
    document.getElementById("userDisplayName").textContent = session.name;
    document.getElementById("userRoleLabel").textContent =
      session.role === "Admin" ? "System Admin" : "Pharmacy Staff";
    document.getElementById("userAvatar").textContent = session.name.charAt(0).toUpperCase();

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");
    if (menuToggle && sidebar) {
      menuToggle.addEventListener("click", function () {
        sidebar.classList.toggle("open");
      });
    }

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        Store.clearSession();
        window.location.href = "index.html";
      });
    }

    const resetBtn = document.getElementById("resetDemoBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        Store.resetDB();
        updateAlertBadges();
        if (typeof onDataReset === "function") onDataReset();
        showToast("Demo pharmacy data has been reset.");
      });
    }

    const searchForm = document.getElementById("globalSearchForm");
    const searchInput = document.getElementById("globalSearch");
    if (searchForm && searchInput) {
      searchForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const q = searchInput.value.trim();
        window.location.href = q ? "inventory.html?q=" + encodeURIComponent(q) : "inventory.html";
      });
    }

    updateAlertBadges();
    return session;
  }

  function updateAlertBadges() {
    const db = Store.loadDB();
    const count = Store.getAlertCount(db);
    const sideBadge = document.getElementById("sidebarAlertCount");
    const bellBadge = document.getElementById("bellAlertCount");
    if (sideBadge) sideBadge.textContent = count;
    if (bellBadge) bellBadge.textContent = count;
  }

  function showToast(message) {
    const toastEl = document.getElementById("toast");
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.add("hidden");
    }, 2800);
  }

  global.PharmaLayout = {
    initLayout,
    updateAlertBadges,
    showToast,
    session
  };
})(window);

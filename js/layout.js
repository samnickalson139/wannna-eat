
const session = PharmaStore.getSession();
if (!session) {
  window.location.href = "index.html";
}

const PharmaLayout = {
  session: session,

  initLayout: function (onReset) {
    document.getElementById("userDisplayName").textContent = session.name;
    document.getElementById("userRoleLabel").textContent = session.role === "Admin" ? "System Admin" : "Pharmacy Staff";
    document.getElementById("userAvatar").textContent = session.name.charAt(0).toUpperCase();

    document.getElementById("menuToggle").onclick = function () {
      document.getElementById("sidebar").classList.toggle("open");
    };

    document.getElementById("logoutBtn").onclick = function () {
      PharmaStore.clearSession();
      window.location.href = "index.html";
    };

    document.getElementById("resetDemoBtn").onclick = function () {
      PharmaStore.resetDB();
      PharmaLayout.updateAlertBadges();
      if (onReset) onReset();
      PharmaLayout.showToast("Demo pharmacy data has been reset.");
    };

    document.getElementById("globalSearchForm").onsubmit = function (e) {
      e.preventDefault();
      const q = document.getElementById("globalSearch").value.trim();
      window.location.href = q ? "inventory.html?q=" + encodeURIComponent(q) : "inventory.html";
    };

    this.updateAlertBadges();
  },

  updateAlertBadges: function () {
    const count = PharmaStore.getAlertCount(PharmaStore.loadDB());
    document.getElementById("sidebarAlertCount").textContent = count;
    document.getElementById("bellAlertCount").textContent = count;
  },

  showToast: function (msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.remove("hidden");
    setTimeout(function () { toast.classList.add("hidden"); }, 2800);
  }
};

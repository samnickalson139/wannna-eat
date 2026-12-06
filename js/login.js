/* Login Page Controller — index.html */
(function () {
  "use strict";

  if (window.PharmaStore.getSession()) {
    window.location.href = "dashboard.html";
    return;
  }

  let selectedRole = "Admin";

  const roleAdminBtn = document.getElementById("roleAdminBtn");
  const roleStaffBtn = document.getElementById("roleStaffBtn");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const togglePwdBtn = document.getElementById("togglePassword");
  const loginForm = document.getElementById("loginForm");
  const loginError = document.getElementById("loginError");
  const fillAdminBtn = document.getElementById("fillAdminBtn");
  const fillStaffBtn = document.getElementById("fillStaffBtn");

  function setRole(role) {
    selectedRole = role;
    roleAdminBtn.classList.toggle("active", role === "Admin");
    roleStaffBtn.classList.toggle("active", role === "Staff");
    hideError();
  }

  function showError(msg) {
    loginError.textContent = msg;
    loginError.classList.remove("hidden");
  }

  function hideError() {
    loginError.textContent = "";
    loginError.classList.add("hidden");
  }

  roleAdminBtn.addEventListener("click", function () { setRole("Admin"); });
  roleStaffBtn.addEventListener("click", function () { setRole("Staff"); });

  togglePwdBtn.addEventListener("click", function () {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    togglePwdBtn.textContent = isPassword ? "Hide" : "Show";
  });

  fillAdminBtn.addEventListener("click", function () {
    setRole("Admin");
    usernameInput.value = "admin";
    passwordInput.value = "admin123";
    usernameInput.focus();
  });

  fillStaffBtn.addEventListener("click", function () {
    setRole("Staff");
    usernameInput.value = "staff";
    passwordInput.value = "staff123";
    usernameInput.focus();
  });

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    hideError();

    const username = usernameInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!username || !password) {
      showError("Please enter both username and password.");
      return;
    }

    const db = window.PharmaStore.loadDB();
    const matched = db.users.find(function (u) {
      return u.username.toLowerCase() === username && u.password === password;
    });

    if (!matched) {
      showError("Invalid username or password. Try the quick demo buttons below.");
      return;
    }

    if (matched.role !== selectedRole) {
      showError("This account belongs to the " + matched.role + " role. Switch the role tab above.");
      return;
    }

    window.PharmaStore.setSession(matched);
    window.location.href = "dashboard.html";
  });
})();

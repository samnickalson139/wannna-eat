
if (PharmaStore.getSession()) {
  window.location.href = "dashboard.html";
}

let role = "Admin";
const adminBtn = document.getElementById("roleAdminBtn");
const staffBtn = document.getElementById("roleStaffBtn");
const userBox = document.getElementById("username");
const passBox = document.getElementById("password");
const showBtn = document.getElementById("togglePassword");
const errBox = document.getElementById("loginError");

function changeRole(newRole) {
  role = newRole;
  adminBtn.classList.toggle("active", newRole === "Admin");
  staffBtn.classList.toggle("active", newRole === "Staff");
  errBox.classList.add("hidden");
}

adminBtn.onclick = function () { changeRole("Admin"); };
staffBtn.onclick = function () { changeRole("Staff"); };

showBtn.onclick = function () {
  const hidden = passBox.type === "password";
  passBox.type = hidden ? "text" : "password";
  showBtn.textContent = hidden ? "Hide" : "Show";
};

document.getElementById("fillAdminBtn").onclick = function () {
  changeRole("Admin");
  userBox.value = "admin";
  passBox.value = "admin123";
};

document.getElementById("fillStaffBtn").onclick = function () {
  changeRole("Staff");
  userBox.value = "staff";
  passBox.value = "staff123";
};

document.getElementById("loginForm").onsubmit = function (e) {
  e.preventDefault();
  const uName = userBox.value.trim().toLowerCase();
  const uPass = passBox.value;
  const db = PharmaStore.loadDB();
  let found = null;

  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].username.toLowerCase() === uName && db.users[i].password === uPass) {
      found = db.users[i];
      break;
    }
  }

  if (!found) {
    errBox.textContent = "Invalid username or password.";
    errBox.classList.remove("hidden");
    return;
  }

  if (found.role !== role) {
    errBox.textContent = "Wrong role selected. Switch to " + found.role + ".";
    errBox.classList.remove("hidden");
    return;
  }

  PharmaStore.setSession(found);
  window.location.href = "dashboard.html";
};

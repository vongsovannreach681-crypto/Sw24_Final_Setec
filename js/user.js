const USER_STORAGE_KEY = "users_v1";

const initialUsers = [];

let users = loadUsers();

const userForm = document.getElementById("user-form");
const userIdInput = document.getElementById("user-id");
const fullNameInput = document.getElementById("full-name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const imageInput = document.getElementById("image");
const userTableBody = document.getElementById("user-table-body");
const openUserFormBtn = document.getElementById("open-form-btn");
const cancelUserBtn = document.getElementById("cancel-user-btn");

function loadUsers() {
  const saved = localStorage.getItem(USER_STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(initialUsers));
    return [...initialUsers];
  }

  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return parsed
        .map((item) => ({
          id: typeof item?.id === "string" && item.id ? item.id : "",
          fullName: typeof item?.fullName === "string" ? item.fullName.trim() : "",
          email: typeof item?.email === "string" ? item.email.trim().toLowerCase() : "",
          phone: typeof item?.phone === "string" ? item.phone.trim() : "",
          image: typeof item?.image === "string" ? item.image.trim() : ""
        }))
        .filter((item) => item.id && item.fullName && item.email);
    }
  } catch (error) {
    console.error("Could not load user records. Resetting.", error);
  }

  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(initialUsers));
  return [...initialUsers];
}

function persistUsers() {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
}

function buildUserId() {
  if (!users.length) return "U1001";
  const last = users[users.length - 1];
  const number = Number(String(last.id).replace("U", ""));
  return `U${String(number + 1).padStart(4, "0")}`;
}

function isEmailUsed(email, currentId = "") {
  const lowered = email.toLowerCase();
  return users.some((item) => item.id !== currentId && item.email.toLowerCase() === lowered);
}

function renderUsers() {
  if (!users.length) {
    userTableBody.innerHTML = `<tr><td colspan="6" class="empty">No users yet.</td></tr>`;
    return;
  }

  userTableBody.innerHTML = users
    .map((user) => {
      const image = user.image;
      const imageCell = image
        ? `<img class="user-avatar" src="${image}" alt="${user.fullName}" loading="lazy" />`
        : "-";

      return `<tr data-id="${user.id}">
        <td>${user.id}</td>
        <td>${user.fullName}</td>
        <td>${user.email}</td>
        <td>${user.phone || "-"}</td>
        <td>${image ? imageCell : "-"}</td>
        <td>
          <div class="row-actions">
            <button type="button" class="action-btn edit" data-action="edit" aria-label="Edit user">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button type="button" class="action-btn delete" data-action="delete" aria-label="Delete user">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

function clearUserForm() {
  userIdInput.value = "";
  fullNameInput.value = "";
  emailInput.value = "";
  phoneInput.value = "";
  imageInput.value = "";
}

function toggleUserForm(forceShow = false) {
  if (forceShow || userForm.classList.contains("hidden")) {
    userForm.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    userForm.classList.add("hidden");
  }
}

function startEditUser(id) {
  const target = users.find((item) => item.id === id);
  if (!target) return;

  userIdInput.value = target.id;
  fullNameInput.value = target.fullName;
  emailInput.value = target.email;
  phoneInput.value = target.phone;
  imageInput.value = target.image;
  toggleUserForm(true);
}

function deleteUser(id) {
  users = users.filter((item) => item.id !== id);
  persistUsers();
  renderUsers();
}

function saveUser(event) {
  event.preventDefault();

  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const phone = phoneInput.value.trim();
  const image = imageInput.value.trim();

  if (!fullName || !email || !phone) return;
  if (!image) return;
  if (isEmailUsed(email, userIdInput.value)) {
    alert("Email already exists.");
    return;
  }

  const payload = {
    id: userIdInput.value || buildUserId(),
    fullName,
    email,
    phone,
    image
  };

  const exists = users.some((item) => item.id === payload.id);
  if (exists) {
    users = users.map((item) => (item.id === payload.id ? payload : item));
  } else {
    users.push(payload);
  }

  persistUsers();
  clearUserForm();
  renderUsers();
  userForm.classList.add("hidden");
}

openUserFormBtn.addEventListener("click", () => toggleUserForm(true));
cancelUserBtn.addEventListener("click", () => {
  clearUserForm();
  userForm.classList.add("hidden");
});
userForm.addEventListener("submit", saveUser);

userTableBody.addEventListener("click", (event) => {
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton) return;

  const row = actionButton.closest("tr");
  const id = row?.dataset.id;
  if (!id) return;

  if (actionButton.dataset.action === "edit") {
    startEditUser(id);
    return;
  }

  if (actionButton.dataset.action === "delete") {
    if (confirm("Are you sure you want to delete this user?")) {
      deleteUser(id);
    }
  }
});

renderUsers();

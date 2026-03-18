const PRODUCT_STORAGE_KEY = "product_records_v1";
const CATEGORY_STORAGE_KEY = "categories_v1";
const USER_STORAGE_KEY = "users_v1";
const ORDER_STORAGE_KEY = "orders_v1";
const HISTORY_LIMIT = 5;

const productCountEl = document.getElementById("product-count");
const categoryCountEl = document.getElementById("category-count");
const userCountEl = document.getElementById("user-count");
const orderCountEl = document.getElementById("order-count");
const refreshBtn = document.getElementById("refresh-dashboard");
const recentOrderProductsEl = document.getElementById("recent-order-products");
const recentUsersEl = document.getElementById("recent-users");

function readCount(storageKey) {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return 0;

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch (error) {
    console.error("Could not read", storageKey, error);
    return 0;
  }
}

function readRecords(storageKey) {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return [];

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Could not parse", storageKey, error);
    return [];
  }
}

function formatCurrency(value) {
  const amount = Number(value) || 0;
  return `$${amount.toFixed(2)}`;
}

function safeText(value) {
  return String(value || "").trim();
}

function renderRecentOrders() {
  const orders = readRecords(ORDER_STORAGE_KEY);
  const recent = [...orders].slice(-HISTORY_LIMIT).reverse();

  if (!recent.length) {
    recentOrderProductsEl.innerHTML = '<li class="empty-history"><i class="fa-solid fa-box-open"></i> No order products yet.</li>';
    return;
  }

  recentOrderProductsEl.innerHTML = recent
    .map((order) => {
      const id = safeText(order.id) || "N/A";
      const customer = safeText(order.customer);
      const product = safeText(order.productName) || "Unknown product";
      const qty = Number(order.quantity) || 0;
      const total = formatCurrency(order.total);
      const status = safeText(order.status) || "Unknown";

      return `<li>
        <div class="history-row">
          <div class="history-main">
            <h4>${customer || "Customer"} <span class="history-subtle">(${id})</span></h4>
            <p>${product} × ${qty}</p>
          </div>
          <span class="history-badge">${status}</span>
        </div>
        <span class="history-value">${total}</span>
      </li>`;
    })
    .join("");
}

function renderRecentUsers() {
  const users = readRecords(USER_STORAGE_KEY);
  const recent = [...users].slice(-HISTORY_LIMIT).reverse();

  if (!recent.length) {
    recentUsersEl.innerHTML = '<li class="empty-history"><i class="fa-solid fa-user-slash"></i> No user activity yet.</li>';
    return;
  }

  recentUsersEl.innerHTML = recent
    .map((user) => {
      const id = safeText(user.id);
      const name = safeText(user.fullName) || "Unknown user";
      const email = safeText(user.email) || "No email";
      const phone = safeText(user.phone) || "-";

      return `<li>
        <div class="history-row">
          <div class="history-main">
            <h4>${name} <span class="history-subtle">(${id})</span></h4>
            <p>${email}</p>
          </div>
          <span class="history-value">${phone}</span>
        </div>
      </li>`;
    })
    .join("");
}

function updateDashboardStats() {
  productCountEl.textContent = String(readCount(PRODUCT_STORAGE_KEY));
  categoryCountEl.textContent = String(readCount(CATEGORY_STORAGE_KEY));
  userCountEl.textContent = String(readCount(USER_STORAGE_KEY));
  orderCountEl.textContent = String(readCount(ORDER_STORAGE_KEY));
}

function updateDashboard() {
  updateDashboardStats();
  renderRecentOrders();
  renderRecentUsers();
}

refreshBtn.addEventListener("click", () => {
  updateDashboard();
});

window.addEventListener("storage", (event) => {
  if ([PRODUCT_STORAGE_KEY, CATEGORY_STORAGE_KEY, USER_STORAGE_KEY, ORDER_STORAGE_KEY].includes(event.key)) {
    updateDashboard();
  }
});

updateDashboard();


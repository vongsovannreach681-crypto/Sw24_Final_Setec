const ORDER_STORAGE_KEY = "orders_v1";
const PRODUCT_STORAGE_KEY = "product_records_v1";

const initialOrders = [];

let orders = loadOrders();
let products = loadProducts();

const orderForm = document.getElementById("order-form");
const orderIdInput = document.getElementById("order-id");
const customerInput = document.getElementById("customer");
const productSelect = document.getElementById("product-id");
const quantityInput = document.getElementById("quantity");
const statusSelect = document.getElementById("status");
const unitPriceInput = document.getElementById("unit-price");
const totalInput = document.getElementById("total");
const orderTableBody = document.getElementById("order-table-body");
const openFormBtn = document.getElementById("open-form-btn");
const cancelBtn = document.getElementById("cancel-order-btn");

function loadOrders() {
  const saved = localStorage.getItem(ORDER_STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(initialOrders));
    return [...initialOrders];
  }

  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          item.id.trim() &&
          typeof item.customer === "string" &&
          typeof item.productId === "string" &&
          item.quantity > 0
      );
    }
  } catch (error) {
    console.error("Corrupted order data in localStorage. Resetting.", error);
  }

  localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(initialOrders));
  return [...initialOrders];
}

function loadProducts() {
  const saved = localStorage.getItem(PRODUCT_STORAGE_KEY);
  if (!saved) return [];

  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return parsed
        .map((item) => {
          if (!item || typeof item.id !== "string" || typeof item.name !== "string") {
            return null;
          }

          return {
            id: item.id,
            name: item.name,
            price: Number(item.price) || 0
          };
        })
        .filter(Boolean);
    }
  } catch (error) {
    console.error("Corrupted product data. Cannot load order products.", error);
  }

  return [];
}

function formatCurrency(value) {
  const number = Number(value) || 0;
  return `$${number.toFixed(2)}`;
}

function getProductById(productId) {
  return products.find((item) => item.id === productId);
}

function persistOrders() {
  localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orders));
}

function buildOrderId() {
  if (!orders.length) return "O1001";
  const last = orders[orders.length - 1];
  const number = Number(last.id.replace("O", ""));
  return `O${String(number + 1).padStart(4, "0")}`;
}

function renderProductOptions() {
  productSelect.innerHTML = "";

  if (!products.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Add products first before creating orders";
    option.disabled = true;
    option.selected = true;
    productSelect.appendChild(option);
    return;
  }

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select product";
  defaultOption.disabled = true;
  defaultOption.selected = true;
  productSelect.appendChild(defaultOption);

  products.forEach((product) => {
    const option = document.createElement("option");
    option.value = product.id;
    option.textContent = `${product.name} - ${formatCurrency(product.price)}`;
    option.dataset.price = String(product.price);
    productSelect.appendChild(option);
  });
}

function addMissingProductOption(value, fallbackName, fallbackPrice) {
  const exists = [...productSelect.options].some((option) => option.value === value);
  if (exists || !value) return;

  const option = document.createElement("option");
  option.value = value;
  option.dataset.price = String(fallbackPrice || 0);
  option.textContent = `${fallbackName || value} (unavailable)`;
  productSelect.appendChild(option);
}

function calculateTotals() {
  const selectedPrice = Number(productSelect.selectedOptions[0]?.dataset?.price || 0);
  const quantity = Number(quantityInput.value) || 0;
  const total = selectedPrice * quantity;

  unitPriceInput.value = formatCurrency(selectedPrice);
  totalInput.value = formatCurrency(total);
}

function renderOrders() {
  if (!orders.length) {
    orderTableBody.innerHTML = `<tr><td colspan="8" class="empty">No orders yet.</td></tr>`;
    return;
  }

  orderTableBody.innerHTML = orders
    .map((order) => {
      return `<tr data-id="${order.id}">
        <td>${order.id}</td>
        <td>${order.customer}</td>
        <td>${order.productName}</td>
        <td>${order.quantity}</td>
        <td>${formatCurrency(order.unitPrice)}</td>
        <td>${formatCurrency(order.total)}</td>
        <td>${order.status}</td>
        <td>
          <div class="row-actions">
            <button type="button" class="action-btn edit" data-action="edit" aria-label="Edit order">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button type="button" class="action-btn delete" data-action="delete" aria-label="Delete order">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

function clearOrderForm() {
  orderIdInput.value = "";
  customerInput.value = "";
  productSelect.value = "";
  quantityInput.value = "";
  statusSelect.value = "Pending";
  unitPriceInput.value = "$0.00";
  totalInput.value = "$0.00";
}

function toggleOrderForm(forceShow = false) {
  if (!products.length && !forceShow) {
    alert("No products available. Add a product first.");
    return;
  }

  if (forceShow || orderForm.classList.contains("hidden")) {
    orderForm.classList.remove("hidden");
    renderProductOptions();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    orderForm.classList.add("hidden");
  }
}

function startEditOrder(id) {
  const target = orders.find((item) => item.id === id);
  if (!target) return;

  orderIdInput.value = target.id;
  customerInput.value = target.customer;
  renderProductOptions();
  addMissingProductOption(target.productId, target.productName, target.unitPrice);
  productSelect.value = target.productId;
  quantityInput.value = target.quantity;
  statusSelect.value = target.status;
  calculateTotals();
  toggleOrderForm(true);
}

function deleteOrder(id) {
  orders = orders.filter((item) => item.id !== id);
  persistOrders();
  renderOrders();
}

function saveOrder(event) {
  event.preventDefault();

  const selectedOption = productSelect.selectedOptions[0];
  const productId = productSelect.value;
  const product = getProductById(productId);
  const productName = product ? product.name : selectedOption?.textContent || "Unknown product";
  const unitPrice = Number(selectedOption?.dataset.price || 0);
  const quantity = Number(quantityInput.value);

  if (!customerInput.value.trim() || !productId || Number.isNaN(quantity) || quantity < 1) {
    return;
  }

  const payload = {
    id: orderIdInput.value || buildOrderId(),
    customer: customerInput.value.trim(),
    productId,
    productName: productName,
    unitPrice,
    quantity,
    total: unitPrice * quantity,
    status: statusSelect.value
  };

  const exists = orders.some((order) => order.id === payload.id);
  if (exists) {
    orders = orders.map((item) => (item.id === payload.id ? payload : item));
  } else {
    orders.push(payload);
  }

  persistOrders();
  clearOrderForm();
  renderOrders();
  orderForm.classList.add("hidden");
}

openFormBtn.addEventListener("click", () => {
  if (!products.length) {
    alert("No products available. Add a product first.");
    return;
  }

  clearOrderForm();
  toggleOrderForm(true);
});
cancelBtn.addEventListener("click", () => {
  clearOrderForm();
  orderForm.classList.add("hidden");
});
productSelect.addEventListener("change", calculateTotals);
quantityInput.addEventListener("input", calculateTotals);
orderForm.addEventListener("submit", saveOrder);

orderTableBody.addEventListener("click", (event) => {
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton) return;

  const row = actionButton.closest("tr");
  const id = row?.dataset.id;
  if (!id) return;

  if (actionButton.dataset.action === "edit") {
    startEditOrder(id);
    return;
  }

  if (actionButton.dataset.action === "delete") {
    if (confirm("Are you sure you want to delete this order?")) {
      deleteOrder(id);
    }
  }
});

renderOrders();
renderProductOptions();
calculateTotals();

window.addEventListener("storage", (event) => {
  if (event.key === PRODUCT_STORAGE_KEY) {
    products = loadProducts();
    renderProductOptions();
    renderOrders();
  }
});

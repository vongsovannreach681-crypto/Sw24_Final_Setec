const STORAGE_KEY = "product_records_v1";
const CATEGORY_KEY = "categories_v1";

const initialCategories = [];

const initialProducts = [];

let products = loadProducts();
let categories = loadCategories();
const form = document.getElementById("product-form");
const nameInput = document.getElementById("name");
const priceInput = document.getElementById("price");
const categorySelect = document.getElementById("category");
const stockInput = document.getElementById("stock");
const idInput = document.getElementById("product-id");
const tableBody = document.getElementById("product-table-body");
const openFormBtn = document.getElementById("open-form-btn");
const cancelBtn = document.getElementById("cancel-btn");

function loadProducts() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (error) {
      console.error("Corrupted product data in localStorage. Resetting.", error);
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProducts));
  return [...initialProducts];
}

function loadCategories() {
  const saved = localStorage.getItem(CATEGORY_KEY);
  if (!saved) {
    localStorage.setItem(CATEGORY_KEY, JSON.stringify(initialCategories));
    return [...initialCategories];
  }

  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((item) => item && typeof item.name === "string" && item.name.trim())
        .map((item) => item.name.trim())
        .filter((name, index, arr) => arr.indexOf(name) === index);
    }
  } catch (error) {
    console.error("Corrupted categories in localStorage. Resetting.", error);
  }

  localStorage.setItem(CATEGORY_KEY, JSON.stringify(initialCategories));
  return [...initialCategories];
}

function renderCategoryOptions() {
  const hasCategories = categories.length > 0;

  categorySelect.innerHTML = "";

  if (!hasCategories) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Please add categories first";
    option.disabled = true;
    option.selected = true;
    categorySelect.appendChild(option);
    return;
  }

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select category";
  defaultOption.disabled = true;
  defaultOption.selected = true;
  categorySelect.appendChild(defaultOption);

  categories.forEach((categoryName) => {
    const option = document.createElement("option");
    option.value = categoryName;
    option.textContent = categoryName;
    categorySelect.appendChild(option);
  });
}

function addMissingCategoryToSelect(value) {
  if (!value) return;
  const current = [...categorySelect.options].some((option) => option.value === value);
  if (current) return;

  const option = document.createElement("option");
  option.value = value;
  option.textContent = `${value} (not available)`;
  categorySelect.appendChild(option);
}

function persistProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function formatPrice(value) {
  const number = Number(value);
  if (Number.isNaN(number)) return "$0.00";
  return `$${number.toFixed(2)}`;
}

function renderProducts() {
  if (!products.length) {
    tableBody.innerHTML = `<tr><td colspan="6" class="empty">No products yet.</td></tr>`;
    return;
  }

  tableBody.innerHTML = products
    .map((product) => {
      return `<tr data-id="${product.id}">
        <td>${product.id}</td>
        <td>${product.name}</td>
        <td>${product.category}</td>
        <td>${formatPrice(product.price)}</td>
        <td>${product.stock}</td>
        <td>
          <div class="row-actions">
            <button type="button" class="action-btn edit" data-action="edit" aria-label="Edit product">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button type="button" class="action-btn delete" data-action="delete" aria-label="Delete product">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

function clearForm() {
  idInput.value = "";
  nameInput.value = "";
  priceInput.value = "";
  categorySelect.value = "";
  stockInput.value = "";
}

function toggleForm(forceShow = false, allowNoCategory = false) {
  if (!allowNoCategory && categories.length < 1) {
    alert("No categories available. Please create at least one category first.");
    return;
  }

  if (forceShow || form.classList.contains("hidden")) {
    form.classList.remove("hidden");
    renderCategoryOptions();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    form.classList.add("hidden");
  }
}

function buildId() {
  if (!products.length) {
    return "P1001";
  }
  const last = products[products.length - 1];
  const numberPart = Number(last.id.replace("P", ""));
  return `P${String(numberPart + 1).padStart(4, "0")}`;
}

function startEditProduct(id) {
  const target = products.find((product) => product.id === id);
  if (!target) return;

  idInput.value = target.id;
  nameInput.value = target.name;
  priceInput.value = target.price;
  renderCategoryOptions();
  addMissingCategoryToSelect(target.category);
  categorySelect.value = target.category;
  stockInput.value = target.stock;

  toggleForm(true, true);
}

function deleteProduct(id) {
  products = products.filter((product) => product.id !== id);
  persistProducts();
  renderProducts();
}

function saveProduct(event) {
  event.preventDefault();

  const payload = {
    id: idInput.value || buildId(),
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    category: categorySelect.value,
    stock: Number(stockInput.value)
  };

  if (payload.name.length < 1 || payload.category.length < 1) {
    return;
  }

  const exists = products.some((product) => product.id === payload.id);
  if (exists) {
    products = products.map((product) =>
      product.id === payload.id ? payload : product
    );
  } else {
    products.push(payload);
  }

  persistProducts();
  clearForm();
  renderProducts();
  form.classList.add("hidden");
}

openFormBtn.addEventListener("click", () => toggleForm(true, false));
cancelBtn.addEventListener("click", () => {
  clearForm();
  form.classList.add("hidden");
});

form.addEventListener("submit", saveProduct);

tableBody.addEventListener("click", (event) => {
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton) return;

  const row = actionButton.closest("tr");
  const id = row?.dataset.id;
  if (!id) return;

  if (actionButton.dataset.action === "edit") {
    startEditProduct(id);
    return;
  }

  if (actionButton.dataset.action === "delete") {
    if (confirm("Are you sure you want to delete this product?")) {
      deleteProduct(id);
    }
  }
});

renderProducts();
renderCategoryOptions();

window.addEventListener("storage", (event) => {
  if (event.key === CATEGORY_KEY) {
    categories = loadCategories();
    renderCategoryOptions();
    if (!categories.length) {
      clearForm();
      form.classList.add("hidden");
    }
  }
});

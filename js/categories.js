const CATEGORY_STORAGE_KEY = "categories_v1";
const PRODUCT_STORAGE_KEY = "product_records_v1";

const categoryForm = document.getElementById("category-form");
const categoryNameInput = document.getElementById("category-name");
const categoryIdInput = document.getElementById("category-id");
const categoryTableBody = document.getElementById("category-table-body");
const openCategoryBtn = document.getElementById("open-form-btn");
const cancelCategoryBtn = document.getElementById("cancel-category-btn");

function getNextCategoryId(list) {
  const highest = list.reduce((max, item) => {
    const match = /^C(\d+)$/i.exec(item.id || "");
    if (!match) return max;
    return Math.max(max, Number(match[1]));
  }, 0);

  return `C${highest + 1}`;
}

function loadCategories() {
  const saved = localStorage.getItem(CATEGORY_STORAGE_KEY);
  if (!saved) return [];

  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      const normalized = [];
      const seenNames = new Set();

      for (const item of parsed) {
        const rawName = typeof item === "string" ? item : item?.name;
        if (typeof rawName !== "string") continue;

        const categoryName = rawName.trim();
        if (!categoryName) continue;

        const lowerName = categoryName.toLowerCase();
        if (seenNames.has(lowerName)) continue;
        seenNames.add(lowerName);

        const providedId =
          typeof item?.id === "string" && /^C\d+$/i.test(item.id)
            ? item.id
            : `C${normalized.length + 1}`;

        normalized.push({
          id: providedId,
          name: categoryName
        });
      }

      return normalized;
    }
  } catch (error) {
    console.error("Could not load categories.", error);
  }
  return [];
}

function saveCategories(categories) {
  localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(categories));
}

function getProductCountByCategory() {
  const savedProducts = localStorage.getItem(PRODUCT_STORAGE_KEY);
  if (!savedProducts) return {};

  try {
    const products = JSON.parse(savedProducts);
    if (!Array.isArray(products)) return {};

    return products.reduce((acc, product) => {
      const category = (product.category || "").trim();
      if (category) {
        acc[category] = (acc[category] || 0) + 1;
      }
      return acc;
    }, {});
  } catch (error) {
    console.error("Could not read products for category usage count.", error);
    return {};
  }
}

function renderCategoryOptions(categories) {
  if (!categories.length) {
    categoryTableBody.innerHTML = `<tr><td colspan="3" class="empty">No categories yet.</td></tr>`;
    return;
  }

  const usage = getProductCountByCategory();
  categoryTableBody.innerHTML = categories
    .map((category) => {
      const usedCount = usage[category.name] || 0;
      return `<tr data-id="${category.id}">
        <td>${category.id}</td>
        <td>
          ${category.name}
          <span style="color: var(--text-soft); font-size: 12px;">${usedCount > 0 ? `(used by ${usedCount} products)` : ""}</span>
        </td>
        <td>
          <div class="row-actions">
            <button type="button" class="action-btn edit" data-action="edit" aria-label="Edit category">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button type="button" class="action-btn delete" data-action="delete" aria-label="Delete category">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

function clearCategoryForm() {
  categoryIdInput.value = "";
  categoryNameInput.value = "";
}

function toggleCategoryForm(forceShow = false) {
  if (forceShow || categoryForm.classList.contains("hidden")) {
    categoryForm.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    categoryForm.classList.add("hidden");
  }
}

function ensureCategoryNameUnique(categories, name, currentId = "") {
  const lowerName = name.toLowerCase();
  return !categories.some(
    (category) => category.id !== currentId && category.name.toLowerCase() === lowerName
  );
}

let categories = loadCategories();

function renderCategories() {
  renderCategoryOptions(categories);
}

function startEditCategory(id) {
  const current = categories.find((item) => item.id === id);
  if (!current) return;

  categoryIdInput.value = current.id;
  categoryNameInput.value = current.name;
  toggleCategoryForm(true);
}

function deleteCategory(id) {
  const usage = getProductCountByCategory();
  const target = categories.find((item) => item.id === id);

  if (!target) return;

  if ((usage[target.name] || 0) > 0) {
    alert("This category is used by products. Remove or update those products before deleting.");
    return;
  }

  categories = categories.filter((item) => item.id !== id);
  saveCategories(categories);
  renderCategories();
}

function saveCategory(event) {
  event.preventDefault();

  const name = categoryNameInput.value.trim();
  if (!name) return;

  if (!ensureCategoryNameUnique(categories, name, categoryIdInput.value)) {
    alert("Category name already exists.");
    return;
  }

  const payload = {
    id: categoryIdInput.value || getNextCategoryId(categories),
    name
  };

  const exists = categories.some((item) => item.id === payload.id);
  if (exists) {
    categories = categories.map((item) => (item.id === payload.id ? payload : item));
  } else {
    categories.push(payload);
  }

  saveCategories(categories);
  clearCategoryForm();
  renderCategories();
  categoryForm.classList.add("hidden");
}

openCategoryBtn.addEventListener("click", () => toggleCategoryForm(true));
cancelCategoryBtn.addEventListener("click", () => {
  clearCategoryForm();
  categoryForm.classList.add("hidden");
});

categoryForm.addEventListener("submit", saveCategory);

categoryTableBody.addEventListener("click", (event) => {
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton) return;

  const row = actionButton.closest("tr");
  const id = row?.dataset.id;
  if (!id) return;

  if (actionButton.dataset.action === "edit") {
    startEditCategory(id);
    return;
  }

  if (actionButton.dataset.action === "delete") {
    if (confirm("Are you sure you want to delete this category?")) {
      deleteCategory(id);
    }
  }
});

renderCategories();

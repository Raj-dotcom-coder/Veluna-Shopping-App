document.addEventListener("DOMContentLoaded", () => {
  const keys = {
    products: "fashionAdminProducts",
    categories: "fashionAdminCategories",
    orders: "fashionAdminOrders",
    customers: "fashionAdminCustomers",
    payments: "fashionAdminPayments",
    coupons: "fashionAdminCoupons",
    reviews: "fashionAdminReviews",
  };

  const defaults = {
    products: [
      { id: 1, name: "Everyday Linen Shirt", category: "Women", price: 1899, stock: 24 },
      { id: 2, name: "Relaxed Fit Overshirt", category: "Men", price: 2299, stock: 18 },
      { id: 3, name: "Sculpted Mini Bag", category: "Accessories", price: 1499, stock: 8 },
      { id: 4, name: "Classic Cotton Tee", category: "Men", price: 899, stock: 3 },
    ],
    categories: [
      { id: 1, name: "Women", description: "Contemporary women's clothing" },
      { id: 2, name: "Men", description: "Everyday men's essentials" },
      { id: 3, name: "Accessories", description: "Bags, belts and finishing pieces" },
    ],
    orders: [
      { id: "ORD-10834", customer: "Lottie Arnold", date: "2026-12-08", amount: 1899, status: "Delivered" },
      { id: "ORD-10835", customer: "Alan Macedo", date: "2026-12-08", amount: 899, status: "Processing" },
      { id: "ORD-10836", customer: "Bruce Tran", date: "2026-12-07", amount: 1499, status: "Dispatched" },
    ],
    customers: [
      { id: 1, name: "Lottie Arnold", email: "lottie@example.com", phone: "+91 98765 43210" },
      { id: 2, name: "Alan Macedo", email: "alan@example.com", phone: "+91 98765 43211" },
      { id: 3, name: "Bruce Tran", email: "bruce@example.com", phone: "+91 98765 43212" },
    ],
    payments: [
      { id: "TXN-1001", orderId: "ORD-10834", customer: "Lottie Arnold", amount: 1899, method: "UPI", status: "Paid" },
      { id: "TXN-1002", orderId: "ORD-10835", customer: "Alan Macedo", amount: 899, method: "Card", status: "Pending" },
      { id: "TXN-1003", orderId: "ORD-10836", customer: "Bruce Tran", amount: 1499, method: "UPI", status: "Paid" },
    ],
    coupons: [
      { code: "VELUNA10", discount: "10%", expiry: "2026-12-31", limit: 100, status: "Active" },
      { code: "WELCOME500", discount: "₹500", expiry: "2027-01-31", limit: 50, status: "Active" },
    ],
    reviews: [
      { customer: "Lottie Arnold", product: "Everyday Linen Shirt", rating: 5, review: "Beautiful fabric and a great fit.", date: "2026-12-07", status: "Published" },
      { customer: "Alan Macedo", product: "Classic Cotton Tee", rating: 4, review: "Comfortable, but it runs slightly large.", date: "2026-12-06", status: "Pending" },
    ],
  };

  const read = (key) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value : null;
    } catch {
      return null;
    }
  };
  const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const data = {};
  Object.keys(keys).forEach((name) => {
    data[name] = read(keys[name]) || defaults[name].map((item) => ({ ...item }));
  });

  const escapeHtml = (value) => String(value ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#039;");
  const money = (value) => `₹${Number(value).toLocaleString("en-IN")}`;
  const toast = (message) => window.Fashion?.toast ? Fashion.toast(message) : alert(message);

  const navButtons = document.querySelectorAll("[data-section]");
  const sections = document.querySelectorAll(".admin-section");
  const showSection = (id) => {
    sections.forEach((section) => section.classList.toggle("active", section.id === id));
    navButtons.forEach((button) => {
      const active = button.dataset.section === id;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  };
  navButtons.forEach((button) => button.addEventListener("click", () => showSection(button.dataset.section)));
  showSection(location.hash.slice(1) && document.getElementById(location.hash.slice(1)) ? location.hash.slice(1) : "admin");
  navButtons.forEach((button) => button.addEventListener("click", () => {
    history.replaceState(null, "", `#${button.dataset.section}`);
  }));

  const modal = document.getElementById("admin-modal");
  const modalForm = document.getElementById("admin-modal-form");
  const modalFields = document.getElementById("admin-modal-fields");
  let modalSubmit = null;

  const openModal = (title, fields, submit) => {
    document.getElementById("admin-modal-title").textContent = title;
    modalFields.innerHTML = fields.map((field) => {
      const value = escapeHtml(field.value ?? "");
      const required = field.required === false ? "" : "required";
      if (field.type === "select") {
        return `<label>${escapeHtml(field.label)}<select name="${escapeHtml(field.name)}" ${required}>${field.options.map((option) => `<option value="${escapeHtml(option)}" ${String(option) === String(field.value) ? "selected" : ""}>${escapeHtml(option)}</option>`).join("")}</select></label>`;
      }
      if (field.type === "textarea") {
        return `<label>${escapeHtml(field.label)}<textarea name="${escapeHtml(field.name)}" ${required}>${value}</textarea></label>`;
      }
      return `<label>${escapeHtml(field.label)}<input name="${escapeHtml(field.name)}" type="${field.type || "text"}" value="${value}" ${required}></label>`;
    }).join("");
    modalSubmit = submit;
    modal.showModal();
  };
  const closeModal = () => modal.close();
  document.getElementById("admin-modal-close").addEventListener("click", closeModal);
  document.getElementById("admin-modal-cancel").addEventListener("click", closeModal);

  // Native dialog submit handler is installed once and delegates to the active action.
  modalForm.onsubmit = (event) => {
    event.preventDefault();
    if (!modalForm.reportValidity() || !modalSubmit) return;
    const values = Object.fromEntries(new FormData(modalForm));
    if (modalSubmit(values) === false) return;
    closeModal();
  };

  const persist = (name) => save(keys[name], data[name]);

  const renderProducts = () => {
    const query = (document.getElementById("product-search")?.value || "").toLowerCase();
    const rows = data.products.filter((item) =>
      `${item.name} ${item.category}`.toLowerCase().includes(query)
    );
    document.getElementById("admin-products").innerHTML = rows.length ? rows.map((item) => `
      <tr>
        <td>${item.id}</td><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.category)}</td>
        <td>${money(item.price)}</td><td>${item.stock}</td>
        <td><button type="button" class="edit-btn admin-action" data-edit-product="${item.id}">Edit</button>
            <button type="button" class="delete-btn admin-action" data-delete-product="${item.id}">Delete</button></td>
      </tr>`).join("") : '<tr><td colspan="6" class="admin-empty">No products found</td></tr>';
  };
  document.getElementById("product-search").addEventListener("input", renderProducts);
  document.querySelector("[data-add-product]").addEventListener("click", () => openModal("Add Product", [
    { name: "name", label: "Product Name" },
    { name: "category", label: "Category", type: "text" },
    { name: "price", label: "Price", type: "number" },
    { name: "stock", label: "Stock", type: "number" },
  ], (values) => {
    data.products.push({
      id: Math.max(0, ...data.products.map((item) => Number(item.id))) + 1,
      name: values.name.trim(), category: values.category.trim(),
      price: Number(values.price), stock: Number(values.stock),
    });
    persist("products"); renderProducts(); toast("Product added.");
  }));
  document.getElementById("admin-products").addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit-product]");
    const remove = event.target.closest("[data-delete-product]");
    if (edit) {
      const item = data.products.find((product) => product.id === Number(edit.dataset.editProduct));
      openModal("Edit Product", [
        { name: "name", label: "Product Name", value: item.name },
        { name: "category", label: "Category", value: item.category },
        { name: "price", label: "Price", type: "number", value: item.price },
        { name: "stock", label: "Stock", type: "number", value: item.stock },
      ], (values) => {
        Object.assign(item, { name: values.name.trim(), category: values.category.trim(), price: Number(values.price), stock: Number(values.stock) });
        persist("products"); renderProducts(); toast("Product updated.");
      });
    }
    if (remove && confirm("Delete this product?")) {
      data.products = data.products.filter((item) => item.id !== Number(remove.dataset.deleteProduct));
      persist("products"); renderProducts(); toast("Product deleted.");
    }
  });

  const renderCategories = () => {
    document.getElementById("admin-categories").innerHTML = data.categories.map((item) => `
      <tr><td>${item.id}</td><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.description)}</td>
      <td><button type="button" class="edit-btn admin-action" data-edit-category="${item.id}">Edit</button>
          <button type="button" class="delete-btn admin-action" data-delete-category="${item.id}">Delete</button></td></tr>`).join("");
  };
  document.querySelector("[data-add-category]").addEventListener("click", () => openModal("Add Category", [
    { name: "name", label: "Category Name" },
    { name: "description", label: "Description", type: "textarea" },
  ], (values) => {
    data.categories.push({ id: Math.max(0, ...data.categories.map((item) => item.id)) + 1, name: values.name.trim(), description: values.description.trim() });
    persist("categories"); renderCategories(); toast("Category added.");
  }));
  document.getElementById("admin-categories").addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit-category]");
    const remove = event.target.closest("[data-delete-category]");
    if (edit) {
      const item = data.categories.find((category) => category.id === Number(edit.dataset.editCategory));
      openModal("Edit Category", [
        { name: "name", label: "Category Name", value: item.name },
        { name: "description", label: "Description", type: "textarea", value: item.description },
      ], (values) => {
        Object.assign(item, { name: values.name.trim(), description: values.description.trim() });
        persist("categories"); renderCategories(); toast("Category updated.");
      });
    }
    if (remove && confirm("Delete this category?")) {
      data.categories = data.categories.filter((item) => item.id !== Number(remove.dataset.deleteCategory));
      persist("categories"); renderCategories(); toast("Category deleted.");
    }
  });

  const renderOrders = () => {
    document.getElementById("admin-orders").innerHTML = data.orders.map((item) => `
      <tr><td>${escapeHtml(item.id)}</td><td>${escapeHtml(item.customer)}</td><td>${escapeHtml(item.date)}</td>
      <td>${money(item.amount)}</td><td><span class="status status-${item.status.toLowerCase()}">${escapeHtml(item.status)}</span></td>
      <td><select class="admin-inline-select" data-order-status="${item.id}" aria-label="Order status">
        ${["Processing", "Dispatched", "Delivered", "Cancelled"].map((status) => `<option ${status === item.status ? "selected" : ""}>${status}</option>`).join("")}
      </select></td></tr>`).join("");
  };
  document.getElementById("admin-orders").addEventListener("change", (event) => {
    const select = event.target.closest("[data-order-status]");
    if (!select) return;
    const item = data.orders.find((order) => order.id === select.dataset.orderStatus);
    item.status = select.value; persist("orders"); renderOrders(); toast("Order status updated.");
  });

  const renderCustomers = () => {
    document.getElementById("admin-customers").innerHTML = data.customers.map((item) => `
      <tr><td>${item.id}</td><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.email)}</td><td>${escapeHtml(item.phone)}</td>
      <td><button type="button" class="edit-btn admin-action" data-edit-customer="${item.id}">Edit</button>
          <button type="button" class="delete-btn admin-action" data-delete-customer="${item.id}">Delete</button></td></tr>`).join("");
  };
  document.querySelector("[data-add-customer]").addEventListener("click", () => openModal("Add Customer", [
    { name: "name", label: "Name" },
    { name: "email", label: "Email", type: "email" },
    { name: "phone", label: "Phone" },
  ], (values) => {
    data.customers.push({
      id: Math.max(0, ...data.customers.map((item) => item.id)) + 1,
      name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim(),
    });
    persist("customers"); renderCustomers(); toast("Customer added.");
  }));
  document.getElementById("admin-customers").addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit-customer]");
    const remove = event.target.closest("[data-delete-customer]");
    if (edit) {
      const item = data.customers.find((customer) => customer.id === Number(edit.dataset.editCustomer));
      openModal("Edit Customer", [
        { name: "name", label: "Name", value: item.name },
        { name: "email", label: "Email", type: "email", value: item.email },
        { name: "phone", label: "Phone", value: item.phone },
      ], (values) => {
        Object.assign(item, values); persist("customers"); renderCustomers(); toast("Customer updated.");
      });
    }
    if (remove && confirm("Delete this customer?")) {
      data.customers = data.customers.filter((item) => item.id !== Number(remove.dataset.deleteCustomer));
      persist("customers"); renderCustomers(); toast("Customer deleted.");
    }
  });

  const renderInventory = () => {
    document.getElementById("admin-inventory").innerHTML = data.products.map((item) => `
      <tr><td>${item.id}</td><td>${escapeHtml(item.name)}</td><td>${item.stock}</td>
      <td><span class="status ${item.stock <= 5 ? "status-low" : "status-active"}">${item.stock <= 5 ? "Low Stock" : "In Stock"}</span></td>
      <td><button type="button" class="edit-btn admin-action" data-edit-stock="${item.id}">Update Stock</button></td></tr>`).join("");
  };
  document.getElementById("admin-inventory").addEventListener("click", (event) => {
    const button = event.target.closest("[data-edit-stock]");
    if (!button) return;
    const item = data.products.find((product) => product.id === Number(button.dataset.editStock));
    openModal("Update Inventory", [
      { name: "stock", label: "Available Stock", type: "number", value: item.stock },
    ], (values) => {
      item.stock = Number(values.stock); persist("products"); renderInventory(); renderProducts(); toast("Inventory updated.");
    });
  });

  const renderPayments = () => {
    document.getElementById("admin-payments").innerHTML = data.payments.map((item) => `
      <tr><td>${escapeHtml(item.id)}</td><td>${escapeHtml(item.orderId)}</td><td>${escapeHtml(item.customer)}</td>
      <td>${money(item.amount)}</td><td>${escapeHtml(item.method)}</td>
      <td><select class="admin-inline-select" data-payment-status="${item.id}" aria-label="Payment status">
        ${["Pending", "Paid", "Refunded", "Failed"].map((status) => `<option ${status === item.status ? "selected" : ""}>${status}</option>`).join("")}
      </select></td></tr>`).join("");
  };
  document.getElementById("admin-payments").addEventListener("change", (event) => {
    const select = event.target.closest("[data-payment-status]");
    if (!select) return;
    const item = data.payments.find((payment) => payment.id === select.dataset.paymentStatus);
    item.status = select.value; persist("payments"); renderPayments(); toast("Payment status updated.");
  });

  const renderCoupons = () => {
    document.getElementById("admin-coupons").innerHTML = data.coupons.map((item, index) => `
      <tr><td>${escapeHtml(item.code)}</td><td>${escapeHtml(item.discount)}</td><td>${escapeHtml(item.expiry)}</td><td>${item.limit}</td>
      <td><span class="status status-${item.status.toLowerCase()}">${escapeHtml(item.status)}</span></td>
      <td><button type="button" class="edit-btn admin-action" data-edit-coupon="${index}">Edit</button>
          <button type="button" class="delete-btn admin-action" data-delete-coupon="${index}">Delete</button></td></tr>`).join("");
  };
  const couponFields = (item = {}) => [
    { name: "code", label: "Coupon Code", value: item.code || "" },
    { name: "discount", label: "Discount", value: item.discount || "" },
    { name: "expiry", label: "Expiry Date", type: "date", value: item.expiry || "" },
    { name: "limit", label: "Usage Limit", type: "number", value: item.limit || 100 },
    { name: "status", label: "Status", type: "select", options: ["Active", "Expired", "Disabled"], value: item.status || "Active" },
  ];
  document.querySelector("[data-add-coupon]").addEventListener("click", () => openModal("Create Coupon", couponFields(), (values) => {
    data.coupons.push({ ...values, code: values.code.trim().toUpperCase(), limit: Number(values.limit) });
    persist("coupons"); renderCoupons(); toast("Coupon created.");
  }));
  document.getElementById("admin-coupons").addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit-coupon]");
    const remove = event.target.closest("[data-delete-coupon]");
    if (edit) {
      const index = Number(edit.dataset.editCoupon);
      openModal("Edit Coupon", couponFields(data.coupons[index]), (values) => {
        data.coupons[index] = { ...values, code: values.code.trim().toUpperCase(), limit: Number(values.limit) };
        persist("coupons"); renderCoupons(); toast("Coupon updated.");
      });
    }
    if (remove && confirm("Delete this coupon?")) {
      data.coupons.splice(Number(remove.dataset.deleteCoupon), 1);
      persist("coupons"); renderCoupons(); toast("Coupon deleted.");
    }
  });

  const renderReviews = () => {
    document.getElementById("admin-reviews").innerHTML = data.reviews.map((item, index) => `
      <tr><td>${escapeHtml(item.customer)}</td><td>${escapeHtml(item.product)}</td><td>${"★".repeat(item.rating)}${"☆".repeat(5 - item.rating)}</td>
      <td>${escapeHtml(item.review)}</td><td>${escapeHtml(item.date)}</td>
      <td><button type="button" class="edit-btn admin-action" data-review-status="${index}">${item.status === "Published" ? "Unpublish" : "Publish"}</button>
          <button type="button" class="delete-btn admin-action" data-delete-review="${index}">Delete</button></td></tr>`).join("");
  };
  document.getElementById("admin-reviews").addEventListener("click", (event) => {
    const status = event.target.closest("[data-review-status]");
    const remove = event.target.closest("[data-delete-review]");
    if (status) {
      const item = data.reviews[Number(status.dataset.reviewStatus)];
      item.status = item.status === "Published" ? "Pending" : "Published";
      persist("reviews"); renderReviews(); toast("Review status updated.");
    }
    if (remove && confirm("Delete this review?")) {
      data.reviews.splice(Number(remove.dataset.deleteReview), 1);
      persist("reviews"); renderReviews(); toast("Review deleted.");
    }
  });

  const contentKey = "fashionAdminContent";
  const content = (() => {
    try { return JSON.parse(localStorage.getItem(contentKey)) || {}; }
    catch { return {}; }
  })();
  document.getElementById("announcement-text").value = content.announcement || "";
  document.getElementById("about-text").value = content.about || "";
  document.getElementById("update-announcement").addEventListener("click", () => {
    content.announcement = document.getElementById("announcement-text").value.trim();
    localStorage.setItem(contentKey, JSON.stringify(content)); toast("Announcement updated.");
  });
  document.getElementById("update-about").addEventListener("click", () => {
    content.about = document.getElementById("about-text").value.trim();
    localStorage.setItem(contentKey, JSON.stringify(content)); toast("About content updated.");
  });
  document.getElementById("upload-banner").addEventListener("click", () => {
    const file = document.getElementById("banner-image").files[0];
    if (!file) return toast("Choose a banner image first.");
    if (!file.type.startsWith("image/")) return toast("Please choose an image file.");
    const reader = new FileReader();
    reader.onload = () => {
      content.banner = reader.result;
      localStorage.setItem(contentKey, JSON.stringify(content));
      document.querySelector(".fashion-banner").style.backgroundImage = `linear-gradient(90deg, rgba(0,0,0,.6), rgba(0,0,0,.05)), url("${reader.result}")`;
      toast("Homepage banner updated.");
    };
    reader.readAsDataURL(file);
  });
  if (content.banner) {
    document.querySelector(".fashion-banner").style.backgroundImage = `linear-gradient(90deg, rgba(0,0,0,.6), rgba(0,0,0,.05)), url("${content.banner}")`;
  }

  const dashboardKey = "fashionAdminDashboard";
  const dashboardCards = Array.from(document.querySelectorAll("#dashboard .dashboard-stats .dashboard-card"));
  const dashboardCardDefaults = dashboardCards.map((card) => ({
    label: card.querySelector(".stat-top span").textContent,
    value: card.querySelector(".stat-top h2").textContent,
    note: card.querySelector(".stat-top small").textContent,
  }));
  const chartLabels = Array.from(document.querySelectorAll(".chart-labels text"));
  const dashboardSettings = {
    cards: dashboardCardDefaults.map(() => ({ label: "", value: "", note: "", visible: true })),
    chart: {
      title: document.getElementById("sales-chart-title").textContent,
      labels: chartLabels.map((label) => label.textContent),
      values: [38, 75, 93, 82, 120, 25],
    },
  };
  let savedDashboard = {};
  try {
    savedDashboard = JSON.parse(localStorage.getItem(dashboardKey)) || {};
  } catch {
    savedDashboard = {};
  }
  if (Array.isArray(savedDashboard.cards)) {
    dashboardSettings.cards = dashboardSettings.cards.map((defaults, index) => {
      const saved = savedDashboard.cards[index];
      return saved && typeof saved === "object" ? {
        label: typeof saved.label === "string" ? saved.label : defaults.label,
        value: typeof saved.value === "string" ? saved.value : defaults.value,
        note: typeof saved.note === "string" ? saved.note : defaults.note,
        visible: typeof saved.visible === "boolean" ? saved.visible : defaults.visible,
      } : defaults;
    });
  }
  if (savedDashboard.chart && typeof savedDashboard.chart === "object") {
    const savedChart = savedDashboard.chart;
    if (typeof savedChart.title === "string") dashboardSettings.chart.title = savedChart.title;
    if (Array.isArray(savedChart.labels) && savedChart.labels.length === chartLabels.length
      && savedChart.labels.every((label) => typeof label === "string" && label.trim())) {
      dashboardSettings.chart.labels = savedChart.labels;
    }
    if (Array.isArray(savedChart.values) && savedChart.values.length === chartLabels.length
      && savedChart.values.every((value) => Number.isFinite(value) && value >= 0)) {
      dashboardSettings.chart.values = savedChart.values;
    }
  }

  const renderDashboardCards = () => {
    dashboardCards.forEach((card, index) => {
      const settings = dashboardSettings.cards[index];
      card.querySelector(".stat-top span").textContent = settings.label || dashboardCardDefaults[index].label;
      if (settings.value) card.querySelector(".stat-top h2").textContent = settings.value;
      card.querySelector(".stat-top small").textContent = settings.note || dashboardCardDefaults[index].note;
      card.hidden = !settings.visible;
    });
  };

  const renderDashboardChart = () => {
    const { labels, values, title } = dashboardSettings.chart;
    const minimum = Math.min(...values);
    const maximum = Math.max(...values);
    const points = values.map((value, index) => {
      const x = 35 + (555 / (values.length - 1)) * index;
      const y = maximum === minimum ? 115 : 195 - ((value - minimum) / (maximum - minimum)) * 165;
      return `${x} ${y}`;
    });
    document.getElementById("sales-chart-line").setAttribute("d", `M${points.join(" L")}`);
    document.getElementById("sales-chart-area").setAttribute("d", `M${points.join(" L")} L590 215 L35 215 Z`);
    chartLabels.forEach((label, index) => { label.textContent = labels[index]; });
    document.getElementById("sales-chart-title").textContent = title || "Summary";
  };

  renderDashboardCards();
  if (savedDashboard.chart) renderDashboardChart();

  document.querySelectorAll("[data-customize-dashboard]").forEach((button) => button.addEventListener("click", () => {
    const fields = [];
    dashboardCards.forEach((card, index) => {
      const settings = dashboardSettings.cards[index];
      fields.push(
        { name: `card${index}Label`, label: `Card ${index + 1} title`, value: settings.label || dashboardCardDefaults[index].label },
        { name: `card${index}Value`, label: `Card ${index + 1} value (or Auto for the selected period)`, value: settings.value || card.querySelector(".stat-top h2").textContent },
        { name: `card${index}Note`, label: `Card ${index + 1} supporting text`, value: settings.note || dashboardCardDefaults[index].note },
        { name: `card${index}Visible`, label: `Card ${index + 1} visibility`, type: "select", options: ["Show", "Hide"], value: settings.visible ? "Show" : "Hide" },
      );
    });
    fields.push(
      { name: "chartTitle", label: "Graph title", value: dashboardSettings.chart.title },
      { name: "chartLabels", label: "Graph labels (comma-separated)", value: dashboardSettings.chart.labels.join(", ") },
      { name: "chartValues", label: "Graph values (six comma-separated numbers)", value: dashboardSettings.chart.values.join(", ") },
    );
    openModal("Customize Dashboard", fields, (values) => {
      const labels = values.chartLabels.split(",").map((label) => label.trim());
      const rawGraphValues = values.chartValues.split(",").map((value) => value.trim());
      const graphValues = rawGraphValues.map(Number);
      if (labels.length !== chartLabels.length || labels.some((label) => !label)
        || graphValues.length !== chartLabels.length
        || rawGraphValues.some((value) => !value)
        || graphValues.some((value) => !Number.isFinite(value) || value < 0)) {
        toast("Enter six graph labels and six non-negative numeric values.");
        return false;
      }

      const nextSettings = {
        cards: dashboardCards.map((card, index) => {
          const enteredValue = values[`card${index}Value`].trim();
          const currentValue = card.querySelector(".stat-top h2").textContent;
          return {
            label: values[`card${index}Label`].trim(),
            value: enteredValue.toLowerCase() === "auto"
              || (!dashboardSettings.cards[index].value && enteredValue === currentValue)
              ? "" : enteredValue,
            note: values[`card${index}Note`].trim(),
            visible: values[`card${index}Visible`] === "Show",
          };
        }),
        chart: {
          title: values.chartTitle.trim(),
          labels,
          values: graphValues,
        },
      };
      localStorage.setItem(dashboardKey, JSON.stringify(nextSettings));
      dashboardSettings.cards = nextSettings.cards;
      dashboardSettings.chart = nextSettings.chart;
      renderDashboardCards();
      renderDashboardChart();
    });
  }));

  document.getElementById("dashboard-period").addEventListener("change", (event) => {
    const periods = { month: ["35673", "$14,966", "26526", "32566"], week: ["8421", "$3,720", "6180", "824"], year: ["428420", "$178,392", "312840", "39120"] };
    const values = periods[event.target.value];
    dashboardCards.forEach((card, index) => {
      if (!dashboardSettings.cards[index].value) card.querySelector(".stat-top h2").textContent = values[index];
    });
  });
  document.querySelectorAll(".more-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const panel = button.closest(".dashboard-panel");
      if (panel.classList.contains("activity-panel")) showSection("orders");
      else if (panel.classList.contains("recent-products")) showSection("products");
      else showSection("customers");
    });
  });

  const formatTag = (tag) => String(tag || "Featured")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

  const getProductRating = (product) => {
    if (typeof product.rating === "number") {
      return Math.max(1, Math.min(5, Math.round(product.rating)));
    }
    const storedReviews = read("fashionProductReviews") || [];
    const matchingStored = storedReviews.filter((item) => Number(item.productId) === Number(product.id));
    const matchingAdmin = data.reviews.filter((item) => item.product === product.name && item.status === "Published");
    const ratings = [
      ...matchingStored.map((item) => Number(item.rating)),
      ...matchingAdmin.map((item) => Number(item.rating)),
    ].filter((rating) => rating >= 1 && rating <= 5);
    if (ratings.length) {
      const avg = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
      return Math.round(avg);
    }
    return String(product.tag || "").toUpperCase() === "BESTSELLER" ? 5 : 4;
  };

  const getCatalogProducts = () => (
    Array.isArray(window.FashionCatalog)
      ? window.FashionCatalog
      : (typeof products !== "undefined" && Array.isArray(products) ? products : [])
  );

  const resolveAsset = (path) => (
    path ? (window.Fashion?.asset ? window.Fashion.asset(path) : path) : ""
  );

  const renderNewCollection = () => {
    const listContainer = document.getElementById("new-collection-products");
    const dotsContainer = document.getElementById("new-collection-dots");
    const banner = document.getElementById("new-collection-banner") || document.querySelector(".fashion-banner");
    const tagEl = document.getElementById("new-collection-tag");
    const titleEl = document.getElementById("new-collection-title");
    const metaEl = document.getElementById("new-collection-meta");
    if (!listContainer || !banner) return;

    const catalog = getCatalogProducts();
    const taggedNew = catalog.filter((item) => String(item.tag || "").toUpperCase() === "NEW");
    const collectionItems = taggedNew.length ? taggedNew : catalog.slice(0, 3);

    if (!collectionItems.length) {
      listContainer.innerHTML = '<p class="admin-empty">No new collection products found.</p>';
      if (dotsContainer) dotsContainer.innerHTML = "";
      return;
    }

    let activeIndex = 0;

    const setActiveProduct = (index) => {
      activeIndex = (index + collectionItems.length) % collectionItems.length;
      const product = collectionItems[activeIndex];
      const imageSrc = resolveAsset(product.image);

      if (tagEl) tagEl.textContent = `${String(product.tag || "NEW").toUpperCase()} · ${product.category}`;
      if (titleEl) titleEl.textContent = product.name;
      if (metaEl) metaEl.textContent = `${money(product.price)} · Veluna Collection`;
      if (!content.banner && imageSrc) {
        banner.style.backgroundImage = `linear-gradient(90deg, rgba(48, 48, 75, .78), rgba(48, 48, 75, .18)), url("${imageSrc}")`;
        banner.style.backgroundSize = "cover";
        banner.style.backgroundPosition = "center";
      }

      if (dotsContainer) {
        dotsContainer.querySelectorAll("button").forEach((dot, dotIndex) => {
          const isCurrent = dotIndex === activeIndex;
          dot.classList.toggle("is-active", isCurrent);
          dot.setAttribute("aria-pressed", String(isCurrent));
        });
      }

      listContainer.querySelectorAll(".new-collection-item").forEach((row, rowIndex) => {
        row.classList.toggle("is-active", rowIndex === activeIndex);
      });
    };

    if (dotsContainer) {
      dotsContainer.innerHTML = collectionItems
        .map((item, index) => `<button type="button" class="banner-dot" data-collection-index="${index}" aria-label="Show ${escapeHtml(item.name)}"></button>`)
        .join("");
    }

    listContainer.innerHTML = collectionItems.map((product, index) => {
      const imageSrc = resolveAsset(product.image);
      const thumb = imageSrc
        ? `<img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(product.name)}">`
        : "🛍️";
      return `
        <button type="button" class="new-collection-item" data-collection-index="${index}">
          <span class="new-collection-thumb">${thumb}</span>
          <span class="new-collection-info">
            <strong>${escapeHtml(product.name)}</strong>
            <small>${escapeHtml(product.category)} · ${escapeHtml(formatTag(product.tag))}</small>
          </span>
          <span class="new-collection-price">${money(product.price)}</span>
        </button>`;
    }).join("");

    const handleSelect = (event) => {
      const trigger = event.target.closest("[data-collection-index]");
      if (!trigger) return;
      setActiveProduct(Number(trigger.dataset.collectionIndex));
    };

    dotsContainer?.addEventListener("click", handleSelect);
    listContainer.addEventListener("click", handleSelect);
    setActiveProduct(0);
  };

  const renderTopSellingProducts = () => {
    const container = document.getElementById("top-selling-products");
    if (!container) return;

    const catalog = getCatalogProducts();
    const tagPriority = {
      BESTSELLER: 5,
      POPULAR: 4,
      "EDITORS PICK": 3,
      LIMITED: 2,
      ESSENTIAL: 1,
    };

    const topProducts = [...catalog]
      .sort((a, b) => {
        if (typeof a.sales === "number" || typeof b.sales === "number") {
          return (Number(b.sales) || 0) - (Number(a.sales) || 0);
        }
        return (tagPriority[String(b.tag || "").toUpperCase()] || 0)
          - (tagPriority[String(a.tag || "").toUpperCase()] || 0);
      })
      .slice(0, 3);

    container.innerHTML = topProducts.length
      ? topProducts.map((product) => {
        const rating = getProductRating(product);
        const stars = `${"★".repeat(rating)}${"☆".repeat(5 - rating)}`;
        const imageSrc = product.image
          ? (window.Fashion?.asset ? window.Fashion.asset(product.image) : product.image) : "";
        const thumb = imageSrc
          ? `<img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(product.name)}">`: "🛍️";
        const salesLabel = typeof product.sales === "number" ? `${product.sales} Sales` : "Sales";

        return `
            <div class="top-product-row">
              <div class="product-thumb">${thumb}</div>
              <div class="product-info">
                <h4>${escapeHtml(product.name)}</h4>
                <span aria-label="Rated ${rating} out of 5">${stars}</span>
                <small>${escapeHtml(product.category)} · ${escapeHtml(formatTag(product.tag))}</small>
              </div>
              <div class="product-price">
                <strong>${money(product.price)}</strong>
                <small>${escapeHtml(salesLabel)}</small>
              </div>
            </div>`;
      }).join("")
      : '<p class="admin-empty">No products available.</p>';
  };

  renderNewCollection();
  renderTopSellingProducts();
  renderProducts();
  renderCategories();
  renderOrders();
  renderCustomers();
  renderInventory();
  renderPayments();
  renderCoupons();
  renderReviews();
});

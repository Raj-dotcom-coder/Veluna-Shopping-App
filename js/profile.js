document.addEventListener("DOMContentLoaded", () => {
  const profile = document.querySelector(".profile-page");
  if (!profile) return;

  const session = JSON.parse(localStorage.getItem("fashionDemoSession") || "null");
  if (!session || typeof session.email !== "string") return;

  const sectionButtons = profile.querySelectorAll("[data-profile-section]");
  const sections = profile.querySelectorAll("[data-profile-panel]");
  const addressList = profile.querySelector("[data-address-list]");
  const addressForm = profile.querySelector("[data-address-form]");
  const profileReviews = profile.querySelector("[data-profile-reviews]");
  const addressStorageKey = `fashionProfileAddresses:${session.email}`;

  const renderProfileReviews = () => {
    const reviews = JSON.parse(localStorage.getItem("fashionProductReviews") || "[]");
    if (!Array.isArray(reviews)) {
      throw new Error("Saved product reviews must be a list.");
    }

    const ownReviews = reviews.filter((review) => review.email === session.email);
    profileReviews.replaceChildren();
    if (!ownReviews.length) {
      const emptyState = document.createElement("p");
      emptyState.className = "profile-empty-state";
      emptyState.textContent = "You haven’t left any reviews yet.";
      profileReviews.append(emptyState);
      return;
    }

    ownReviews.forEach((review) => {
      const article = document.createElement("article");
      article.className = "profile-review";

      const stars = document.createElement("div");
      stars.className = "profile-review-stars";
      stars.textContent = `${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`;
      stars.setAttribute("aria-label", `Rated ${review.rating} out of 5`);

      const details = document.createElement("div");
      const productName = document.createElement("strong");
      productName.textContent = review.productName;
      const date = document.createElement("span");
      date.textContent = new Date(review.createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      details.append(productName, date);

      const comment = document.createElement("p");
      comment.textContent = review.comment;
      article.append(stars, details, comment);
      profileReviews.append(article);
    });
  };

  const readAddresses = () => {
    const addresses = JSON.parse(localStorage.getItem(addressStorageKey) || "[]");
    if (!Array.isArray(addresses)) {
      throw new Error("Saved profile addresses must be a list.");
    }
    return addresses;
  };

  const saveAddresses = (addresses) => {
    localStorage.setItem(addressStorageKey, JSON.stringify(addresses));
    renderAddresses(addresses);
  };

  const makeButton = (text, className, action, addressId) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;
    button.dataset[action] = addressId;
    return button;
  };

  function renderAddresses(addresses) {
    addressList.replaceChildren();
    if (!addresses.length) {
      const emptyState = document.createElement("p");
      emptyState.className = "profile-empty-state";
      emptyState.textContent = "You haven’t saved any addresses yet.";
      addressList.append(emptyState);
      return;
    }

    addresses.forEach((address) => {
      const card = document.createElement("article");
      card.className = "profile-address-card";

      const label = document.createElement("h3");
      label.textContent = address.label;
      card.append(label);

      if (address.isDefault) {
        const tag = document.createElement("span");
        tag.className = "profile-tag";
        tag.textContent = "DEFAULT";
        card.append(tag);
      }

      const name = document.createElement("p");
      name.textContent = address.name;
      card.append(name);

      const lines = document.createElement("address");
      lines.textContent = [
        address.street,
        `${address.city}, ${address.state} ${address.postalCode}`,
        address.country,
      ].join("\n");
      card.append(lines);

      const phone = document.createElement("p");
      phone.textContent = address.phone;
      card.append(phone);

      const actions = document.createElement("div");
      actions.className = "profile-address-actions";
      actions.append(makeButton("Edit", "btn-soft", "editAddress", address.id));
      if (!address.isDefault) {
        actions.append(
          makeButton("Set as default", "btn-soft profile-default-address", "defaultAddress", address.id),
        );
      }
      actions.append(
        makeButton("Delete", "btn-soft profile-delete-address", "deleteAddress", address.id),
      );
      card.append(actions);
      addressList.append(card);
    });
  }

  const selectSection = (sectionId) => {
    sectionButtons.forEach((button) => {
      if (button.dataset.profileSection === sectionId) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });
    sections.forEach((section) => {
      section.hidden = section.id !== sectionId;
    });
  };

  sectionButtons.forEach((button) => {
    button.addEventListener("click", () => selectSection(button.dataset.profileSection));
  });

  const closeAddressForm = () => {
    addressForm.reset();
    addressForm.elements.namedItem("id").value = "";
    addressForm.hidden = true;
  };

  profile.querySelector("[data-add-address]").addEventListener("click", () => {
    closeAddressForm();
    const nameField = addressForm.elements.namedItem("name");
    nameField.value = session.name || "";
    addressForm.hidden = false;
    addressForm.elements.namedItem("label").focus();
  });

  profile.querySelector("[data-cancel-address]").addEventListener("click", closeAddressForm);

  addressForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!addressForm.reportValidity()) return;

    const values = Object.fromEntries(new FormData(addressForm).entries());
    const addresses = readAddresses();
    const existingIndex = addresses.findIndex((address) => address.id === values.id);
    const address = {
      id: values.id || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      label: values.label,
      name: values.name.trim(),
      street: values.street.trim(),
      city: values.city.trim(),
      state: values.state.trim(),
      postalCode: values.postalCode.trim(),
      country: values.country.trim(),
      phone: values.phone.trim(),
      isDefault: existingIndex === -1 ? addresses.length === 0 : addresses[existingIndex].isDefault,
    };

    if (existingIndex === -1) addresses.push(address);
    else addresses[existingIndex] = address;
    saveAddresses(addresses);
    closeAddressForm();
  });

  addressList.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const addresses = readAddresses();
    const addressIndex = addresses.findIndex((address) => address.id === button.dataset.editAddress
      || address.id === button.dataset.defaultAddress
      || address.id === button.dataset.deleteAddress);
    if (addressIndex === -1) return;

    if (button.dataset.editAddress) {
      const address = addresses[addressIndex];
      Object.entries(address).forEach(([key, value]) => {
        const field = addressForm.elements.namedItem(key);
        if (field) field.value = value;
      });
      addressForm.hidden = false;
      addressForm.elements.namedItem("label").focus();
      return;
    }

    if (button.dataset.deleteAddress) {
      if (!window.confirm("Delete this saved address?")) return;
      const [deleted] = addresses.splice(addressIndex, 1);
      if (deleted.isDefault && addresses.length) addresses[0].isDefault = true;
      saveAddresses(addresses);
      return;
    }

    addresses.forEach((address) => {
      address.isDefault = address.id === button.dataset.defaultAddress;
    });
    saveAddresses(addresses);
  });

  renderAddresses(readAddresses());
  renderProfileReviews();
  selectSection("personal-information");
});

(() => {
  const githubPagesRepoPath = "/Veluna-Shopping-App";
  if (window.location.hostname === "raj-dotcom-coder.github.io") {
    const pathname = window.location.pathname;
    if (
      pathname === githubPagesRepoPath ||
      pathname === `${githubPagesRepoPath}/` ||
      pathname.startsWith(`${githubPagesRepoPath}/`)
    ) {
      const appPath = pathname.slice(githubPagesRepoPath.length).replace(/^\//, "");
      const destination = new URL(
        appPath || "index.html",
        "https://veluna-shopping-app.onrender.com/",
      );
      destination.search = window.location.search;
      destination.hash = window.location.hash;
      window.location.replace(destination.href);
      return;
    }
  }

  const script = document.currentScript;
  if (!script) return;
  const siteRoot = new URL("../", script.src);
  const apiBase = new URL("api/", siteRoot);
  let sessionPromise;

  function getSession() {
    if (!sessionPromise) {
      sessionPromise = fetch(new URL("me", apiBase), { credentials: "same-origin" })
        .then((response) => (response.ok ? response.json() : { user: null }))
        .then((data) => data.user)
        .catch((error) => {
          console.error("Could not check the current session:", error);
          return null;
        });
    }
    return sessionPromise;
  }

  window.Fashion = {
    asset: (path) => new URL(path, siteRoot).href,
    getSession,
    money: (value) =>
      new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(value),
    toast(message) {
      let toast = document.querySelector(".toast");
      if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast";
        document.body.appendChild(toast);
      }
      toast.textContent = message;
      toast.classList.add("is-visible");
      clearTimeout(window.__fashionToast);
      window.__fashionToast = setTimeout(
        () => toast.classList.remove("is-visible"),
        2600,
      );
    },
  };

  const heroImage = document.querySelector("[data-hero-image]");
  if (heroImage) {
    const slides = [
      {
        path: "assets/icons/Fashion Store Logo.jpg",
        alt: "Model wearing sunglasses beside the Veluna fashion brand logo",
      },
      {
        path: "assets/icons/Veluna logo.jpg",
        alt: "Model wearing a cream outfit with the Veluna wordmark",
      },
      {
        path: "assets/icons/Veluna logo (2).jpg",
        alt: "Veluna fashion logo with an illustrated profile portrait",
      },
    ];

    slides.forEach((slide) => {
      const image = new Image();
      image.src = new URL(slide.path, siteRoot).href;
    });

    let activeSlide = 0;
    window.setInterval(() => {
      activeSlide = (activeSlide + 1) % slides.length;
      heroImage.src = new URL(slides[activeSlide].path, siteRoot).href;
      heroImage.alt = slides[activeSlide].alt;
    }, 1500    );
  }

  async function loadComponent(container) {
    const name = container.dataset.component;
    const response = await fetch(new URL(`components/${name}.html`, siteRoot));
    if (!response.ok) throw new Error(`Could not load component "${name}"`);
    container.innerHTML = await response.text();
    container.querySelectorAll("[data-page]").forEach((link) => {
      const pageUrl = new URL(link.dataset.page, siteRoot);
      link.href = pageUrl.href;
      if (pageUrl.pathname === window.location.pathname)
        link.setAttribute("aria-current", "page");
    });
    container.querySelectorAll("[data-asset]").forEach((asset) => {
      asset.setAttribute("src", new URL(asset.dataset.asset, siteRoot).href);
    });
    container
      .querySelectorAll("[data-current-year]")
      .forEach((el) => (el.textContent = new Date().getFullYear()));

    const cart = JSON.parse(localStorage.getItem("fashionCart") || "[]");
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const countEl = container.querySelector("[data-cart-count]");
    if (countEl) countEl.textContent = count;
    const user = await getSession();
    const isLoggedIn = Boolean(user);
    container.querySelectorAll("[data-auth-required]").forEach((el) => {
      el.hidden = !isLoggedIn;
    });
    container.querySelectorAll("[data-logged-out]").forEach((el) => {
      el.closest("li").hidden = isLoggedIn;
    });
  }

  document.querySelectorAll("[data-component]").forEach((container) => {
    loadComponent(container).catch((error) => console.error(error));
  });

  document.addEventListener("click", async (event) => {
    const logout = event.target.closest("[data-logout]");
    if (logout) {
      event.preventDefault();
      try {
        const response = await fetch(new URL("logout", apiBase), {
          method: "POST",
          credentials: "same-origin",
        });
        if (!response.ok) throw new Error("Logout request failed.");
      } catch (error) {
        console.error("Could not log out:", error);
        window.Fashion.toast("Could not log out. Please try again.");
        return;
      }
      window.location.href = new URL("auth/login.html", siteRoot).href;
      return;
    }
    const toggle = event.target.closest(".nav-toggle");
    if (!toggle) return;
    const navigation = document.getElementById(
      toggle.getAttribute("aria-controls"),
    );
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    navigation.classList.toggle("is-open", !expanded);
  });

  window.updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem("fashionCart") || "[]");
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document
      .querySelectorAll("[data-cart-count]")
      .forEach((el) => (el.textContent = count));
  };
})();

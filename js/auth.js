const API_BASE = new URL("../api/", document.currentScript.src).href.replace(/\/$/, "");

document.addEventListener("DOMContentLoaded", async () => {
  const signup = document.getElementById("signup-form");
  if (signup) {
    signup.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!signup.reportValidity()) return;

      const d = new FormData(signup);
      const name = d.get("name").trim();
      const phone = d.get("phone").trim();
      const email = d.get("email").trim().toLowerCase();
      const password = d.get("password");

      if (password !== d.get("confirmPassword")) {
        return Fashion.toast("Passwords do not match.");
      }

      try {
        const res = await fetch(`${API_BASE}/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ name, phone, email, password }),
        });
        const data = await res.json();

        if (!res.ok) return Fashion.toast(data.error || "Signup failed.");

        Fashion.toast(data.message);
        setTimeout(() => (location.href = "login.html"), 900);
      } catch {
        Fashion.toast("Could not connect to server.");
      }
    });
  }

  const login = document.getElementById("login-form");
  if (login) {
    login.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!login.reportValidity()) return;

      const d = new FormData(login);
      const email = d.get("email").trim().toLowerCase();
      const password = d.get("password");

      try {
        const res = await fetch(`${API_BASE}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (!res.ok) return Fashion.toast(data.error || "Login failed.");

        const { user } = data;
        Fashion.toast("Welcome back, " + user.name + "!");
        const redirectUrl = user.role === "admin" ? "../admin.html" : "../pages/profile.html";
        setTimeout(() => (location.href = redirectUrl), 900);
      } catch {
        Fashion.toast("Could not connect to server.");
      }
    });
  }

  const adminPage = document.querySelector(".admin");
  if (adminPage) {
    const session = await Fashion.getSession();
    if (!session || session.role !== "admin") {
      location.replace("index.html");
      return;
    }
    adminPage.hidden = false;
  }

  const profile = document.querySelector(".profile-page");
  if (profile) {
    const session = await Fashion.getSession();
    if (!session || typeof session.name !== "string" || typeof session.email !== "string") {
      location.replace("../auth/login.html");
      return;
    }
    if (session.role === "admin") {
      location.replace("../admin.html");
      return;
    }

    profile.querySelectorAll("[data-profile-name]").forEach((el) => {
      el.textContent = session.name;
    });
    profile.querySelectorAll("[data-profile-email]").forEach((el) => {
      el.textContent = session.email;
    });
    profile.querySelectorAll("[data-profile-phone]").forEach((el) => {
      el.textContent = session.phone || "Not provided";
    });

    const avatar = profile.querySelector("[data-profile-avatar]");
    if (avatar) {
      avatar.textContent = session.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
      avatar.setAttribute("aria-label", `Profile photo placeholder for ${session.name}`);
    }
    profile.hidden = false;
  }

  const forgot = document.getElementById("forgot-form");
  if (forgot) {
    forgot.addEventListener("submit", (e) => {
      e.preventDefault();
      Fashion.toast("Demo: connect a backend to send reset emails.");
    });
  }

  const reset = document.getElementById("reset-form");
  if (reset) {
    reset.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = new FormData(reset);
      if (d.get("password") !== d.get("confirmPassword")) {
        return Fashion.toast("Passwords do not match.");
      }
      Fashion.toast("Demo only: password was not changed.");
    });
  }

  const contact = document.getElementById("contact-form");
  if (contact) {
    contact.addEventListener("submit", (e) => {
      e.preventDefault();
      Fashion.toast("Thanks! Connect a backend to receive messages.");
      contact.reset();
    });
  }

  const news = document.getElementById("newsletter-form");
  if (news) {
    news.addEventListener("submit", (e) => {
      e.preventDefault();
      Fashion.toast("Thanks for subscribing (demo).");
      news.reset();
    });
  }

  const checkout = document.getElementById("checkout-form");
  if (checkout) {
    checkout.addEventListener("submit", (e) => {
      e.preventDefault();
      Fashion.toast("Demo order placed. No payment was taken.");
      localStorage.removeItem("fashionCart");
      setTimeout(() => (location.href = "../index.html"), 1200);
    });
  }
});
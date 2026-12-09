document.addEventListener("DOMContentLoaded", () => {
  const admin = [
    { name: "Admin bhai", email: "hello@fashion.studio", password: "fashion@123" },
  ];

  const demoUsers = [
    { name: "Samira Patel", email: "samira.patel@example.com", password: "fashion123" },
    { name: "Arjun Mehta", email: "arjun.mehta@example.com", password: "style1234" },
  ];

  const getAdmins = () => {
    const savedAdmins = JSON.parse(localStorage.getItem("fashionDemoAdmins") || "[]");
    return [
      ...admin,
      ...savedAdmins.filter(
        (a) => !admin.some((demoAdmin) => demoAdmin.email === a.email),
      ),
    ];
  };

  const getUsers = () => {
    const savedUsers = JSON.parse(localStorage.getItem("fashionDemoUsers") || "[]");
    return [
      ...demoUsers,
      ...savedUsers.filter(
        (user) => !demoUsers.some((demoUser) => demoUser.email === user.email),
      ),
    ];
  };

  const signup = document.getElementById("signup-form");
  if (signup)
    signup.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!signup.reportValidity()) return;
      const d = new FormData(signup),
        name = d.get("name").trim(),
        phone = d.get("phone").trim(),
        email = d.get("email").trim().toLowerCase(),
        password = d.get("password");
      if (password !== d.get("confirmPassword"))
        return Fashion.toast("Passwords do not match.");
      if (
        getUsers().some((u) => u.email === email) ||
        getAdmins().some((a) => a.email === email)
      )
        return Fashion.toast("An account with this email already exists.");
      const users = getUsers();
      users.push({ name, phone, email, password });
      localStorage.setItem("fashionDemoUsers", JSON.stringify(users));
      Fashion.toast("Demo account created. You can now log in.");
      setTimeout(() => (location.href = "login.html"), 900);
    });

  const login = document.getElementById("login-form");
  if (login)
    login.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!login.reportValidity()) return;
      const d = new FormData(login),
        email = d.get("email").trim().toLowerCase(),
        password = d.get("password");

      const matchedAdmin = getAdmins().find(
        (a) => a.email === email && a.password === password,
      );
      const matchedUser = !matchedAdmin
        ? getUsers().find((u) => u.email === email && u.password === password)
        : null;

      const account = matchedAdmin || matchedUser;
      if (!account) return Fashion.toast("Email or password is incorrect (demo).");

      const role = matchedAdmin ? "admin" : "user";
      localStorage.setItem(
        "fashionDemoSession",
        JSON.stringify({
          name: account.name,
          phone: account.phone || "",
          email: account.email,
          role,
        }),
      );
      Fashion.toast("Welcome back, " + account.name + "!");
      const redirectUrl = role === "admin" ? "../admin.html" : "../pages/profile.html";
      setTimeout(() => (location.href = redirectUrl), 900);
    });

  const adminPage = document.querySelector(".admin");
  if (adminPage) {
    const session = JSON.parse(localStorage.getItem("fashionDemoSession") || "null");
    if (!session || session.role !== "admin") {
      location.replace("auth/login.html");
      return;
    }
    adminPage.hidden = false;
  }

  const profile = document.querySelector(".profile-page");
  if (profile) {
    const session = JSON.parse(localStorage.getItem("fashionDemoSession") || "null");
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
  if (forgot)
    forgot.addEventListener("submit", (e) => {
      e.preventDefault();
      Fashion.toast("Demo: connect a backend to send reset emails.");
    });

  const reset = document.getElementById("reset-form");
  if (reset)
    reset.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = new FormData(reset);
      if (d.get("password") !== d.get("confirmPassword"))
        return Fashion.toast("Passwords do not match.");
      Fashion.toast("Demo only: password was not changed.");
    });

  const contact = document.getElementById("contact-form");
  if (contact)
    contact.addEventListener("submit", (e) => {
      e.preventDefault();
      Fashion.toast("Thanks! Connect a backend to receive messages.");
      contact.reset();
    });

  const news = document.getElementById("newsletter-form");
  if (news)
    news.addEventListener("submit", (e) => {
      e.preventDefault();
      Fashion.toast("Thanks for subscribing (demo).");
      news.reset();
    });

  const checkout = document.getElementById("checkout-form");
  if (checkout)
    checkout.addEventListener("submit", (e) => {
      e.preventDefault();
      Fashion.toast("Demo order placed. No payment was taken.");
      localStorage.removeItem("fashionCart");
      setTimeout(() => (location.href = "../index.html"), 1200);
    });
});
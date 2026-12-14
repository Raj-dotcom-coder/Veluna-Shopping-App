require("dotenv").config();

const path = require("node:path");
const bcrypt = require("bcryptjs");
const { MongoStore } = require("connect-mongo");
const express = require("express");
const session = require("express-session");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const port = Number(process.env.PORT) || 3000;
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/fashion_store";
const sessionSecret =
  process.env.SESSION_SECRET || "local-development-secret-change-before-deploying";
const isProduction = process.env.NODE_ENV === "production";

if (isProduction && !process.env.MONGODB_URI) {
  throw new Error("Set MONGODB_URI to your MongoDB Atlas connection string in production.");
}

const mongoClient = new MongoClient(mongoUri);

if (
  isProduction &&
  (!process.env.SESSION_SECRET ||
    process.env.SESSION_SECRET.length < 32 ||
    process.env.SESSION_SECRET.includes("replace-this"))
) {
  throw new Error("Set a unique SESSION_SECRET of at least 32 characters in production.");
}

if (isProduction) app.set("trust proxy", 1);

app.use(express.json({ limit: "10kb" }));
app.use(
  session({
    name: "fashion.sid",
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: mongoUri,
      dbName: "fashion_store",
      collectionName: "sessions",
      ttl: 7 * 24 * 60 * 60,
    }),
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  }),
);

function publicUser(user) {
  return {
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
  };
}

function validPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    Buffer.byteLength(password, "utf8") <= 72
  );
}

async function seedAdmin(users) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email && !password) return;
  if (!email || !validPassword(password)) {
    throw new Error("Set both ADMIN_EMAIL and an ADMIN_PASSWORD of 8 to 72 bytes.");
  }

  const existingUser = await users.findOne({ email });
  if (existingUser?.role === "admin") return;
  if (existingUser) {
    throw new Error("ADMIN_EMAIL belongs to an existing non-admin account.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await users.updateOne(
    { email },
    {
      $setOnInsert: {
        name: process.env.ADMIN_NAME?.trim() || "Store Admin",
        phone: "",
        email,
        passwordHash,
        role: "admin",
        createdAt: new Date(),
      },
    },
    { upsert: true },
  );
}

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });
}

app.post("/api/signup", async (req, res, next) => {
  try {
    const { name, phone, email, password } = req.body || {};
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 100 ||
      typeof phone !== "string" ||
      !phone.trim() ||
      phone.trim().length > 32 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      normalizedEmail.length > 254 ||
      !validPassword(password)
    ) {
      return res.status(400).json({ error: "Please provide valid account details." });
    }

    const users = req.app.locals.db.collection("users");
    const user = {
      name: name.trim(),
      phone: phone.trim(),
      email: normalizedEmail,
      passwordHash: await bcrypt.hash(password, 12),
      role: "user",
      createdAt: new Date(),
    };

    await users.insertOne(user);
    return res.status(201).json({ message: "Account created. You can now log in." });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    return next(error);
  }
});

app.post("/api/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await req.app.locals.db
      .collection("users")
      .findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: "Email or password is incorrect." });
    }

    await regenerateSession(req);
    req.session.userId = user._id.toString();
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/me", async (req, res, next) => {
  try {
    if (!req.session.userId || !ObjectId.isValid(req.session.userId)) {
      return res.json({ user: null });
    }

    const user = await req.app.locals.db
      .collection("users")
      .findOne({ _id: new ObjectId(req.session.userId) });
    return res.json({ user: user ? publicUser(user) : null });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/logout", (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("fashion.sid", {
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
    });
    return res.json({ message: "Logged out." });
  });
});

app.get("/api/health", async (req, res, next) => {
  try {
    await req.app.locals.db.command({ ping: 1 });
    return res.json({ status: "ok", database: "connected" });
  } catch (error) {
    return next(error);
  }
});

app.get(["/", "/index.html"], (req, res) =>
  res.sendFile(path.join(__dirname, "index.html")),
);
app.get("/admin.html", async (req, res, next) => {
  try {
    if (!req.session.userId || !ObjectId.isValid(req.session.userId)) {
      return res.redirect("/index.html");
    }

    const user = await req.app.locals.db
      .collection("users")
      .findOne(
        { _id: new ObjectId(req.session.userId) },
        { projection: { role: 1 } },
      );
    if (!user || user.role !== "admin") return res.redirect("/index.html");

    res.set("Cache-Control", "no-store");
    return res.sendFile(path.join(__dirname, "admin.html"));
  } catch (error) {
    return next(error);
  }
});
for (const directory of ["assets", "auth", "components", "css", "js", "pages"]) {
  app.use(`/${directory}`, express.static(path.join(__dirname, directory)));
}

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  const status = Number.isInteger(error.status) ? error.status : 500;
  console.error("Request failed:", error.message);
  return res.status(status).json({
    error: status >= 500 ? "A server error occurred." : "Invalid request.",
  });
});

async function start() {
  await mongoClient.connect();
  const db = mongoClient.db("fashion_store");
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await seedAdmin(db.collection("users"));
  app.locals.db = db;

  const server = app.listen(port, () => {
    console.log(`Fashion Store running at http://localhost:${port}`);
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      server.close(async () => {
        await mongoClient.close();
        process.exit(0);
      });
    });
  }
}

start().catch(async (error) => {
  console.error("Could not start Fashion Store:", error.message);
  await mongoClient.close();
  process.exitCode = 1;
});

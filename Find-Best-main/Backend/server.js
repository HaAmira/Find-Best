const express = require("express");
const cors = require("cors");

// Load .env BEFORE anything that reads process.env
require("dotenv").config({ path: require("find-config")(".env") });

const apiRoutes = require("./routes/api.routes.js");
const authRoutes = require("./routes/auth.routes.js");
const favoritesRoutes = require("./routes/favorites.routes.js");
const { initDatabase } = require("./config/db.js");
const { getBrowser } = require("./Categories/Common/BrowserPool.js");

const app = express();

// middlewares
app.use(
  cors({
    // Allow the deployed frontend plus any localhost port in development
    // (CRA falls back to 3001, 3002, ... when 3000 is already taken).
    origin: ["https://find-best-tau.vercel.app/", /^http:\/\/localhost:\d+$/],
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    credentials: true,
  })
);
app.use(express.json());

// routes
app.use("/api", apiRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/favorites", favoritesRoutes);

initDatabase().catch((err) => {
  console.error("MySQL initialization error:", err.message);
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
  // Pre-warm shared Chromium browser in background so the first search is fast
  getBrowser().catch(() => {});
});
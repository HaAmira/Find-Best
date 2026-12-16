const express = require("express");
const router = express.Router();

const { register, login, getMe } = require("../controllers/auth.controller.js");
const { requireAuth } = require("../middleware/auth.middleware.js");

router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, getMe);

module.exports = router;

const express = require("express");
const router = express.Router();

const {
  listFavorites,
  addFavorite,
  removeFavorite,
  removeFavoriteByUrl,
} = require("../controllers/favorites.controller.js");
const { requireAuth } = require("../middleware/auth.middleware.js");

router.use(requireAuth);

router.get("/", listFavorites);
router.post("/", addFavorite);
router.post("/remove", removeFavoriteByUrl);
router.delete("/:id", removeFavorite);

module.exports = router;

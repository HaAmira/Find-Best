const crypto = require("crypto");
const { getPool } = require("../config/db.js");

const VALID_CATEGORIES = new Set(["smartphone", "clothing", "grocery", "medicine", "ai"]);

const hashUrl = (url) => crypto.createHash("sha256").update(String(url)).digest("hex");

const parseMeta = (raw) => {
  if (!raw) return null;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const formatFavoriteRow = (row) => ({
  id: row.id,
  category: row.category,
  title: row.title,
  price: row.price,
  mrp: row.mrp,
  image: row.image,
  product_url: row.product_url,
  scrap_from: row.scrap_from,
  meta: parseMeta(row.meta_json),
  created_at: row.created_at,
});

const listFavorites = async (req, res) => {
  try {
    const { category } = req.query;
    const pool = await getPool();

    let sql =
      "SELECT id, category, title, price, mrp, image, product_url, scrap_from, meta_json, created_at FROM favorites WHERE user_id = ?";
    const params = [req.user.id];

    if (category && VALID_CATEGORIES.has(category)) {
      sql += " AND category = ?";
      params.push(category);
    }

    sql += " ORDER BY created_at DESC";
    const [rows] = await pool.query(sql, params);
    return res.json({ favorites: rows.map(formatFavoriteRow) });
  } catch (err) {
    console.error("List favorites error:", err);
    return res.status(500).json({ error: err.message || "Failed to load favorites." });
  }
};

const addFavorite = async (req, res) => {
  try {
    const { category, title, price, mrp, image, product_url, scrap_from, meta } =
      req.body || {};

    if (!category || !VALID_CATEGORIES.has(category)) {
      return res.status(400).json({ error: "Invalid product category." });
    }
    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Product title is required." });
    }
    if (!product_url || typeof product_url !== "string" || !product_url.trim()) {
      return res.status(400).json({ error: "Product URL is required." });
    }

    const cleanUrl = product_url.trim();
    const urlHash = hashUrl(cleanUrl);
    const pool = await getPool();

    const [existing] = await pool.query(
      "SELECT id, category, title, price, mrp, image, product_url, scrap_from, meta_json, created_at FROM favorites WHERE user_id = ? AND product_url_hash = ?",
      [req.user.id, urlHash]
    );
    if (existing.length > 0) {
      return res.status(200).json({ favorite: formatFavoriteRow(existing[0]) });
    }

    const metaString = meta ? JSON.stringify(meta) : null;
    const [result] = await pool.query(
      `INSERT INTO favorites
        (user_id, category, title, price, mrp, image, product_url, product_url_hash, scrap_from, meta_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        category,
        title.trim().slice(0, 500),
        price != null ? String(price).slice(0, 50) : null,
        mrp != null ? String(mrp).slice(0, 50) : null,
        image || null,
        cleanUrl,
        urlHash,
        scrap_from != null ? String(scrap_from).slice(0, 100) : null,
        metaString,
      ]
    );

    const [created] = await pool.query(
      "SELECT id, category, title, price, mrp, image, product_url, scrap_from, meta_json, created_at FROM favorites WHERE id = ?",
      [result.insertId]
    );

    return res.status(201).json({ favorite: formatFavoriteRow(created[0]) });
  } catch (err) {
    console.error("Add favorite error:", err);
    return res.status(500).json({ error: err.message || "Failed to save favorite." });
  }
};

const removeFavorite = async (req, res) => {
  try {
    const favoriteId = Number(req.params.id);
    if (!Number.isInteger(favoriteId) || favoriteId <= 0) {
      return res.status(400).json({ error: "Invalid favorite ID." });
    }

    const pool = await getPool();
    const [result] = await pool.query(
      "DELETE FROM favorites WHERE id = ? AND user_id = ?",
      [favoriteId, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Favorite not found." });
    }

    return res.json({ message: "Removed from favorites.", id: favoriteId });
  } catch (err) {
    console.error("Remove favorite error:", err);
    return res.status(500).json({ error: err.message || "Failed to remove favorite." });
  }
};

const removeFavoriteByUrl = async (req, res) => {
  try {
    const { product_url } = req.body || {};
    if (!product_url || typeof product_url !== "string" || !product_url.trim()) {
      return res.status(400).json({ error: "product_url is required." });
    }

    const urlHash = hashUrl(product_url.trim());
    const pool = await getPool();
    const [result] = await pool.query(
      "DELETE FROM favorites WHERE user_id = ? AND product_url_hash = ?",
      [req.user.id, urlHash]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Favorite not found." });
    }

    return res.json({ message: "Removed from favorites.", product_url: product_url.trim() });
  } catch (err) {
    console.error("Remove favorite by URL error:", err);
    return res.status(500).json({ error: err.message || "Failed to remove favorite." });
  }
};

module.exports = {
  listFavorites,
  addFavorite,
  removeFavorite,
  removeFavoriteByUrl,
};

import React, { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const CATEGORY_TABS = [
  {
    key: "all",
    label: "All",
    searchPath: "/categories",
    ctaLabel: "Browse Categories",
  },
  {
    key: "smartphone",
    label: "Smartphones",
    searchPath: "/search-page/smartphone",
    ctaLabel: "Search Smartphones",
  },
  {
    key: "clothing",
    label: "Clothing",
    searchPath: "/search-page/clothing",
    ctaLabel: "Search Clothing",
  },
  {
    key: "grocery",
    label: "Grocery",
    searchPath: "/search-page/grocery",
    ctaLabel: "Search Grocery",
  },
  {
    key: "medicine",
    label: "Medicine",
    searchPath: "/search-page/medical",
    ctaLabel: "Search Medicine",
  },
  {
    key: "ai",
    label: "AI Picks",
    searchPath: "/search-page/ai",
    ctaLabel: "Try AI Search",
  },
];

const CATEGORY_BADGE_STYLES = {
  smartphone: "bg-cyan-100 text-cyan-800",
  clothing: "bg-pink-100 text-pink-800",
  grocery: "bg-amber-100 text-amber-800",
  medicine: "bg-sky-100 text-sky-800",
  ai: "bg-purple-100 text-purple-800",
};

const FavoritesPage = () => {
  const { user, authLoading, favorites, favoritesLoading, removeFavorite } =
    useAuth();
  const [activeCategory, setActiveCategory] = useState("all");
  const [removingId, setRemovingId] = useState(null);

  const counts = useMemo(() => {
    const map = { all: favorites.length };
    for (const fav of favorites) {
      map[fav.category] = (map[fav.category] || 0) + 1;
    }
    return map;
  }, [favorites]);

  const activeTab = useMemo(
    () => CATEGORY_TABS.find((t) => t.key === activeCategory) || CATEGORY_TABS[0],
    [activeCategory]
  );

  const filteredFavorites = useMemo(() => {
    if (activeCategory === "all") return favorites;
    return favorites.filter((fav) => fav.category === activeCategory);
  }, [favorites, activeCategory]);

  if (authLoading) {
    return (
      <div className="min-h-[calc(100vh-72px)] flex items-center justify-center bg-purple-50 text-purple-700 font-semibold">
        Loading your account...
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: "/favorites",
          message: "Please sign in to view your saved favorites.",
        }}
      />
    );
  }

  const handleRemove = async (id) => {
    setRemovingId(id);
    try {
      await removeFavorite(id);
    } catch (err) {
      console.error("Failed to remove favorite:", err);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] bg-gradient-to-b from-purple-50 via-white to-indigo-50 py-10 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-purple-700 mb-2">
            Your Favorites
          </h1>
          <p className="text-gray-600">
            Saved products for <span className="font-semibold">{user.name}</span>
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveCategory(tab.key)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
                  isActive
                    ? "bg-purple-600 text-white shadow"
                    : "bg-white text-gray-700 border border-purple-200 hover:bg-purple-50"
                }`}
              >
                {tab.label} ({counts[tab.key] || 0})
              </button>
            );
          })}
        </div>

        {favoritesLoading ? (
          <div className="text-center py-12 text-purple-700 font-medium">
            Loading favorites...
          </div>
        ) : filteredFavorites.length === 0 ? (
          <div className="max-w-lg mx-auto bg-white rounded-2xl shadow border border-purple-100 p-8 text-center">
            <div className="text-4xl mb-3">💜</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              {activeCategory === "all"
                ? "No favorites saved yet"
                : `No saved items in ${activeTab.label}`}
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              Tap the heart icon on any product card to save it here for quick
              comparison later.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to={activeTab.searchPath}
                className="px-5 py-2.5 rounded-full bg-purple-600 text-white font-semibold hover:bg-purple-700 transition"
              >
                {activeTab.ctaLabel}
              </Link>
              {activeCategory !== "ai" && (
                <Link
                  to="/search-page/ai"
                  className="px-5 py-2.5 rounded-full border border-purple-300 text-purple-700 font-semibold hover:bg-purple-50 transition"
                >
                  Try AI Search
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFavorites.map((fav) => (
              <div
                key={fav.id}
                className="bg-white rounded-xl shadow-md border border-purple-100 p-5 flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${
                      CATEGORY_BADGE_STYLES[fav.category] ||
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {fav.category}
                  </span>
                  {fav.scrap_from && (
                    <span className="text-xs font-medium text-gray-500">
                      {fav.scrap_from}
                    </span>
                  )}
                </div>

                <div className="flex gap-4 items-start">
                  {fav.image ? (
                    <img
                      src={fav.image}
                      alt={fav.title}
                      className="w-24 h-24 object-contain rounded shrink-0 bg-gray-50 p-1"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded bg-purple-50 flex items-center justify-center text-3xl shrink-0">
                      🛍️
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-gray-900 line-clamp-2 leading-snug">
                      {fav.title}
                    </h3>
                    {fav.price && (
                      <div className="text-lg font-bold text-emerald-700 mt-1">
                        {fav.price}
                        {fav.mrp && fav.mrp !== fav.price && (
                          <span className="text-sm text-gray-400 line-through ml-2 font-normal">
                            {fav.mrp}
                          </span>
                        )}
                      </div>
                    )}
                    {fav.meta?.ratings && (
                      <div className="text-xs text-gray-500 mt-1">
                        ★ {fav.meta.ratings}
                      </div>
                    )}
                    {fav.meta?.discount && fav.meta.discount !== "0% Off" && (
                      <div className="text-xs text-emerald-600 font-semibold mt-0.5">
                        {fav.meta.discount}
                      </div>
                    )}
                  </div>
                </div>

                {fav.meta?.whyRecommended && (
                  <p className="text-xs text-gray-600 mt-3 line-clamp-2">
                    <span className="font-semibold text-purple-700">AI note: </span>
                    {fav.meta.whyRecommended}
                  </p>
                )}

                <div className="flex items-center gap-2 mt-auto pt-4">
                  <a
                    href={fav.product_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-center bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold py-2 px-3 rounded-lg transition"
                  >
                    View Product
                  </a>
                  <button
                    type="button"
                    onClick={() => handleRemove(fav.id)}
                    disabled={removingId === fav.id}
                    className="px-3 py-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-semibold transition disabled:opacity-60"
                  >
                    {removingId === fav.id ? "..." : "Remove"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FavoritesPage;

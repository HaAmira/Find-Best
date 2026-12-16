import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const FavoriteButton = ({ item, className = "", showLabel = false }) => {
  const { user, isFavorited, toggleFavorite } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [saving, setSaving] = useState(false);

  if (!item?.product_url) return null;

  const saved = isFavorited(item.product_url);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate("/login", {
        state: {
          from: location.pathname,
          message: "Please sign in to save products to your favorites.",
        },
      });
      return;
    }

    if (saving) return;
    setSaving(true);
    try {
      const result = await toggleFavorite(item);
      if (result?.requiresAuth) {
        navigate("/login", { state: { from: location.pathname } });
      }
    } catch (err) {
      console.error("Failed to toggle favorite:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={saving}
      aria-label={saved ? "Remove from favorites" : "Save to favorites"}
      title={saved ? "Remove from favorites" : "Save to favorites"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border transition duration-200 disabled:opacity-60 ${
        saved
          ? "bg-rose-50 border-rose-300 text-rose-600 hover:bg-rose-100"
          : "bg-white border-gray-300 text-gray-500 hover:text-rose-500 hover:border-rose-300"
      } ${showLabel ? "px-3 py-1.5 text-sm font-medium" : "p-2"} ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={2}
        className="w-5 h-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
        />
      </svg>
      {showLabel && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
};

export default FavoriteButton;

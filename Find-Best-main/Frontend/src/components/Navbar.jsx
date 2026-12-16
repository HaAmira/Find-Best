import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const GITHUB_URL = "https://github.com/HaAmira/Find-Best";

const Navbar = () => {
  const { user, favorites, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const profileRef = useRef(null);

  // Close menus on route change
  useEffect(() => {
    setProfileOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close profile dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = () => {
    setProfileOpen(false);
    setMobileMenuOpen(false);
    logout();
    navigate("/");
  };

  const userInitial = (user?.name?.trim()?.[0] || "U").toUpperCase();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white/95 backdrop-blur shadow-md sticky top-0 z-40">
      <div className="container mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2">
        {/* Left: Brand Logo + Title */}
        <Link to="/" className="flex items-center gap-2 shrink-0 group">
          <h2 className="text-xl sm:text-2xl font-bold text-purple-600 tracking-wide group-hover:text-purple-800 transition">
            #FindBest
          </h2>
        </Link>

        {/* Right: Icon Navigation + Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          {/* Desktop Icon Links */}
          <div className="hidden md:flex items-center gap-2">
            {/* Categories Icon */}
            <Link
              to="/categories"
              title="Categories"
              aria-label="Categories"
              className={`p-2 rounded-full border transition ${isActive("/categories")
                  ? "bg-purple-100 border-purple-300 text-purple-700"
                  : "bg-gray-50 border-gray-200 text-gray-600 hover:text-purple-700 hover:bg-purple-50 hover:border-purple-200"
                }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.9}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
                />
              </svg>
            </Link>

            {/* AI Search Icon Pill */}
            <Link
              to="/search-page/ai"
              title="AI Search"
              aria-label="AI Search"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition ${isActive("/search-page/ai")
                  ? "bg-indigo-700 text-white shadow-sm"
                  : "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:opacity-90"
                }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
                />
              </svg>
              <span>AI</span>
            </Link>

            {/* Favorites Heart Icon + Badge (when logged in) */}
            {user && (
              <Link
                to="/favorites"
                title={`Favorites (${favorites.length})`}
                aria-label={`Favorites (${favorites.length})`}
                className={`relative p-2 rounded-full border transition ${isActive("/favorites")
                    ? "bg-rose-100 border-rose-300 text-rose-600"
                    : "bg-rose-50 border-rose-200 text-rose-500 hover:bg-rose-100 hover:text-rose-600"
                  }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill={isActive("/favorites") || favorites.length > 0 ? "currentColor" : "none"}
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
                {favorites.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center leading-none shadow">
                    {favorites.length > 99 ? "99+" : favorites.length}
                  </span>
                )}
              </Link>
            )}

            {/* Auth Icon Buttons (when logged out) */}
            {!user && (
              <>
                <Link
                  to="/login"
                  title="Login"
                  aria-label="Login"
                  className={`p-2 rounded-full border transition ${isActive("/login")
                      ? "bg-purple-100 border-purple-300 text-purple-700"
                      : "bg-gray-50 border-gray-200 text-purple-700 hover:bg-purple-50 hover:border-purple-200"
                    }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m-3-3h9m0 0l-3-3m3 3l-3 3"
                    />
                  </svg>
                </Link>

                <Link
                  to="/register"
                  title="Sign Up"
                  aria-label="Sign Up"
                  className={`p-2 rounded-full border transition ${isActive("/register")
                      ? "bg-purple-700 border-purple-700 text-white"
                      : "bg-purple-600 border-purple-600 text-white hover:bg-purple-700"
                    }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z"
                    />
                  </svg>
                </Link>
              </>
            )}

            {/* GitHub Icon Only */}
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub Repository"
              aria-label="GitHub Repository"
              className="p-1.5 rounded-full border border-gray-200 bg-gray-50 hover:bg-purple-50 hover:border-purple-200 transition"
            >
              <img
                className="h-6 w-6"
                src="/github-logo.png"
                alt="GitHub"
              />
            </a>
          </div>

          {/* Mobile Quick Favorites Heart Icon (visible < md when logged in) */}
          {user && (
            <Link
              to="/favorites"
              title={`Favorites (${favorites.length})`}
              aria-label={`Favorites (${favorites.length})`}
              className={`md:hidden relative p-1.5 rounded-full border transition ${isActive("/favorites")
                  ? "bg-rose-100 border-rose-300 text-rose-600"
                  : "bg-rose-50 border-rose-200 text-rose-500"
                }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill={favorites.length > 0 ? "currentColor" : "none"}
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
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center leading-none">
                  {favorites.length > 99 ? "99+" : favorites.length}
                </span>
              )}
            </Link>
          )}

          {/* Profile Name + Dropdown (visible across all screen sizes when logged in) */}
          {user && (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setMobileMenuOpen(false);
                }}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-purple-200 bg-purple-50 hover:bg-purple-100 pl-1 pr-2 sm:pr-3 py-1 transition max-w-[130px] sm:max-w-[190px]"
              >
                <span className="w-7 h-7 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs sm:text-sm font-bold flex items-center justify-center shrink-0">
                  {userInitial}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-purple-900 truncate">
                  {user.name}
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className={`w-4 h-4 text-purple-600 shrink-0 transition-transform duration-200 ${profileOpen ? "rotate-180" : ""
                    }`}
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-xl bg-white shadow-xl border border-purple-100 py-2 z-50"
                >
                  <div className="px-4 py-2.5 border-b border-gray-100">
                    <p className="text-sm font-bold text-gray-900 truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-500 break-all mt-0.5">
                      {user.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="w-4 h-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                      />
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mobile Menu Toggle Button (< md screens) */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-gray-700 hover:text-purple-700 hover:bg-purple-50 border border-gray-200 transition shrink-0"
          >
            {mobileMenuOpen ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Icon + Compact Drawer (< md screens) */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-purple-100 bg-purple-50/40 px-4 py-3">
          <div className="flex items-center justify-around gap-2">
            <Link
              to="/categories"
              title="Categories"
              aria-label="Categories"
              className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white border border-purple-100 text-purple-700 min-w-[64px]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.9}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
                />
              </svg>
              <span className="text-[11px] font-medium">Browse</span>
            </Link>

            <Link
              to="/search-page/ai"
              title="AI Search"
              aria-label="AI Search"
              className="flex flex-col items-center gap-1 p-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white min-w-[64px]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                />
              </svg>
              <span className="text-[11px] font-medium">AI</span>
            </Link>

            {!user && (
              <>
                <Link
                  to="/login"
                  title="Login"
                  aria-label="Login"
                  className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white border border-purple-100 text-purple-700 min-w-[64px]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m-3-3h9m0 0l-3-3m3 3l-3 3"
                    />
                  </svg>
                  <span className="text-[11px] font-medium">Login</span>
                </Link>

                <Link
                  to="/register"
                  title="Sign Up"
                  aria-label="Sign Up"
                  className="flex flex-col items-center gap-1 p-2 rounded-xl bg-purple-600 text-white min-w-[64px]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z"
                    />
                  </svg>
                  <span className="text-[11px] font-medium">Join</span>
                </Link>
              </>
            )}

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub Repository"
              aria-label="GitHub Repository"
              className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white border border-gray-200 text-gray-700 min-w-[64px]"
            >
              <img
                className="h-5 w-5"
                src="/github-logo.png"
                alt="GitHub"
              />
              <span className="text-[11px] font-medium">GitHub</span>
            </a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

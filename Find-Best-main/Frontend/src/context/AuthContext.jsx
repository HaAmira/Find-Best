import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import axios from "axios";
import { API } from "../backend.js";

const AuthContext = createContext(null);
const TOKEN_KEY = "findbest_token";

const authConfig = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_KEY))
  );
  const [favorites, setFavorites] = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setFavorites([]);
  }, []);

  const fetchFavorites = useCallback(async (activeToken) => {
    if (!activeToken) {
      setFavorites([]);
      return;
    }
    setFavoritesLoading(true);
    try {
      const { data } = await axios.get(
        `${API}/api/favorites`,
        authConfig(activeToken)
      );
      setFavorites(data.favorites || []);
    } catch (err) {
      if (err.response?.status === 401) {
        clearSession();
      }
    } finally {
      setFavoritesLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    if (!token) {
      setAuthLoading(false);
      return;
    }

    let cancelled = false;
    const restoreSession = async () => {
      setAuthLoading(true);
      try {
        const [meRes, favRes] = await Promise.all([
          axios.get(`${API}/api/auth/me`, authConfig(token)),
          axios.get(`${API}/api/favorites`, authConfig(token)),
        ]);
        if (!cancelled) {
          setUser(meRes.data.user);
          setFavorites(favRes.data.favorites || []);
        }
      } catch (err) {
        if (!cancelled && err.response?.status === 401) {
          clearSession();
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    };

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, [token, clearSession]);

  const login = async (email, password) => {
    const { data } = await axios.post(`${API}/api/auth/login`, {
      email,
      password,
    });
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    await fetchFavorites(data.token);
    return data.user;
  };

  const register = async (name, email, password) => {
    const { data } = await axios.post(`${API}/api/auth/register`, {
      name,
      email,
      password,
    });
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    setFavorites([]);
    return data.user;
  };

  const logout = () => {
    clearSession();
  };

  const favoritesByUrl = useMemo(() => {
    const map = new Map();
    for (const fav of favorites) {
      if (fav.product_url) {
        map.set(fav.product_url, fav);
      }
    }
    return map;
  }, [favorites]);

  const isFavorited = useCallback(
    (productUrl) => Boolean(productUrl && favoritesByUrl.has(productUrl)),
    [favoritesByUrl]
  );

  const toggleFavorite = async (item) => {
    if (!token || !user) {
      return { requiresAuth: true };
    }
    if (!item?.product_url) {
      return { error: "Missing product URL." };
    }

    const existing = favoritesByUrl.get(item.product_url);
    if (existing) {
      await axios.delete(
        `${API}/api/favorites/${existing.id}`,
        authConfig(token)
      );
      setFavorites((prev) => prev.filter((f) => f.id !== existing.id));
      return { saved: false };
    }

    const { data } = await axios.post(
      `${API}/api/favorites`,
      item,
      authConfig(token)
    );
    if (data.favorite) {
      setFavorites((prev) => {
        if (prev.some((f) => f.id === data.favorite.id)) return prev;
        return [data.favorite, ...prev];
      });
    }
    return { saved: true };
  };

  const removeFavorite = async (id) => {
    if (!token) return;
    await axios.delete(`${API}/api/favorites/${id}`, authConfig(token));
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  const value = {
    user,
    token,
    authLoading,
    favorites,
    favoritesLoading,
    login,
    register,
    logout,
    isFavorited,
    toggleFavorite,
    removeFavorite,
    refreshFavorites: () => fetchFavorites(token),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
};

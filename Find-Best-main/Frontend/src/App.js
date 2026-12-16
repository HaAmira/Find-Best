import Home from "./pages/Home.jsx";
import Navbar from "./components/Navbar.jsx";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Categories from "./pages/Categories.jsx";
import SmartPhoneSearchPage from "./pages/SmartPhoneSearchPage.jsx";
import "./index.css";

import MedicalSeachPage from "./pages/MedicalSeachPage.jsx";
import AISearchPage from "./pages/AISearchPage.jsx";
import ClothingSearchPage from "./pages/ClothingSearchPage.jsx";
import GrocerySearchPage from "./pages/GrocerySearchPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import FavoritesPage from "./pages/FavoritesPage.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/search-page/medical" element={<MedicalSeachPage />} />
          <Route path="/search-page/clothing" element={<ClothingSearchPage />} />
          <Route path="/search-page/grocery" element={<GrocerySearchPage />} />
          <Route path="/search-page/smartphone" element={<SmartPhoneSearchPage />} />
          <Route path="/search-page/ai" element={<AISearchPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
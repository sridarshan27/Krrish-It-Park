import { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import axios from "axios";
import Shop from "./components/Shop";
import CartCheckout from "./components/CartCheckout";
import ContactService from "./components/ContactService";
import AdminPanel from "./components/AdminPanel";
import AdminLogin from "./components/AdminLogin";
import TrackOrders from "./components/TrackOrders";

const API_BASE = "http://localhost:5000/api";

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [company, setCompany] = useState(null);
  const [adminToken, setAdminToken] = useState(localStorage.getItem("adminToken") || "");

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  async function loadProducts() {
    const res = await axios.get(`${API_BASE}/products`);
    setProducts(res.data);
  }

  useEffect(() => {
    loadProducts();
    axios.get(`${API_BASE}/company`).then((res) => setCompany(res.data));
  }, []);

  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }

  function updateCartItem(id, quantity) {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  }

  function clearCart() {
    setCart([]);
  }

  function onAdminLogin(token) {
    setAdminToken(token);
    localStorage.setItem("adminToken", token);
  }

  function adminLogout() {
    setAdminToken("");
    localStorage.removeItem("adminToken");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>{company?.name || "KRRISH IT PARK"}</h1>
          <p className="tagline">
            Computer Sales, Services, Accessories and Fast Support
          </p>
        </div>
        <nav>
          <Link to="/">Shop</Link>
          <Link to="/checkout">Cart ({cartCount})</Link>
          <Link to="/track">Track Order</Link>
          <Link to="/contact">Contact & Service</Link>
          <Link to={adminToken ? "/admin" : "/admin/login"}>Owner Admin</Link>
        </nav>
      </header>

      <Routes>
        <Route
          path="/"
          element={<Shop products={products} onAddToCart={addToCart} />}
        />
        <Route
          path="/checkout"
          element={
            <CartCheckout
              cart={cart}
              onUpdate={updateCartItem}
              onOrderPlaced={clearCart}
              apiBase={API_BASE}
            />
          }
        />
        <Route path="/track" element={<TrackOrders apiBase={API_BASE} />} />
        <Route
          path="/contact"
          element={<ContactService apiBase={API_BASE} company={company} />}
        />
        <Route
          path="/admin/login"
          element={<AdminLogin apiBase={API_BASE} onLogin={onAdminLogin} />}
        />
        <Route
          path="/admin"
          element={
            <AdminPanel
              apiBase={API_BASE}
              token={adminToken}
              onLogout={adminLogout}
              onProductsChanged={loadProducts}
            />
          }
        />
      </Routes>
    </div>
  );
}

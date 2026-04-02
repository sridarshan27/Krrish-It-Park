import { useEffect, useState } from "react";
import axios from "axios";

const emptyForm = {
  name: "",
  category: "",
  price: "",
  stock: "",
  image: "",
  description: ""
};

export default function AdminPanel({ apiBase, token, onLogout, onProductsChanged }) {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [msg, setMsg] = useState("");
  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  async function fetchProducts() {
    const res = await axios.get(`${apiBase}/products`);
    setProducts(res.data);
  }

  async function fetchAdminData() {
    if (!token) return;
    const [ordersRes, servicesRes] = await Promise.all([
      axios.get(`${apiBase}/orders`, authHeaders),
      axios.get(`${apiBase}/services`, authHeaders)
    ]);
    setOrders(ordersRes.data);
    setServices(servicesRes.data);
  }

  useEffect(() => {
    fetchProducts();
    fetchAdminData();
  }, [token]);

  async function saveProduct(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${apiBase}/products/${editingId}`, form, authHeaders);
        setMsg("Product updated.");
      } else {
        await axios.post(`${apiBase}/products`, form, authHeaders);
        setMsg("Product added.");
      }
      setForm(emptyForm);
      setEditingId("");
      fetchProducts();
      onProductsChanged();
    } catch {
      setMsg("Unable to save product.");
    }
  }

  async function removeProduct(id) {
    await axios.delete(`${apiBase}/products/${id}`, authHeaders);
    fetchProducts();
    onProductsChanged();
  }

  async function changeOrderStatus(id, status) {
    await axios.patch(`${apiBase}/orders/${id}/status`, { status }, authHeaders);
    fetchAdminData();
  }

  async function changeServiceStatus(id, status) {
    await axios.patch(`${apiBase}/services/${id}/status`, { status }, authHeaders);
    fetchAdminData();
  }

  if (!token) {
    return (
      <main className="page">
        <section className="panel">
          <h2>Admin access required</h2>
          <p>Please login from Owner Admin.</p>
        </section>
      </main>
    );
  }

  function editProduct(product) {
    setEditingId(product.id);
    setForm(product);
  }

  return (
    <main className="page split">
      <section className="panel">
        <div className="row">
          <h2>Owner Admin - Product Control</h2>
          <button onClick={onLogout}>Logout</button>
        </div>
        <form onSubmit={saveProduct} className="service-form">
          <input
            placeholder="Product name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            placeholder="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          />
          <input
            type="number"
            placeholder="Price"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Stock"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
          />
          <input
            placeholder="Image URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <button type="submit">{editingId ? "Update Product" : "Add Product"}</button>
        </form>
        {msg && <p className="message">{msg}</p>}
      </section>

      <section className="panel">
        <h2>Current Products</h2>
        {products.map((product) => (
          <div className="admin-item" key={product.id}>
            <div>
              <strong>{product.name}</strong>
              <p>
                Rs. {Number(product.price).toLocaleString()} | Stock: {product.stock}
              </p>
            </div>
            <div className="qty">
              <button onClick={() => editProduct(product)}>Edit</button>
              <button onClick={() => removeProduct(product.id)}>Delete</button>
            </div>
          </div>
        ))}
      </section>
      <section className="panel">
        <h2>Order Booking Management</h2>
        {orders.map((order) => (
          <div className="admin-item" key={order.id}>
            <div>
              <strong>{order.customer.name}</strong>
              <p>
                {order.id} | Rs. {Number(order.total).toLocaleString()}
              </p>
              <p>
                {order.status} | Payment: {order.paymentStatus}
              </p>
            </div>
            <div className="qty">
              <button onClick={() => changeOrderStatus(order.id, "Processing")}>Processing</button>
              <button onClick={() => changeOrderStatus(order.id, "Shipped")}>Shipped</button>
              <button onClick={() => changeOrderStatus(order.id, "Delivered")}>Delivered</button>
            </div>
          </div>
        ))}
      </section>
      <section className="panel">
        <h2>Service Booking Management</h2>
        {services.map((service) => (
          <div className="admin-item" key={service.id}>
            <div>
              <strong>{service.name}</strong>
              <p>
                {service.serviceType} | {service.phone}
              </p>
              <p>Status: {service.status}</p>
            </div>
            <div className="qty">
              <button onClick={() => changeServiceStatus(service.id, "In Progress")}>
                In Progress
              </button>
              <button onClick={() => changeServiceStatus(service.id, "Completed")}>
                Completed
              </button>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}

import { useState } from "react";
import axios from "axios";

export default function TrackOrders({ apiBase }) {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState("");

  async function track(e) {
    e.preventDefault();
    try {
      const res = await axios.get(`${apiBase}/orders/track/${phone}`);
      setOrders(res.data);
      setMsg(res.data.length ? "" : "No orders found.");
    } catch {
      setMsg("Unable to fetch orders.");
    }
  }

  return (
    <main className="page">
      <section className="panel">
        <h2>Track Your Order</h2>
        <form onSubmit={track} className="service-form">
          <input
            placeholder="Enter phone number used for order"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <button type="submit">Track</button>
        </form>
        {msg && <p className="message">{msg}</p>}
        {orders.map((order) => (
          <div className="admin-item" key={order.id}>
            <div>
              <strong>Order: {order.id}</strong>
              <p>Status: {order.status}</p>
              <p>Payment: {order.paymentStatus}</p>
              <p>Total: Rs. {Number(order.total).toLocaleString()}</p>
            </div>
            <a href={`${apiBase}/orders/${order.id}/invoice`} target="_blank" rel="noreferrer">
              <button>View Invoice</button>
            </a>
          </div>
        ))}
      </section>
    </main>
  );
}

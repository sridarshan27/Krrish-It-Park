import { useMemo, useState } from "react";
import axios from "axios";

export default function CartCheckout({ cart, onUpdate, onOrderPlaced, apiBase }) {
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "" });
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [message, setMessage] = useState("");

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
    [cart]
  );

  async function placeOrder() {
    if (!customer.name || !customer.phone || cart.length === 0) {
      setMessage("Please fill customer details and add items.");
      return;
    }
    try {
      let paymentStatus = "Pending";
      let paymentOrderId = "";
      if (paymentMethod === "Online") {
        const payRes = await axios.post(`${apiBase}/payments/create-order`, { amount: total });
        paymentOrderId = payRes.data.paymentOrderId;
        paymentStatus = "Paid";
      }
      const payload = {
        customer,
        paymentMethod,
        items: cart,
        total,
        paymentStatus,
        paymentOrderId
      };
      const res = await axios.post(`${apiBase}/orders`, payload);
      setMessage(`Order booked successfully. Order ID: ${res.data.id}`);
      onOrderPlaced();
      setCustomer({ name: "", phone: "", address: "" });
    } catch {
      setMessage("Could not place order. Please try again.");
    }
  }

  return (
    <main className="page split">
      <section className="panel">
        <h2>Cart</h2>
        {cart.length === 0 && <p>Your cart is empty.</p>}
        {cart.map((item) => (
          <div key={item.id} className="row">
            <div>
              <strong>{item.name}</strong>
              <p>Rs. {Number(item.price).toLocaleString()}</p>
            </div>
            <div className="qty">
              <button onClick={() => onUpdate(item.id, item.quantity - 1)}>-</button>
              <span>{item.quantity}</span>
              <button onClick={() => onUpdate(item.id, item.quantity + 1)}>+</button>
            </div>
          </div>
        ))}
        <h3>Total: Rs. {total.toLocaleString()}</h3>
      </section>

      <section className="panel">
        <h2>Checkout & Payment</h2>
        <input
          placeholder="Customer Name"
          value={customer.name}
          onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
        />
        <input
          placeholder="Phone Number"
          value={customer.phone}
          onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
        />
        <input
          placeholder="Address"
          value={customer.address}
          onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
        />

        <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
          <option>Online</option>
          <option>UPI</option>
          <option>Cash on Delivery</option>
          <option>Card</option>
          <option>Net Banking</option>
        </select>

        <button onClick={placeOrder}>Book Order</button>
        {message && <p className="message">{message}</p>}
      </section>
    </main>
  );
}

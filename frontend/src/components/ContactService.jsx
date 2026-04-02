import { useState } from "react";
import axios from "axios";

export default function ContactService({ apiBase, company }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    serviceType: "Laptop Service",
    issue: "",
    preferredDate: ""
  });
  const [msg, setMsg] = useState("");

  async function submit(e) {
    e.preventDefault();
    try {
      const res = await axios.post(`${apiBase}/services`, form);
      setMsg(`Service request submitted. Ticket ID: ${res.data.id}`);
      setForm({
        name: "",
        phone: "",
        serviceType: "Laptop Service",
        issue: "",
        preferredDate: ""
      });
    } catch {
      setMsg("Unable to submit service request.");
    }
  }

  return (
    <main className="page split">
      <section className="panel">
        <h2>Contact Details</h2>
        <p>
          <strong>{company?.name || "KRRISH IT PARK"}</strong>
        </p>
        <p>{company?.address}</p>
        <p>Phone: {company?.phone}</p>
      </section>

      <section className="panel">
        <h2>Book a Service</h2>
        <form onSubmit={submit} className="service-form">
          <input
            placeholder="Your Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            required
          />
          <select
            value={form.serviceType}
            onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
          >
            <option>Laptop Service</option>
            <option>Desktop Service</option>
            <option>Printer Service</option>
            <option>Networking Support</option>
          </select>
          <textarea
            placeholder="Issue details"
            value={form.issue}
            onChange={(e) => setForm({ ...form, issue: e.target.value })}
          />
          <input
            type="date"
            value={form.preferredDate}
            onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
          />
          <button type="submit">Book Service</button>
        </form>
        {msg && <p className="message">{msg}</p>}
      </section>
    </main>
  );
}

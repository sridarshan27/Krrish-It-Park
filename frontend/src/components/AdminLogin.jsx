import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function AdminLogin({ apiBase, onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    try {
      const res = await axios.post(`${apiBase}/admin/login`, { username, password });
      onLogin(res.data.token);
      setMsg("Login success.");
      navigate("/admin");
    } catch {
      setMsg("Invalid login.");
    }
  }

  return (
    <main className="page">
      <section className="panel narrow">
        <h2>Owner Admin Login</h2>
        <form className="service-form" onSubmit={submit}>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            required
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            type="password"
            required
          />
          <button type="submit">Login</button>
        </form>
        <p className="hint">Default: owner / owner123</p>
        {msg && <p className="message">{msg}</p>}
      </section>
    </main>
  );
}

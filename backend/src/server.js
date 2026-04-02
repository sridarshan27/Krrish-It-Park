import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { v4 as uuid } from "uuid";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Razorpay from "razorpay";
import { db, initDb } from "./db.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const JWT_SECRET = process.env.JWT_SECRET || "krrish-it-park-secret";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "owner";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "owner123";
const ADMIN_PASSWORD_HASH = bcrypt.hashSync(ADMIN_PASSWORD, 10);

const razorpay =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
      })
    : null;

app.use(cors());
app.use(express.json());

function signToken(username) {
  return jwt.sign({ role: "admin", username }, JWT_SECRET, { expiresIn: "12h" });
}

function authAdmin(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ message: "Auth token required." });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

function buildInvoiceHtml(order) {
  const rows = order.items
    .map(
      (item) =>
        `<tr><td>${item.name}</td><td>${item.quantity}</td><td>${item.price}</td><td>${
          item.quantity * item.price
        }</td></tr>`
    )
    .join("");
  return `<!doctype html><html><body><h1>KRRISH IT PARK - Invoice</h1><p>Invoice #${
    order.id
  }</p><p>Customer: ${order.customer.name}</p><p>Phone: ${
    order.customer.phone
  }</p><table border="1" cellpadding="8" cellspacing="0"><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table><h3>Grand Total: Rs. ${
    order.total
  }</h3><p>Status: ${order.status}</p><p>Date: ${new Date(
    order.createdAt
  ).toLocaleString()}</p></body></html>`;
}

app.post("/api/admin/login", async (req, res) => {
  const { username, password } = req.body;
  const usernameOk = username === ADMIN_USERNAME;
  const passwordOk = await bcrypt.compare(password || "", ADMIN_PASSWORD_HASH);
  if (!usernameOk || !passwordOk) {
    return res.status(401).json({ message: "Invalid admin credentials." });
  }
  return res.json({ token: signToken(username) });
});

app.get("/api/company", (req, res) => {
  res.json(db.data.company);
});

app.get("/api/products", (req, res) => {
  res.json(db.data.products);
});

app.post("/api/products", authAdmin, async (req, res) => {
  const { name, category, price, stock, image, description } = req.body;
  if (!name || !price) {
    return res.status(400).json({ message: "Name and price are required." });
  }
  const newProduct = {
    id: uuid(),
    name,
    category: category || "General",
    price: Number(price),
    stock: Number(stock || 0),
    image: image || "https://via.placeholder.com/600x400?text=KRRISH+IT+PARK",
    description: description || ""
  };
  db.data.products.push(newProduct);
  await db.write();
  return res.status(201).json(newProduct);
});

app.put("/api/products/:id", authAdmin, async (req, res) => {
  const index = db.data.products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Product not found." });
  }
  db.data.products[index] = {
    ...db.data.products[index],
    ...req.body,
    price: Number(req.body.price ?? db.data.products[index].price),
    stock: Number(req.body.stock ?? db.data.products[index].stock)
  };
  await db.write();
  return res.json(db.data.products[index]);
});

app.delete("/api/products/:id", authAdmin, async (req, res) => {
  const index = db.data.products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Product not found." });
  }
  const removed = db.data.products.splice(index, 1)[0];
  await db.write();
  return res.json({ message: "Product removed", product: removed });
});

app.post("/api/payments/create-order", async (req, res) => {
  const { amount } = req.body;
  if (!amount) {
    return res.status(400).json({ message: "Amount is required." });
  }
  if (!razorpay) {
    return res.json({
      provider: "mock",
      paymentOrderId: `mock_${uuid()}`,
      amount
    });
  }
  const order = await razorpay.orders.create({
    amount: Number(amount) * 100,
    currency: "INR",
    receipt: `rcpt_${Date.now()}`
  });
  return res.json({ provider: "razorpay", paymentOrderId: order.id, amount });
});

app.post("/api/orders", async (req, res) => {
  const { customer, items, paymentMethod, paymentStatus = "Pending", paymentOrderId } =
    req.body;
  if (!customer?.name || !customer?.phone || !items?.length) {
    return res
      .status(400)
      .json({ message: "Customer details and items are required." });
  }
  const orderTotal = items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );
  const order = {
    id: uuid(),
    customer,
    items,
    paymentMethod: paymentMethod || "UPI",
    paymentStatus,
    paymentOrderId: paymentOrderId || "",
    total: orderTotal,
    status: "Booked",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.data.orders.push(order);
  await db.write();
  return res.status(201).json(order);
});

app.get("/api/orders", authAdmin, (req, res) => {
  res.json(db.data.orders);
});

app.get("/api/orders/track/:phone", (req, res) => {
  const orders = db.data.orders.filter((order) => order.customer.phone === req.params.phone);
  res.json(orders);
});

app.patch("/api/orders/:id/status", authAdmin, async (req, res) => {
  const order = db.data.orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ message: "Order not found." });
  }
  order.status = req.body.status || order.status;
  order.paymentStatus = req.body.paymentStatus || order.paymentStatus;
  order.updatedAt = new Date().toISOString();
  await db.write();
  return res.json(order);
});

app.get("/api/orders/:id/invoice", (req, res) => {
  const order = db.data.orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ message: "Order not found." });
  }
  res.setHeader("Content-Type", "text/html");
  res.send(buildInvoiceHtml(order));
});

app.post("/api/services", async (req, res) => {
  const { name, phone, serviceType, issue, preferredDate } = req.body;
  if (!name || !phone || !serviceType) {
    return res
      .status(400)
      .json({ message: "Name, phone and service type are required." });
  }
  const serviceRequest = {
    id: uuid(),
    name,
    phone,
    serviceType,
    issue: issue || "",
    preferredDate: preferredDate || "",
    status: "Received",
    createdAt: new Date().toISOString()
  };
  db.data.services.push(serviceRequest);
  await db.write();
  return res.status(201).json(serviceRequest);
});

app.get("/api/services", authAdmin, (req, res) => {
  res.json(db.data.services);
});

app.patch("/api/services/:id/status", authAdmin, async (req, res) => {
  const service = db.data.services.find((s) => s.id === req.params.id);
  if (!service) {
    return res.status(404).json({ message: "Service request not found." });
  }
  service.status = req.body.status || service.status;
  await db.write();
  return res.json(service);
});

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`KRRISH IT PARK backend running on http://localhost:${PORT}`);
  });
});

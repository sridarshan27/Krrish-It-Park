import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";

const adapter = new JSONFile(new URL("../data/db.json", import.meta.url));
const defaultData = {
  company: {
    name: "KRRISH IT PARK",
    address:
      "F1,305,3rd Street Extension Kamala Store Backside,Gandhipuram, Coimbatore - 641012",
    phone: "8072622691",
    email: "support@krrishitpark.com"
  },
  products: [
    {
      id: "p1",
      name: "Gaming Desktop Pro X",
      category: "Desktop",
      price: 84999,
      stock: 8,
      image:
        "https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=800&q=80",
      description:
        "Intel i7, 16GB RAM, 1TB SSD, RTX 4060. High performance desktop for gaming and work."
    },
    {
      id: "p2",
      name: "Business Laptop Air 14",
      category: "Laptop",
      price: 62999,
      stock: 14,
      image:
        "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80",
      description:
        "Lightweight laptop with long battery backup, 12th Gen i5 processor and fast SSD."
    },
    {
      id: "p3",
      name: "Mechanical Keyboard RGB",
      category: "Accessories",
      price: 3999,
      stock: 50,
      image:
        "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80",
      description:
        "Hot-swappable mechanical keyboard with RGB lighting and durable key switches."
    }
  ],
  orders: [],
  services: []
};

const db = new Low(adapter, defaultData);

export async function initDb() {
  await db.read();
  db.data = { ...defaultData, ...(db.data || {}) };
  await db.write();
  return db;
}

export { db };

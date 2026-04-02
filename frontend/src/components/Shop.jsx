export default function Shop({ products, onAddToCart }) {
  return (
    <main className="page">
      <section className="hero">
        <h2>Modern Computers for Work, Study and Gaming</h2>
        <p>
          Buy trusted systems and accessories from KRRISH IT PARK with reliable
          local service.
        </p>
      </section>

      <section className="grid">
        {products.map((p) => (
          <article key={p.id} className="card">
            <img src={p.image} alt={p.name} />
            <div className="card-body">
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <p className="meta">
                {p.category} | Stock: {p.stock}
              </p>
              <div className="card-actions">
                <strong>Rs. {Number(p.price).toLocaleString()}</strong>
                <button onClick={() => onAddToCart(p)}>Add to Cart</button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

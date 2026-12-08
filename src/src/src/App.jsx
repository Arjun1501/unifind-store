
import React, { useMemo, useState } from "react";

const products = [
  { id: 1, name: "Everyday Shoulder Bag", category: "Bags", price: 599, old: 999, image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600" },
  { id: 2, name: "Wireless Earbuds", category: "Tech", price: 799, old: 1299, image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600" },
  { id: 3, name: "Minimal Phone Case", category: "Tech", price: 249, old: 399, image: "https://images.unsplash.com/photo-1601593346740-925612772716?w=600" },
  { id: 4, name: "Classic Perfume", category: "Beauty", price: 499, old: 799, image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600" },
  { id: 5, name: "Cute Keychain Set", category: "Accessories", price: 149, old: 249, image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600" },
  { id: 6, name: "Gold Jhumka Earrings", category: "Accessories", price: 299, old: 499, image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600" },
  { id: 7, name: "Everyday Tote", category: "Bags", price: 449, old: 699, image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600" },
  { id: 8, name: "Football Jersey", category: "Fashion", price: 699, old: 999, image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=600" }
];

const categories = ["All", "Bags", "Tech", "Beauty", "Accessories", "Fashion"];

export default function App() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);

  const filtered = useMemo(() => products.filter(p =>
    (category === "All" || p.category === category) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  ), [category, search]);

  const addToCart = (product) => {
    setCart(old => {
      const found = old.find(item => item.id === product.id);
      return found
        ? old.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item)
        : [...old, { ...product, qty: 1 }];
    });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="site">
      <div className="announcement">✨ LITTLE FINDS. BIG HAPPINESS. ✨</div>

      <header className="header">
        <a className="logo" href="#">UNI<span>FIND.</span></a>
        <nav>
          <a href="#home">Home</a>
          <a href="#shop">Shop</a>
          <a href="#categories">Categories</a>
        </nav>
        <button className="cart-button" onClick={() => setShowCart(!showCart)}>
          Bag ({cartCount})
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">THE UNIFIND EDIT</span>
            <h1>Find your<br />next favourite.</h1>
            <p>Unique finds, everyday essentials and little things you'll love.</p>
            <a className="shop-button" href="#shop">EXPLORE THE COLLECTION ↗</a>
          </div>
        </section>

        <section className="category-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="eyebrow">BROWSE YOUR VIBE</span>
              <h2>Shop by category</h2>
            </div>
          </div>
          <div className="categories">
            {categories.map(c => (
              <button
                key={c}
                className={category === c ? "category active" : "category"}
                onClick={() => {
                  setCategory(c);
                  document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
                }}
              >{c}</button>
            ))}
          </div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-heading">
            <div>
              <span className="eyebrow">HANDPICKED FOR YOU</span>
              <h2>{category === "All" ? "The latest finds." : category + " finds."}</h2>
            </div>
            <span className="product-count">{filtered.length} PRODUCTS</span>
          </div>

          <input
            className="search"
            placeholder="Search your next favourite..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <div className="product-grid">
            {filtered.map(p => (
              <article className="product" key={p.id}>
                <div className="product-image">
                  <img src={p.image} alt={p.name} loading="lazy" />
                  <span className="tag">UNIFIND PICK</span>
                </div>
                <div className="product-info">
                  <span className="product-category">{p.category}</span>
                  <h3>{p.name}</h3>
                  <div className="price">
                    ₹{p.price} <del>₹{p.old}</del>
                  </div>
                  <button className="add-button" onClick={() => addToCart(p)}>
                    ADD TO BAG +
                  </button>
                </div>
              </article>
            ))}
          </div>
          {filtered.length === 0 && <p className="empty">No finds match your search.</p>}
        </section>

        <section className="newsletter">
          <span className="eyebrow">STAY IN THE LOOP</span>
          <h2>Good finds don't wait.</h2>
          <p>Keep an eye out for new drops and exciting discoveries.</p>
        </section>
      </main>

      {showCart && (
        <div className="cart-overlay">
          <div className="cart-panel">
            <div className="cart-heading">
              <h2>Your bag ({cartCount})</h2>
              <button onClick={() => setShowCart(false)}>✕</button>
            </div>
            {cart.length === 0 ? <p>Your bag is waiting for a little something.</p> :
              cart.map(item => (
                <div className="cart-item" key={item.id}>
                  <span>{item.name} × {item.qty}</span>
                  <strong>₹{item.price * item.qty}</strong>
                </div>
              ))
            }
            <div className="cart-total">
              <strong>Total</strong><strong>₹{total}</strong>
            </div>
            <p className="cart-note">Checkout and online payments will be connected in a later step.</p>
            <button className="add-button" onClick={() => setShowCart(false)}>CONTINUE SHOPPING</button>
          </div>
        </div>
      )}

      <footer>
        <a className="logo" href="#">UNI<span>FIND.</span></a>
        <p>Discover something different. © 2026 UNIFIND.</p>
        <p>Made for the love of little finds.</p>
      </footer>
    </div>
  );
}

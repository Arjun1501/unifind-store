
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { Search, ShoppingBag, User, X, Menu, LogOut } from "lucide-react";

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showCart, setShowCart] = useState(false);

  const categories = ["All", "Accessories", "Bags", "Tech", "Fashion", "Beauty"];

  useEffect(() => {
    loadProducts();

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user ?? null)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function loadProducts() {
    setLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("active", true)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Could not load products. Please try again.");
    } else {
      setProducts(data || []);
    }
    setLoading(false);
  }

  async function signIn(event) {
    event.preventDefault();
    setMessage("Signing in...");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    setMessage(error ? error.message : "Signed in successfully!");
  }

  async function signUp(event) {
    event.preventDefault();
    setMessage("Creating account...");
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin }
    });
    setMessage(error ? error.message : "Account created! Check your email to confirm it.");
  }

  async function googleLogin() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin }
    });
    if (error) setMessage(error.message);
  }

  async function logout() {
    await supabase.auth.signOut();
    setMessage("You have signed out.");
  }

  function addToCart(product) {
    setCart(current => {
      const existing = current.find(item => item.id === product.id);
      if (existing) {
        return current.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...current, { ...product, quantity: 1 }];
    });
  }

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || product.category === category;
    return matchesSearch && matchesCategory;
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="store">
      <div className="announcement">DISCOVER SOMETHING DIFFERENT · WELCOME TO UNIFIND</div>

      <header className="header">
        <a className="logo" href="#">UNIFIND<span>.</span></a>

        <div className="header-actions">
          <button onClick={() => setShowLogin(true)} aria-label="Account">
            <User size={20} />
          </button>
          <button onClick={() => setShowCart(true)} aria-label="Shopping bag">
            <ShoppingBag size={20} />
            <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">THE UNEXPECTED FINDS</p>
          <h1>Find your<br /><em>something.</em></h1>
          <p>Unique finds. Everyday prices. A little something for everyone.</p>
          <a href="#shop" className="hero-button">EXPLORE THE COLLECTION</a>
        </div>
      </section>

      <main id="shop" className="shop">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CURATED FOR YOU</p>
            <h2>Explore our finds</h2>
          </div>
          <span>{products.length} PRODUCTS</span>
        </div>

        <div className="search-box">
          <Search size={18} />
          <input
            placeholder="Search for something..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>

        <div className="categories">
          {categories.map(item => (
            <button
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="empty">Loading your finds...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="empty">No products found yet. New finds are coming soon!</p>
        ) : (
          <div className="product-grid">
            {filteredProducts.map(product => (
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  <img
                    src={product.image_url || "https://placehold.co/600x750?text=UNIFIND"}
                    alt={product.name}
                  />
                  {product.stock <= 0 && <span className="sold-out">SOLD OUT</span>}
                </div>
                <div className="product-info">
                  <p>{product.category}</p>
                  <h3>{product.name}</h3>
                  <strong>₹{product.price}</strong>
                  <button
                    disabled={product.stock <= 0}
                    onClick={() => addToCart(product)}
                  >
                    {product.stock <= 0 ? "OUT OF STOCK" : "ADD TO BAG"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <h2>UNIFIND.</h2>
        <p>Find your something.</p>
        <p>© 2026 UNIFIND. All rights reserved.</p>
      </footer>

      {showLogin && (
        <div className="modal-backdrop" onClick={() => setShowLogin(false)}>
          <div className="modal" onClick={event => event.stopPropagation()}>
            <button className="close" onClick={() => setShowLogin(false)}><X /></button>
            <h2>{user ? "Your account" : "Welcome to UNIFIND"}</h2>
            {user ? (
              <>
                <p>{user.email}</p>
                <button className="primary" onClick={logout}>SIGN OUT <LogOut size={16} /></button>
              </>
            ) : (
              <>
                <form onSubmit={signIn}>
                  <input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} required />
                  <input type="password" placeholder="Password (at least 6 characters)" value={password} onChange={e => setPassword(e.target.value)} minLength="6" required />
                  <button className="primary" type="submit">SIGN IN</button>
                  <button className="secondary" type="button" onClick={signUp}>CREATE ACCOUNT</button>
                </form>
                <button className="google-button" onClick={googleLogin}>CONTINUE WITH GOOGLE</button>
              </>
            )}
            {message && <p className="message">{message}</p>}
          </div>
        </div>
      )}

      {showCart && (
        <div className="modal-backdrop" onClick={() => setShowCart(false)}>
          <div className="modal cart-modal" onClick={event => event.stopPropagation()}>
            <button className="close" onClick={() => setShowCart(false)}><X /></button>
            <h2>Your bag ({cart.length})</h2>
            {cart.length === 0 ? <p>Your bag is empty.</p> : (
              <>
                {cart.map(item => (
                  <div className="cart-row" key={item.id}>
                    <span>{item.name} × {item.quantity}</span>
                    <strong>₹{item.price * item.quantity}</strong>
                  </div>
                ))}
                <h3>Total: ₹{total}</h3>
                <button className="primary" onClick={() => {
                  setShowCart(false);
                  setShowLogin(true);
                  setMessage(user ? "Checkout will be connected next." : "Please sign in before checkout.");
                }}>CONTINUE</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

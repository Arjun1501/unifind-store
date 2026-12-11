
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { Search, ShoppingBag, User, X, LogOut } from "lucide-react";

export default function App() {
  const [products, setProducts] = useState([]);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [subcategory, setSubcategory] = useState("");
  const [detail, setDetail] = useState("");
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedJerseyType, setSelectedJerseyType] = useState("");

  const categories = [
    "All",
    "Phone Accessories",
    "AirPods Accessories",
    "Football Jerseys",
    "Jhumkas",
    "Keychains",
    "Perfumes",
    "Handbags",
    "Other Finds"
  ];

  const subcategoryOptions = {
    "Phone Accessories": [
      "Silicone Phone Covers",
      "Charging Cable Protectors",
      "Wireless Pods"
    ],
    "AirPods Accessories": ["AirPods Cases"],
    "Football Jerseys": ["Clubs", "Nations"],
    "Jhumkas": ["Traditional", "Mirror Work", "Pearl"],
    "Keychains": [
      "Naruto",
      "One Piece",
      "Tom & Jerry",
      "Metal Kunai",
      "Plush Character"
    ],
    "Perfumes": ["50ml", "100ml"],
    "Handbags": ["Coming Soon"]
  };

  const jerseyDetails = {
    Clubs: [
      "Barcelona",
      "Real Madrid",
      "Manchester United",
      "Manchester City",
      "Chelsea"
    ],
    Nations: ["Spain", "England", "Japan", "Portugal", "Germany"]
  };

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
      setLoading(false);
      return;
    }

    const productList = data || [];
    setProducts(productList);

    if (productList.length > 0) {
      const { data: variantData, error: variantError } = await supabase
        .from("product_variants")
        .select("*")
        .in("product_id", productList.map(product => product.id))
        .eq("active", true);

      if (variantError) {
        setMessage("Could not load product options. Please try again.");
      } else {
        setVariants(variantData || []);
      }
    } else {
      setVariants([]);
    }

    setLoading(false);
  }

  function getStoreCategory(product) {
    const name = (product.name || "").toLowerCase();
    const dbCategory = (product.category || "").toLowerCase();
    const dbSubcategory = (product.subcategory || "").toLowerCase();

    if (
      name.includes("silicone phone cover") ||
      name.includes("charging cable protector") ||
      name.includes("wireless pods") ||
      dbSubcategory === "wireless pods"
    ) {
      return "Phone Accessories";
    }

    if (name.includes("airpods case")) return "AirPods Accessories";
    if (name.includes("football jersey")) return "Football Jerseys";
    if (name.includes("jhumka")) return "Jhumkas";
    if (name.includes("keychain")) return "Keychains";

    if (
      dbCategory === "perfumes" ||
      name.includes("perfume") ||
      name.includes("eau de parfum")
    ) {
      return "Perfumes";
    }

    if (name.includes("handbag")) return "Handbags";

    return "Other Finds";
  }

  // Return the gallery images for each product.
  function getProductImages(product) {
    const teamName = product.jerseySelection?.name || product.displayName || "";

    if (
      getStoreCategory(product) === "Football Jerseys" &&
      teamName.toLowerCase() === "barcelona"
    ) {
      return [
        "/images/jerseys/barcelona/barcelona-front.png",
        "/images/jerseys/barcelona/barcelona-back.png",
        "/images/jerseys/barcelona/barcelona-crest-detail.png",
        "/images/jerseys/barcelona/barcelona-folded.png"
      ];
    }

    return [
      product.image_url || "https://placehold.co/600x750?text=UNIFIND"
    ];
  }

  function getVariantValues(variant) {
    return Object.values(variant.option_values || {})
      .map(value => String(value).toLowerCase());
  }

  function getVariantOption(variant, optionName) {
    const options = variant.option_values || {};
    const matchingEntry = Object.entries(options).find(([key]) =>
      key.toLowerCase().includes(optionName.toLowerCase())
    );

    return matchingEntry ? String(matchingEntry[1]) : "";
  }

  function variantMatchesSelection(
    product,
    variant,
    selectedDetail = detail,
    selectedSubcategory = subcategory
  ) {
    if (!selectedSubcategory) return true;

    const values = getVariantValues(variant);
    const variantText = [
      variant.variant_name || "",
      ...values
    ].join(" ").toLowerCase();

    if (category === "Football Jerseys") {
      const variantCategory = String(
        variant.option_values?.Category || ""
      );

      if (variantCategory !== selectedSubcategory) return false;

      if (selectedDetail) {
        return variantText.includes(selectedDetail.toLowerCase());
      }

      return true;
    }

    if (category === "Keychains") {
      const searchTerm = selectedSubcategory === "Metal Kunai"
        ? "kunai"
        : selectedSubcategory === "Plush Character"
          ? "character"
          : selectedSubcategory.toLowerCase();

      return variantText.includes(searchTerm);
    }

    return true;
  }

  function productMatchesSubcategory(product) {
    if (!subcategory) return true;

    const name = (product.name || "").toLowerCase();
    const productSubcategory = (
      product.subcategory || ""
    ).toLowerCase();

    if (category === "Phone Accessories") {
      return (
        name.includes(subcategory.toLowerCase()) ||
        productSubcategory === subcategory.toLowerCase()
      );
    }

    if (category === "AirPods Accessories") {
      return (
        name.includes("airpods cases") ||
        productSubcategory === subcategory.toLowerCase()
      );
    }

    if (category === "Football Jerseys") {
      return variants.some(variant =>
        variant.product_id === product.id &&
        variantMatchesSelection(product, variant)
      );
    }

    if (category === "Jhumkas") {
      return (
        productSubcategory === subcategory.toLowerCase() ||
        name.includes(subcategory.toLowerCase())
      );
    }

    if (category === "Keychains") {
      return variants.some(variant =>
        variant.product_id === product.id &&
        variantMatchesSelection(product, variant)
      );
    }

    if (category === "Perfumes") {
      return (
        productSubcategory === subcategory.toLowerCase() ||
        name.includes(subcategory.toLowerCase())
      );
    }

    if (category === "Handbags") {
      return subcategory !== "Coming Soon";
    }

    return true;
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

    setMessage(
      error
        ? error.message
        : "Account created! Check your email to confirm it."
    );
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

  function openProduct(product, jerseySelection = null) {
    const chosenDetail = jerseySelection?.name || detail;
    const chosenSubcategory = jerseySelection?.group || subcategory;

    if (jerseySelection) {
      setSubcategory(chosenSubcategory);
      setDetail(chosenDetail);
    }

    const productVariants = variants.filter(
      variant =>
        variant.product_id === product.id &&
        variantMatchesSelection(
          product,
          variant,
          chosenDetail,
          chosenSubcategory
        )
    );

    if (productVariants.length > 0) {
      setSelectedProduct(product);
      setSelectedVariant(null);
      setSelectedJerseyType("");
    } else if (product.stock > 0) {
      addToCart(product);
    } else {
      setMessage("This product is currently out of stock.");
    }
  }

  function addToCart(product, variant = null) {
    const price = variant ? variant.price : product.price;
    const stock = variant ? variant.stock : product.stock;
    const key = variant ? variant.id : product.id;

    if (stock <= 0) return;

    setCart(current => {
      const existing = current.find(item => item.cartKey === key);

      if (existing) {
        if (existing.quantity >= stock) return current;

        return current.map(item =>
          item.cartKey === key
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...current,
        {
          cartKey: key,
          id: product.id,
          variant_id: variant?.id || null,
          name: product.name,
          variant_name: variant?.variant_name || null,
          option_values: variant?.option_values || {},
          price,
          stock,
          quantity: 1
        }
      ];
    });

    setSelectedProduct(null);
    setSelectedVariant(null);
    setSelectedJerseyType("");
  }

  function updateQuantity(cartKey, change) {
    setCart(current =>
      current
        .map(item => {
          if (item.cartKey !== cartKey) return item;

          const quantity = item.quantity + change;

          if (quantity <= 0) return null;
          if (quantity > item.stock) return item;

          return { ...item, quantity };
        })
        .filter(Boolean)
    );
  }

  const filteredProducts = products.filter(product => {
    const matchesSearch = (product.name || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" ||
      getStoreCategory(product) === category;

    return (
      matchesSearch &&
      matchesCategory &&
      productMatchesSubcategory(product)
    );
  });

  // Turn the single jersey product into separate team cards.
  const jerseyCardGroups =
    category === "Football Jerseys"
      ? subcategory === "Clubs" || subcategory === "Nations"
        ? [subcategory]
        : ["Clubs", "Nations"]
      : [];

  const jerseyCards = jerseyCardGroups.flatMap(group => {
    const names = detail && subcategory === group
      ? [detail]
      : jerseyDetails[group];

    return names.map(name => ({ group, name }));
  });

  const displayProducts =
    category === "Football Jerseys"
      ? filteredProducts.flatMap(product =>
          jerseyCards
            .filter(card =>
              variants.some(variant =>
                variant.product_id === product.id &&
                variantMatchesSelection(
                  product,
                  variant,
                  card.name,
                  card.group
                )
              )
            )
            .filter(card =>
              !search ||
              card.name.toLowerCase().includes(search.toLowerCase()) ||
              product.name.toLowerCase().includes(search.toLowerCase())
            )
            .map(card => ({
              ...product,
              displayName: card.name,
              jerseySelection: card,
              displayKey: `${product.id}-${card.group}-${card.name}`
            }))
        )
      : filteredProducts.map(product => ({
          ...product,
          displayName: product.name,
          jerseySelection: null,
          displayKey: product.id
        }));

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  function formatOptions(values) {
    if (!values || typeof values !== "object") return "";

    return Object.entries(values)
      .map(([key, value]) => `${key}: ${value}`)
      .join(" · ");
  }

  function selectCategory(item) {
    setCategory(item);
    setSubcategory("");
    setDetail("");
  }

  function selectSubcategory(item) {
    setSubcategory(item);
    setDetail("");
  }

  const selectedProductVariants = selectedProduct
    ? variants.filter(variant =>
        variant.product_id === selectedProduct.id &&
        variantMatchesSelection(selectedProduct, variant)
      )
    : [];

  const jerseyTypeOptions = [
    ...new Set(
      selectedProductVariants
        .map(variant => getVariantOption(variant, "type"))
        .filter(Boolean)
    )
  ];

  const selectedJerseyVariants = selectedProductVariants.filter(
    variant =>
      getVariantOption(variant, "type") === selectedJerseyType
  );

  const showJerseySelector =
    category === "Football Jerseys" &&
    Boolean(detail) &&
    jerseyTypeOptions.length > 0;

  return (
    <div className="store">
      <div className="announcement">
        DISCOVER SOMETHING DIFFERENT · WELCOME TO UNIFIND
      </div>

      <header className="header">
        <a className="logo" href="#">UNIFIND<span>.</span></a>

        <div className="header-actions">
          <button onClick={() => setShowLogin(true)} aria-label="Account">
            <User size={20} />
          </button>

          <button onClick={() => setShowCart(true)} aria-label="Shopping bag">
            <ShoppingBag size={20} />
            <span>{cartCount}</span>
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">THE UNEXPECTED FINDS</p>
          <h1>Find your<br /><em>something.</em></h1>
          <p>Unique finds. Everyday prices. A little something for everyone.</p>
          <a href="#shop" className="hero-button">
            EXPLORE THE COLLECTION
          </a>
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
              onClick={() => selectCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {category !== "All" && subcategoryOptions[category] && (
          <div className="categories subcategories">
            {subcategoryOptions[category].map(item => (
              <button
                key={item}
                className={subcategory === item ? "active" : ""}
                onClick={() => selectSubcategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        )}

        {category === "Football Jerseys" &&
          (subcategory === "Clubs" || subcategory === "Nations") && (
          <div className="categories subcategories">
            {jerseyDetails[subcategory].map(item => (
              <button
                key={item}
                className={detail === item ? "active" : ""}
                onClick={() => setDetail(item)}
              >
                {item}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <p className="empty">Loading your finds...</p>
        ) : displayProducts.length === 0 ? (
          <p className="empty">
            {category === "Handbags"
              ? "Handbags are coming soon. Stay tuned!"
              : "No products found yet. New finds are coming soon!"}
          </p>
        ) : (
          <div className="product-grid">
            {displayProducts.map(product => {
              const productVariants = product.jerseySelection
                ? variants.filter(variant =>
                    variant.product_id === product.id &&
                    variantMatchesSelection(
                      product,
                      variant,
                      product.jerseySelection.name,
                      product.jerseySelection.group
                    )
                  )
                : variants.filter(variant =>
                    variant.product_id === product.id &&
                    variantMatchesSelection(product, variant)
                  );

              const hasVariants = productVariants.length > 0;

              const availableStock = hasVariants
                ? productVariants.reduce(
                    (sum, variant) => sum + Math.max(0, variant.stock),
                    0
                  )
                : product.stock;

              const startingPrice = hasVariants
                ? Math.min(...productVariants.map(variant => Number(variant.price)))
                : Number(product.price);

              const productImages = getProductImages(product);

              return (
                <article className="product-card" key={product.displayKey}>
                  <div className="product-image">
                    {productImages.length > 1 ? (
                      <div
                        className="product-image-gallery"
                        aria-label={`${product.displayName} image gallery`}
                        style={{
                          display: "flex",
                          width: "100%",
                          height: "280px",
                          overflowX: "auto",
                          overflowY: "hidden",
                          scrollSnapType: "x mandatory",
                          WebkitOverflowScrolling: "touch",
                          scrollbarWidth: "none"
                        }}
                      >
                        {productImages.map((image, index) => (
                          <div
                            key={image}
                            style={{
                              flex: "0 0 100%",
                              width: "100%",
                              height: "100%",
                              scrollSnapAlign: "start"
                            }}
                          >
                            <img
                              src={image}
                              alt={`${product.displayName} view ${index + 1}`}
                              loading="lazy"
                              style={{
                                display: "block",
                                width: "100%",
                                height: "100%",
                                objectFit: "cover"
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <img
                        src={productImages[0]}
                        alt={product.displayName}
                        loading="lazy"
                      />
                    )}

                    {productImages.length > 1 && (
                      <span
                        style={{
                          position: "absolute",
                          right: "10px",
                          bottom: "10px",
                          background: "rgba(0,0,0,0.65)",
                          color: "#fff",
                          fontSize: "10px",
                          padding: "5px 8px",
                          borderRadius: "20px",
                          pointerEvents: "none"
                        }}
                      >
                        SWIPE FOR MORE · {productImages.length} PHOTOS
                      </span>
                    )}

                    {availableStock <= 0 && (
                      <span className="sold-out">SOLD OUT</span>
                    )}
                  </div>

                  <div className="product-info">
                    <p>
                      {product.jerseySelection
                        ? product.jerseySelection.group
                        : getStoreCategory(product)}
                    </p>

                    <h3>{product.displayName}</h3>

                    <strong>
                      {product.jerseySelection
                        ? `From ₹${startingPrice}`
                        : `₹${product.price}`}
                    </strong>

                    <button
                      onClick={() => openProduct(product, product.jerseySelection)}
                    >
                      {availableStock <= 0
                        ? hasVariants
                          ? "VIEW OPTIONS"
                          : "SOLD OUT"
                        : hasVariants
                          ? "SELECT OPTIONS"
                          : "ADD TO BAG"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <footer className="footer">
        <h2>UNIFIND.</h2>
        <p>Find your something.</p>
        <p>© 2026 UNIFIND. All rights reserved.</p>
      </footer>

      {selectedProduct && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setSelectedProduct(null);
            setSelectedVariant(null);
            setSelectedJerseyType("");
          }}
        >
          <div
            className="modal variant-modal"
            onClick={event => event.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => {
                setSelectedProduct(null);
                setSelectedVariant(null);
                setSelectedJerseyType("");
              }}
            >
              <X />
            </button>

            <p className="eyebrow">CHOOSE YOUR OPTION</p>

            <h2>
              {category === "Football Jerseys" && detail
                ? `${detail} Jerseys`
                : selectedProduct.name}
            </h2>

            {showJerseySelector ? (
              <>
                <p className="eyebrow">1. SELECT JERSEY TYPE</p>

                <div className="categories subcategories">
                  {jerseyTypeOptions.map(type => (
                    <button
                      key={type}
                      className={selectedJerseyType === type ? "active" : ""}
                      onClick={() => {
                        setSelectedJerseyType(type);
                        setSelectedVariant(null);
                      }}
                    >
                      {type}
                      {type.toLowerCase().includes("normal")
                        ? " · ₹449"
                        : type.toLowerCase().includes("embroidered")
                          ? " · ₹649"
                          : ""}
                    </button>
                  ))}
                </div>

                {selectedJerseyType && (
                  <>
                    <p className="eyebrow">2. SELECT SIZE</p>

                    <div className="variant-list">
                      {selectedJerseyVariants.map(variant => {
                        const size = getVariantOption(variant, "size");

                        return (
                          <button
                            key={variant.id}
                            className={`variant-option ${
                              selectedVariant?.id === variant.id ? "selected" : ""
                            }`}
                            disabled={variant.stock <= 0}
                            onClick={() => setSelectedVariant(variant)}
                          >
                            <span>
                              <strong>{size || variant.variant_name}</strong>
                              <small>
                                {variant.stock > 0
                                  ? `${variant.stock} available`
                                  : "Out of stock"}
                              </small>
                            </span>

                            <strong>₹{variant.price}</strong>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="variant-list">
                {selectedProductVariants.map(variant => (
                  <button
                    key={variant.id}
                    className={`variant-option ${
                      selectedVariant?.id === variant.id ? "selected" : ""
                    }`}
                    disabled={variant.stock <= 0}
                    onClick={() => setSelectedVariant(variant)}
                  >
                    <span>
                      <strong>{variant.variant_name}</strong>

                      {formatOptions(variant.option_values) && (
                        <small>{formatOptions(variant.option_values)}</small>
                      )}

                      <small>
                        {variant.stock > 0
                          ? `${variant.stock} available`
                          : "Out of stock"}
                      </small>
                    </span>

                    <strong>₹{variant.price}</strong>
                  </button>
                ))}
              </div>
            )}

            {selectedVariant && (
              <p className="selected-price">
                Selected price: ₹{selectedVariant.price}
              </p>
            )}

            <button
              className="primary"
              disabled={!selectedVariant || selectedVariant.stock <= 0}
              onClick={() => addToCart(selectedProduct, selectedVariant)}
            >
              ADD TO BAG
            </button>
          </div>
        </div>
      )}

      {showLogin && (
        <div className="modal-backdrop" onClick={() => setShowLogin(false)}>
          <div className="modal" onClick={event => event.stopPropagation()}>
            <button className="close" onClick={() => setShowLogin(false)}>
              <X />
            </button>

            <h2>{user ? "Your account" : "Welcome to UNIFIND"}</h2>

            {user ? (
              <>
                <p>{user.email}</p>
                <button className="primary" onClick={logout}>
                  SIGN OUT <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <form onSubmit={signIn}>
                  <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                    required
                  />

                  <input
                    type="password"
                    placeholder="Password (at least 6 characters)"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    minLength="6"
                    required
                  />

                  <button className="primary" type="submit">SIGN IN</button>

                  <button className="secondary" type="button" onClick={signUp}>
                    CREATE ACCOUNT
                  </button>
                </form>

                <button className="google-button" onClick={googleLogin}>
                  CONTINUE WITH GOOGLE
                </button>
              </>
            )}

            {message && <p className="message">{message}</p>}
          </div>
        </div>
      )}

      {showCart && (
        <div className="modal-backdrop" onClick={() => setShowCart(false)}>
          <div
            className="modal cart-modal"
            onClick={event => event.stopPropagation()}
          >
            <button className="close" onClick={() => setShowCart(false)}>
              <X />
            </button>

            <h2>Your bag ({cartCount})</h2>

            {cart.length === 0 ? (
              <p>Your bag is empty.</p>
            ) : (
              <>
                {cart.map(item => (
                  <div className="cart-row" key={item.cartKey}>
                    <div className="cart-item-details">
                      <span>{item.name}</span>

                      {item.variant_name && (
                        <small>{item.variant_name}</small>
                      )}

                      {formatOptions(item.option_values) && (
                        <small>{formatOptions(item.option_values)}</small>
                      )}

                      <div className="quantity-controls">
                        <button onClick={() => updateQuantity(item.cartKey, -1)}>
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          disabled={item.quantity >= item.stock}
                          onClick={() => updateQuantity(item.cartKey, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <strong>₹{item.price * item.quantity}</strong>
                  </div>
                ))}

                <h3>Total: ₹{total}</h3>

                <button
                  className="primary"
                  onClick={() => {
                    setShowCart(false);
                    setShowLogin(true);
                    setMessage(
                      user
                        ? "Payment and checkout will be connected next."
                        : "Please sign in before checkout."
                    );
                  }}
                >
                  CONTINUE
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

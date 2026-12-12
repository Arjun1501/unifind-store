
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import {
  Search,
  ShoppingBag,
  User,
  X,
  LogOut,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus
} from "lucide-react";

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
  const [detailProduct, setDetailProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedJerseyType, setSelectedJerseyType] = useState("");
  const [productQuantity, setProductQuantity] = useState(1);
  const [galleryIndex, setGalleryIndex] = useState(0);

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
    Jhumkas: ["Traditional", "Mirror Work", "Pearl"],
    Keychains: [
      "Naruto",
      "One Piece",
      "Tom & Jerry",
      "Metal Kunai",
      "Plush Character"
    ],
    Perfumes: ["50ml", "100ml"],
    Handbags: ["Coming Soon"]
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
    ) return "Phone Accessories";

    if (name.includes("airpods case")) return "AirPods Accessories";
    if (name.includes("football jersey")) return "Football Jerseys";
    if (name.includes("jhumka")) return "Jhumkas";
    if (name.includes("keychain")) return "Keychains";

    if (
      dbCategory === "perfumes" ||
      name.includes("perfume") ||
      name.includes("eau de parfum")
    ) return "Perfumes";

    if (name.includes("handbag")) return "Handbags";

    return "Other Finds";
  }

  // CLUB JERSEY IMAGE GALLERIES
  function getProductImages(product) {
    const teamName = (
      product.jerseySelection?.name ||
      product.displayName ||
      ""
    ).trim().toLowerCase();

    const jerseyImageFolders = {
      "barcelona": "barcelona",
      "real madrid": "real-madrid",
      "manchester united": "manchester-united",
      "manchester city": "manchester-city",
      "chelsea": "chelsea"
    };

    const folder = jerseyImageFolders[teamName];

    if (
      getStoreCategory(product) === "Football Jerseys" &&
      folder
    ) {
      const prefix = `/images/jerseys/${folder}/${folder}`;

      return [
        `${prefix}-front.png`,
        `${prefix}-back.png`,
        `${prefix}-crest-detail.png`,
        folder === "barcelona"
          ? `${prefix}-folded.png`
          : `${prefix}-collar-detail.png`
      ];
    }

    return [
      product.image_url ||
      "https://placehold.co/600x750?text=UNIFIND"
    ];
  }

  function getProductDescription(product) {
    const category = getStoreCategory(product);
    const name = (
      product.displayName || product.name || ""
    ).toLowerCase();

    if (category === "Football Jerseys") {
      return `Show your support for ${product.displayName || "your team"}. Choose your preferred jersey type and size before ordering.`;
    }

    if (category === "Phone Accessories") {
      if (name.includes("silicone phone cover")) {
        return "Find a phone cover that matches your style. Select your phone model and preferred colour.";
      }

      if (name.includes("charging cable protector")) {
        return "A handy accessory to add to your everyday phone setup.";
      }

      if (name.includes("wireless pods")) {
        return "Discover a convenient wireless audio accessory for everyday use.";
      }
    }

    if (category === "AirPods Accessories") {
      return "Give your AirPods a personal touch with a stylish protective case.";
    }

    if (category === "Keychains") {
      return "Add a little personality to your keys, bag, or everyday accessories.";
    }

    if (category === "Jhumkas") {
      return "Explore stylish earrings for everyday outfits and special occasions.";
    }

    if (category === "Perfumes") {
      return "Explore our brand-inspired fragrance collection and choose the size that suits you.";
    }

    return "Discover something different with this curated UNIFIND find.";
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

    if (getStoreCategory(product) === "Football Jerseys") {
      const variantCategory = String(
        variant.option_values?.Category || ""
      );

      if (variantCategory !== selectedSubcategory) return false;

      if (selectedDetail) {
        return variantText.includes(selectedDetail.toLowerCase());
      }

      return true;
    }

    if (getStoreCategory(product) === "Keychains") {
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

  function openProduct(product) {
    const chosenDetail = product.jerseySelection?.name || detail;
    const chosenSubcategory =
      product.jerseySelection?.group || subcategory;

    if (product.jerseySelection) {
      setSubcategory(chosenSubcategory);
      setDetail(chosenDetail);
    }

    setSelectedProduct(product);
    setDetailProduct(product);
    setSelectedVariant(null);
    setSelectedJerseyType("");
    setProductQuantity(1);
    setGalleryIndex(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeProductPage() {
    setDetailProduct(null);
    setSelectedProduct(null);
    setSelectedVariant(null);
    setSelectedJerseyType("");
    setProductQuantity(1);
    setGalleryIndex(0);
  }

  function addToCart(product, variant = null, quantity = 1) {
    const price = Number(variant ? variant.price : product.price);
    const stock = Number(variant ? variant.stock : product.stock);
    const key = variant ? variant.id : product.id;

    if (stock <= 0 || quantity > stock) {
      setMessage("Sorry, this quantity is not available.");
      return false;
    }

    setCart(current => {
      const existing = current.find(item => item.cartKey === key);

      if (existing) {
        if (existing.quantity + quantity > stock) {
          setMessage("You have reached the available stock limit.");
          return current;
        }

        return current.map(item =>
          item.cartKey === key
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [
        ...current,
        {
          cartKey: key,
          id: product.id,
          variant_id: variant?.id || null,
          name: product.displayName || product.name,
          variant_name: variant?.variant_name || null,
          option_values: variant?.option_values || {},
          price,
          stock,
          quantity
        }
      ];
    });

    return true;
  }

  function handleAddToBag() {
    if (selectedProductVariants.length > 0 && !selectedVariant) {
      setMessage("Please select your product options first.");
      return;
    }

    const success = addToCart(
      selectedProduct,
      selectedVariant,
      productQuantity
    );

    if (success) {
      closeProductPage();
      setMessage("Added to your bag!");
    }
  }

  function handleBuyNow() {
    if (selectedProductVariants.length > 0 && !selectedVariant) {
      setMessage("Please select your product options first.");
      return;
    }

    const success = addToCart(
      selectedProduct,
      selectedVariant,
      productQuantity
    );

    if (success) {
      closeProductPage();
      setShowCart(true);
    }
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

  const selectedProductVariants = selectedProduct
    ? variants.filter(variant =>
        variant.product_id === selectedProduct.id &&
        variantMatchesSelection(
          selectedProduct,
          variant,
          selectedProduct.jerseySelection?.name || detail,
          selectedProduct.jerseySelection?.group || subcategory
        )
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
    selectedProduct &&
    getStoreCategory(selectedProduct) === "Football Jerseys" &&
    Boolean(selectedProduct.jerseySelection?.name || detail) &&
    jerseyTypeOptions.length > 0;

  const selectedPrice = selectedVariant
    ? Number(selectedVariant.price)
    : selectedProductVariants.length > 0
      ? Math.min(...selectedProductVariants.map(v => Number(v.price)))
      : Number(selectedProduct?.price || 0);

  const selectedStock = selectedVariant
    ? Number(selectedVariant.stock)
    : selectedProductVariants.length > 0
      ? selectedProductVariants.reduce(
          (sum, variant) => sum + Math.max(0, Number(variant.stock)),
          0
        )
      : Number(selectedProduct?.stock || 0);

  const canPurchase =
    selectedProductVariants.length > 0
      ? Boolean(selectedVariant && selectedVariant.stock > 0)
      : Number(selectedProduct?.stock || 0) > 0;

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
    closeProductPage();
    setCategory(item);
    setSubcategory("");
    setDetail("");
  }

  function selectSubcategory(item) {
    setSubcategory(item);
    setDetail("");
  }

  const detailImages = detailProduct
    ? getProductImages(detailProduct)
    : [];

  function changeGallery(direction) {
    setGalleryIndex(current => {
      const next = current + direction;

      if (next < 0) return detailImages.length - 1;
      if (next >= detailImages.length) return 0;

      return next;
    });
  }

  return (
    <div className="store">
      <div className="announcement">
        DISCOVER SOMETHING DIFFERENT · WELCOME TO UNIFIND
      </div>

      <header className="header">
        <a
          className="logo"
          href="#shop"
          onClick={closeProductPage}
        >
          UNIFIND<span>.</span>
        </a>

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

      {detailProduct ? (
        <main
          className="product-detail-page"
          style={{
            maxWidth: "1150px",
            margin: "0 auto",
            padding: "22px 16px 60px"
          }}
        >
          <button
            onClick={closeProductPage}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              border: "none",
              background: "transparent",
              padding: "10px 0 22px",
              cursor: "pointer",
              fontSize: "14px"
            }}
          >
            <ArrowLeft size={19} /> Back to shopping
          </button>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
              gap: "30px",
              alignItems: "start"
            }}
          >
            <div>
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  background: "#f5f3f0",
                  borderRadius: "12px",
                  overflow: "hidden"
                }}
              >
                <img
                  src={detailImages[galleryIndex]}
                  alt={`${detailProduct.displayName} photo ${galleryIndex + 1}`}
                  style={{
                    display: "block",
                    width: "100%",
                    aspectRatio: "4 / 5",
                    objectFit: "cover"
                  }}
                />

                {detailImages.length > 1 && (
                  <>
                    <button
                      onClick={() => changeGallery(-1)}
                      aria-label="Previous photo"
                      style={{
                        position: "absolute",
                        left: "10px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        border: "none",
                        borderRadius: "50%",
                        background: "white",
                        width: "38px",
                        height: "38px",
                        cursor: "pointer"
                      }}
                    >
                      <ChevronLeft />
                    </button>

                    <button
                      onClick={() => changeGallery(1)}
                      aria-label="Next photo"
                      style={{
                        position: "absolute",
                        right: "10px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        border: "none",
                        borderRadius: "50%",
                        background: "white",
                        width: "38px",
                        height: "38px",
                        cursor: "pointer"
                      }}
                    >
                      <ChevronRight />
                    </button>
                  </>
                )}
              </div>

              {detailImages.length > 1 && (
                <div
                  style={{
                    display: "flex",
                    gap: "9px",
                    overflowX: "auto",
                    padding: "12px 0"
                  }}
                >
                  {detailImages.map((image, index) => (
                    <button
                      key={image}
                      onClick={() => setGalleryIndex(index)}
                      style={{
                        flex: "0 0 68px",
                        padding: "2px",
                        border: galleryIndex === index
                          ? "2px solid #222"
                          : "1px solid #ddd",
                        borderRadius: "7px",
                        background: "white",
                        overflow: "hidden",
                        cursor: "pointer"
                      }}
                    >
                      <img
                        src={image}
                        alt={`Thumbnail ${index + 1}`}
                        style={{
                          display: "block",
                          width: "100%",
                          aspectRatio: "1",
                          objectFit: "cover"
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ padding: "5px 0" }}>
              <p className="eyebrow">
                {detailProduct.jerseySelection
                  ? "FOOTBALL JERSEYS"
                  : getStoreCategory(detailProduct)}
              </p>

              <h1
                style={{
                  fontSize: "clamp(26px, 5vw, 36px)",
                  lineHeight: 1.2,
                  margin: "8px 0 12px"
                }}
              >
                {detailProduct.displayName}
              </h1>

              <h2 style={{ fontSize: "25px", margin: "12px 0" }}>
                {selectedProductVariants.length > 0
                  ? `From ₹${selectedPrice}`
                  : `₹${selectedPrice}`}
              </h2>

              <div style={{
                background: "#f7f6f3",
                padding: "16px",
                borderRadius: "9px",
                margin: "16px 0"
              }}>
                <p style={{ fontWeight: 700, margin: "0 0 8px" }}>
                  Product availability
                </p>

                <p style={{
                  fontSize: "14px",
                  margin: 0,
                  color: "#555"
                }}>
                  {selectedProductVariants.length > 0
                    ? selectedVariant
                      ? selectedVariant.stock > 0
                        ? `${selectedVariant.stock} available`
                        : "Currently out of stock"
                      : "Select your options to check availability"
                    : selectedStock > 0
                      ? `${selectedStock} available`
                      : "Currently out of stock"}
                </p>
              </div>

              <div style={{ margin: "20px 0" }}>
                <h3 style={{
                  fontSize: "17px",
                  marginBottom: "9px"
                }}>
                  Product Description
                </h3>

                <p style={{
                  fontSize: "14px",
                  lineHeight: 1.7,
                  color: "#666",
                  margin: 0
                }}>
                  {getProductDescription(detailProduct)}
                </p>
              </div>

              <div style={{
                border: "1px solid #e5e5e5",
                borderRadius: "9px",
                padding: "15px",
                margin: "18px 0"
              }}>
                <p style={{
                  fontWeight: 700,
                  margin: "0 0 7px"
                }}>
                  <span style={{ marginRight: "7px" }}>🚚</span>
                  Delivery Information
                </p>

                <p style={{
                  fontSize: "13px",
                  color: "#777",
                  lineHeight: 1.6,
                  margin: 0
                }}>
                  Delivery availability and estimated arrival will be confirmed before your order is placed.
                </p>
              </div>

              <hr style={{
                border: 0,
                borderTop: "1px solid #e5e5e5",
                margin: "22px 0"
              }} />

              {showJerseySelector ? (
                <>
                  <p className="eyebrow">SELECT JERSEY TYPE</p>

                  <div style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "9px",
                    margin: "12px 0 22px"
                  }}>
                    {jerseyTypeOptions.map(type => (
                      <button
                        key={type}
                        onClick={() => {
                          setSelectedJerseyType(type);
                          setSelectedVariant(null);
                        }}
                        style={{
                          padding: "12px 15px",
                          border: selectedJerseyType === type
                            ? "2px solid #222"
                            : "1px solid #ccc",
                          borderRadius: "7px",
                          background: selectedJerseyType === type
                            ? "#f2f2f2"
                            : "white",
                          cursor: "pointer"
                        }}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  {selectedJerseyType && (
                    <>
                      <p className="eyebrow">SELECT SIZE</p>

                      <div style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "9px",
                        margin: "12px 0 22px"
                      }}>
                        {selectedJerseyVariants.map(variant => {
                          const size = getVariantOption(variant, "size");

                          return (
                            <button
                              key={variant.id}
                              disabled={variant.stock <= 0}
                              onClick={() => setSelectedVariant(variant)}
                              style={{
                                minWidth: "55px",
                                padding: "12px",
                                border: selectedVariant?.id === variant.id
                                  ? "2px solid #222"
                                  : "1px solid #ccc",
                                borderRadius: "7px",
                                background: selectedVariant?.id === variant.id
                                  ? "#f2f2f2"
                                  : "white",
                                opacity: variant.stock <= 0 ? 0.4 : 1,
                                cursor: variant.stock <= 0
                                  ? "not-allowed"
                                  : "pointer"
                              }}
                            >
                              {size || variant.variant_name}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </>
              ) : selectedProductVariants.length > 0 ? (
                <>
                  <p className="eyebrow">SELECT YOUR OPTION</p>

                  <div style={{
                    display: "grid",
                    gap: "9px",
                    margin: "12px 0 22px"
                  }}>
                    {selectedProductVariants.map(variant => (
                      <button
                        key={variant.id}
                        disabled={variant.stock <= 0}
                        onClick={() => setSelectedVariant(variant)}
                        style={{
                          padding: "13px",
                          border: selectedVariant?.id === variant.id
                            ? "2px solid #222"
                            : "1px solid #ddd",
                          borderRadius: "7px",
                          background: selectedVariant?.id === variant.id
                            ? "#f2f2f2"
                            : "white",
                          display: "flex",
                          justifyContent: "space-between",
                          textAlign: "left",
                          opacity: variant.stock <= 0 ? 0.5 : 1,
                          cursor: variant.stock <= 0
                            ? "not-allowed"
                            : "pointer"
                        }}
                      >
                        <span>
                          <strong>{variant.variant_name}</strong>
                          <br />
                          <small>{formatOptions(variant.option_values)}</small>
                          <br />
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
                </>
              ) : null}

              <p style={{
                fontWeight: 600,
                marginBottom: "10px"
              }}>
                Quantity
              </p>

              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "18px",
                marginBottom: "22px"
              }}>
                <button
                  onClick={() => setProductQuantity(q => Math.max(1, q - 1))}
                  disabled={productQuantity <= 1}
                  style={{
                    width: "38px",
                    height: "38px",
                    border: "1px solid #ddd",
                    background: "white",
                    borderRadius: "6px"
                  }}
                >
                  <Minus size={16} />
                </button>

                <strong>{productQuantity}</strong>

                <button
                  onClick={() => setProductQuantity(q => q + 1)}
                  disabled={!canPurchase || productQuantity >= selectedStock}
                  style={{
                    width: "38px",
                    height: "38px",
                    border: "1px solid #ddd",
                    background: "white",
                    borderRadius: "6px"
                  }}
                >
                  <Plus size={16} />
                </button>
              </div>

              <p style={{
                fontSize: "18px",
                fontWeight: 700,
                marginBottom: "18px"
              }}>
                Total: ₹{selectedPrice * productQuantity}
              </p>

              <button
                className="primary"
                disabled={!canPurchase || productQuantity > selectedStock}
                onClick={handleAddToBag}
                style={{
                  width: "100%",
                  marginBottom: "10px",
                  opacity: canPurchase ? 1 : 0.5
                }}
              >
                ADD TO BAG
              </button>

              <button
                disabled={!canPurchase || productQuantity > selectedStock}
                onClick={handleBuyNow}
                style={{
                  width: "100%",
                  padding: "14px",
                  border: "1px solid #222",
                  borderRadius: "6px",
                  background: "#222",
                  color: "white",
                  fontWeight: 700,
                  cursor: canPurchase ? "pointer" : "not-allowed",
                  opacity: canPurchase ? 1 : 0.5
                }}
              >
                BUY NOW
              </button>

              <p style={{
                fontSize: "12px",
                color: "#777",
                marginTop: "16px"
              }}>
                Product availability is subject to stock.
              </p>
            </div>
          </div>
        </main>
      ) : (
        <>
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
                    <article
                      className="product-card"
                      key={product.displayKey}
                      onClick={() => openProduct(product)}
                      onKeyDown={event => {
                        if (event.key === "Enter") openProduct(product);
                      }}
                      role="button"
                      tabIndex={0}
                      style={{ cursor: "pointer" }}
                    >
                      <div
                        className="product-image"
                        onClick={event => event.stopPropagation()}
                      >
                        {productImages.length > 1 ? (
                          <div
                            className="product-image-gallery"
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
                          <span style={{
                            position: "absolute",
                            right: "10px",
                            bottom: "10px",
                            background: "rgba(0,0,0,0.65)",
                            color: "#fff",
                            fontSize: "10px",
                            padding: "5px 8px",
                            borderRadius: "20px",
                            pointerEvents: "none"
                          }}>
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
                          onClick={event => {
                            event.stopPropagation();
                            openProduct(product);
                          }}
                        >
                          {availableStock <= 0
                            ? hasVariants
                              ? "VIEW OPTIONS"
                              : "SOLD OUT"
                            : hasVariants
                              ? "SELECT OPTIONS"
                              : "VIEW PRODUCT"}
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
        </>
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

                  <button className="primary" type="submit">
                    SIGN IN
                  </button>

                  <button
                    className="secondary"
                    type="button"
                    onClick={signUp}
                  >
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

      {message && !showLogin && (
        <div style={{
          position: "fixed",
          bottom: "18px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 1000,
          background: "#222",
          color: "white",
          padding: "12px 18px",
          borderRadius: "8px",
          fontSize: "13px",
          maxWidth: "90%",
          textAlign: "center"
        }}>
          {message}
          <button
            onClick={() => setMessage("")}
            style={{
              marginLeft: "12px",
              background: "transparent",
              color: "white",
              border: "none",
              cursor: "pointer"
            }}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

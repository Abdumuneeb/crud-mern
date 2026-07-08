"use client";

/* eslint-disable @next/next/no-img-element */

import {
  ArrowRight,
  Boxes,
  Check,
  ChevronDown,
  CircleUserRound,
  ClipboardList,
  Loader2,
  LogOut,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { api, productFromCart } from "@/lib/api";
import type {
  Cart,
  Category,
  Order,
  Product,
  ProductReviews,
  Review,
  ShippingAddress,
  User,
} from "@/lib/types";

type View = "shop" | "cart" | "checkout" | "orders" | "profile";
type AuthMode = "login" | "register";

const currency = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

const emptyAddress: ShippingAddress = {
  fullName: "",
  phone: "",
  address: "",
  city: "Islamabad",
  postalCode: "",
  country: "Pakistan",
};

function getStored<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : null;
}

function getCategoryName(product: Product) {
  if (!product.category) return "General";
  return typeof product.category === "string" ? "Category" : product.category.name;
}

function statusTone(status: string) {
  if (status === "delivered") return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (status === "cancelled") return "bg-rose-50 text-rose-700 ring-rose-200";
  if (status === "shipped" || status === "processing") {
    return "bg-sky-50 text-sky-700 ring-sky-200";
  }
  return "bg-amber-50 text-amber-800 ring-amber-200";
}

export default function Storefront() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<Cart | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [myReviews, setMyReviews] = useState<Review[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productReviews, setProductReviews] = useState<ProductReviews | null>(null);
  const [user, setUser] = useState<User | null>(() => getStored<User>("shop_user"));
  const [token, setToken] = useState<string | null>(() => getStored<string>("shop_token"));
  const [view, setView] = useState<View>("shop");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [showAuth, setShowAuth] = useState(false);

  async function loadPublicData() {
    const productRes = await api.products();
    setProducts(productRes.data ?? []);

    try {
      const categoryRes = await api.categories();
      setCategories(categoryRes.data ?? []);
    } catch {
      setCategories([]);
    }
  }

  async function loadPrivateData(activeToken: string) {
    const [cartRes, ordersRes, reviewRes, profileRes] = await Promise.all([
      api.cart(activeToken),
      api.myOrders(activeToken),
      api.myReviews(activeToken),
      api.profile(activeToken),
    ]);
    setCart(cartRes.data ?? null);
    setOrders(ordersRes.data ?? []);
    setMyReviews(reviewRes.data ?? []);
    setUser(profileRes.user ?? profileRes.data ?? null);
  }

  useEffect(() => {
    const storedToken = getStored<string>("shop_token");

    (async () => {
      try {
        await loadPublicData();
        if (storedToken) await loadPrivateData(storedToken);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load store");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!selectedProduct) return;
    api
      .productReviews(selectedProduct._id)
      .then((res) => setProductReviews(res.data ?? null))
      .catch(() => setProductReviews(null));
  }, [selectedProduct]);

  const filteredProducts = useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter((product) => {
      const categoryMatch =
        category === "all" ||
        (typeof product.category !== "string" && product.category?._id === category) ||
        product.category === category ||
        product.category_id === category;
      const textMatch =
        !term ||
        [product.name, product.brand, product.description, getCategoryName(product)]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(term);

      return categoryMatch && textMatch;
    });
  }, [products, query, category]);

  const cartItems = cart?.items ?? [];
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const shipping = subtotal >= 5000 || subtotal === 0 ? 0 : 250;
  const total = subtotal + shipping;

  function requireAuth(nextView?: View) {
    if (!token) {
      setShowAuth(true);
      setNotice("Please sign in to continue.");
      return false;
    }
    if (nextView) setView(nextView);
    return true;
  }

  async function run(action: string, fn: () => Promise<void>) {
    setBusy(action);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy("");
    }
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = Object.fromEntries(data.entries()) as Record<string, string>;

    await run("auth", async () => {
      const response =
        authMode === "login"
          ? await api.login({ email: body.email, password: body.password })
          : await api.register({
              name: body.name,
              email: body.email,
              password: body.password,
              phone: body.phone,
            });

      if (!response.token || !response.user) {
        throw new Error("Auth response did not include user and token");
      }

      window.localStorage.setItem("shop_token", JSON.stringify(response.token));
      window.localStorage.setItem("shop_user", JSON.stringify(response.user));
      setToken(response.token);
      setUser(response.user);
      setShowAuth(false);
      setNotice(response.message ?? "Signed in successfully");
      await loadPrivateData(response.token);
    });
  }

  function logout() {
    window.localStorage.removeItem("shop_token");
    window.localStorage.removeItem("shop_user");
    setToken(null);
    setUser(null);
    setCart(null);
    setOrders([]);
    setMyReviews([]);
    setView("shop");
    setNotice("Signed out.");
  }

  async function addToCart(product: Product, quantity = 1) {
    if (!requireAuth()) return;
    await run(`add-${product._id}`, async () => {
      const response = await api.addToCart(token!, product._id, quantity);
      setCart(response.data ?? null);
      setNotice(`${product.name} added to cart.`);
    });
  }

  async function changeQty(productId: string, quantity: number) {
    if (!token) return;
    if (quantity < 1) return;
    await run(`qty-${productId}`, async () => {
      const response = await api.updateCartItem(token, productId, quantity);
      setCart(response.data ?? null);
    });
  }

  async function removeItem(productId: string) {
    if (!token) return;
    await run(`remove-${productId}`, async () => {
      const response = await api.removeCartItem(token, productId);
      setCart(response.data ?? null);
    });
  }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;

    const data = new FormData(event.currentTarget);
    const shippingAddress = Object.fromEntries(data.entries()) as ShippingAddress;

    await run("checkout", async () => {
      await api.createOrder(token, { shippingAddress, paymentMethod: "COD" });
      const [cartRes, ordersRes] = await Promise.all([api.cart(token), api.myOrders(token)]);
      setCart(cartRes.data ?? null);
      setOrders(ordersRes.data ?? []);
      setView("orders");
      setNotice("Order placed successfully.");
    });
  }

  async function cancelOrder(orderId: string) {
    if (!token) return;
    await run(`cancel-${orderId}`, async () => {
      await api.cancelOrder(token, orderId);
      const response = await api.myOrders(token);
      setOrders(response.data ?? []);
      setNotice("Order cancelled.");
    });
  }

  async function submitReview(event: FormEvent<HTMLFormElement>, order: Order, item: { product_id: string }) {
    event.preventDefault();
    if (!token) return;
    const data = new FormData(event.currentTarget);

    await run(`review-${order._id}-${item.product_id}`, async () => {
      await api.createReview(token, {
        product_id: item.product_id,
        order_id: order._id,
        rating: Number(data.get("rating")),
        comment: String(data.get("comment")),
      });
      const response = await api.myReviews(token);
      setMyReviews(response.data ?? []);
      setNotice("Review submitted.");
      event.currentTarget.reset();
    });
  }

  async function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    const data = new FormData(event.currentTarget);

    await run("profile", async () => {
      const response = await api.updateProfile(token, {
        name: String(data.get("name")),
        phone: String(data.get("phone")),
      });
      const nextUser = response.user ?? response.data;
      if (nextUser) {
        setUser(nextUser);
        window.localStorage.setItem("shop_user", JSON.stringify(nextUser));
      }
      setNotice("Profile updated.");
    });
  }

  const hasReviewed = (orderId: string, productId: string) =>
    myReviews.some((review) => {
      const reviewOrder =
        typeof review.order_id === "string" ? review.order_id : review.order_id._id;
      const reviewProduct =
        typeof review.product_id === "string" ? review.product_id : review.product_id._id;
      return reviewOrder === orderId && reviewProduct === productId;
    });

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8f3] text-[#151914]">
        <div className="flex items-center gap-3 rounded-md border border-[#dfe5d9] bg-white px-5 py-4 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-[#2f6f4e]" />
          <span className="text-sm font-medium">Loading your store</span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8f3] text-[#151914]">
      <header className="sticky top-0 z-30 border-b border-[#dfe5d9] bg-[#fbfcf8]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={() => setView("shop")}
            className="flex items-center gap-2 rounded-md px-1 py-1 text-left"
            aria-label="Open shop"
          >
            <span className="grid h-10 w-10 place-items-center rounded-md bg-[#1d5f43] text-white">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-base font-semibold tracking-normal">MERN Store</span>
              <span className="block text-xs text-[#66715f]">Catalog to checkout</span>
            </span>
          </button>

          <nav className="ml-auto hidden items-center gap-1 md:flex">
            <NavButton active={view === "shop"} onClick={() => setView("shop")} icon={<Boxes />}>
              Shop
            </NavButton>
            <NavButton active={view === "cart"} onClick={() => requireAuth("cart")} icon={<ShoppingCart />}>
              Cart {cartCount ? `(${cartCount})` : ""}
            </NavButton>
            <NavButton active={view === "orders"} onClick={() => requireAuth("orders")} icon={<ClipboardList />}>
              Orders
            </NavButton>
            <NavButton active={view === "profile"} onClick={() => requireAuth("profile")} icon={<CircleUserRound />}>
              Profile
            </NavButton>
          </nav>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden max-w-36 truncate text-sm text-[#445044] sm:block">
                {user.name}
              </span>
              <button
                onClick={logout}
                className="grid h-10 w-10 place-items-center rounded-md border border-[#d4dcca] bg-white text-[#445044] hover:bg-[#eef3e8]"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1d5f43] px-4 text-sm font-semibold text-white hover:bg-[#174d38]"
            >
              <UserRound className="h-4 w-4" />
              Sign in
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 border-t border-[#e7ecdf] bg-white md:hidden">
          <MobileTab active={view === "shop"} onClick={() => setView("shop")} icon={<Boxes />} label="Shop" />
          <MobileTab active={view === "cart"} onClick={() => requireAuth("cart")} icon={<ShoppingCart />} label="Cart" />
          <MobileTab active={view === "orders"} onClick={() => requireAuth("orders")} icon={<ClipboardList />} label="Orders" />
          <MobileTab active={view === "profile"} onClick={() => requireAuth("profile")} icon={<CircleUserRound />} label="Profile" />
        </div>
      </header>

      <section className="border-b border-[#dfe5d9] bg-[#fbfcf8]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-md border border-[#d7decf] bg-white px-3 py-2 text-sm text-[#445044]">
              <Sparkles className="h-4 w-4 text-[#c27a2c]" />
              Fresh picks from your catalog
            </div>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-normal text-[#151914] sm:text-5xl">
              Discover products, build your cart, and place orders with confidence.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#5e6b59]">
              A polished customer storefront for your MERN backend with product browsing, checkout, order history, and reviews.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Metric label="Products" value={products.length} />
            <Metric label="Cart items" value={cartCount} />
            <Metric label="Orders" value={orders.length} />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        {(notice || error) && (
          <div
            className={`mb-5 flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-sm ${
              error
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            <span>{error || notice}</span>
            <button
              onClick={() => {
                setNotice("");
                setError("");
              }}
              aria-label="Dismiss message"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {view === "shop" && (
          <ShopView
            products={filteredProducts}
            categories={categories}
            query={query}
            category={category}
            busy={busy}
            onQuery={setQuery}
            onCategory={setCategory}
            onAdd={addToCart}
            onOpen={setSelectedProduct}
          />
        )}

        {view === "cart" && (
          <CartView
            cart={cart}
            subtotal={subtotal}
            shipping={shipping}
            total={total}
            busy={busy}
            onQty={changeQty}
            onRemove={removeItem}
            onCheckout={() => setView("checkout")}
            onShop={() => setView("shop")}
          />
        )}

        {view === "checkout" && (
          <CheckoutView
            user={user}
            address={emptyAddress}
            subtotal={subtotal}
            shipping={shipping}
            total={total}
            busy={busy}
            onSubmit={checkout}
            onBack={() => setView("cart")}
          />
        )}

        {view === "orders" && (
          <OrdersView
            orders={orders}
            busy={busy}
            hasReviewed={hasReviewed}
            onCancel={cancelOrder}
            onReview={submitReview}
          />
        )}

        {view === "profile" && (
          <ProfileView user={user} busy={busy} onSubmit={updateProfile} reviews={myReviews} />
        )}
      </div>

      {selectedProduct && (
        <ProductDialog
          product={selectedProduct}
          reviews={productReviews}
          busy={busy}
          onClose={() => {
            setSelectedProduct(null);
            setProductReviews(null);
          }}
          onAdd={addToCart}
        />
      )}

      {showAuth && (
        <AuthDialog
          mode={authMode}
          busy={busy === "auth"}
          onMode={setAuthMode}
          onClose={() => setShowAuth(false)}
          onSubmit={handleAuth}
        />
      )}
    </main>
  );
}

function NavButton({
  children,
  icon,
  active,
  onClick,
}: {
  children: React.ReactNode;
  icon: React.ReactElement;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-medium ${
        active ? "bg-[#e7efe3] text-[#174d38]" : "text-[#536050] hover:bg-[#eef3e8]"
      }`}
    >
      {icon && <span className="h-4 w-4">{icon}</span>}
      {children}
    </button>
  );
}

function MobileTab({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon: React.ReactElement;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 py-2 text-xs ${
        active ? "text-[#1d5f43]" : "text-[#66715f]"
      }`}
    >
      <span className="h-4 w-4">{icon}</span>
      {label}
    </button>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-[#dfe5d9] bg-white p-4">
      <p className="text-2xl font-semibold text-[#151914]">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-wide text-[#66715f]">{label}</p>
    </div>
  );
}

function ShopView({
  products,
  categories,
  query,
  category,
  busy,
  onQuery,
  onCategory,
  onAdd,
  onOpen,
}: {
  products: Product[];
  categories: Category[];
  query: string;
  category: string;
  busy: string;
  onQuery: (value: string) => void;
  onCategory: (value: string) => void;
  onAdd: (product: Product) => void;
  onOpen: (product: Product) => void;
}) {
  return (
    <section>
      <div className="mb-5 grid gap-3 lg:grid-cols-[1fr_260px]">
        <label className="flex h-12 items-center gap-3 rounded-md border border-[#d6ded0] bg-white px-4">
          <Search className="h-4 w-4 text-[#66715f]" />
          <input
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search products, brands, categories"
            className="w-full bg-transparent text-sm outline-none placeholder:text-[#8a9484]"
          />
        </label>
        <label className="flex h-12 items-center gap-3 rounded-md border border-[#d6ded0] bg-white px-4">
          <ChevronDown className="h-4 w-4 text-[#66715f]" />
          <select
            value={category}
            onChange={(event) => onCategory(event.target.value)}
            className="w-full bg-transparent text-sm outline-none"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {products.length === 0 ? (
        <EmptyState title="No products found" text="Try another search term or category." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <article
              key={product._id}
              className="overflow-hidden rounded-md border border-[#dfe5d9] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <button onClick={() => onOpen(product)} className="block w-full text-left">
                <div className="aspect-[4/3] bg-[#eef3e8]">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-[#c27a2c]">
                        {getCategoryName(product)}
                      </p>
                      <h2 className="mt-1 line-clamp-2 min-h-11 text-base font-semibold text-[#151914]">
                        {product.name}
                      </h2>
                    </div>
                    <span className="rounded-md bg-[#f0f5ec] px-2 py-1 text-xs text-[#536050]">
                      {product.stock} left
                    </span>
                  </div>
                  <p className="line-clamp-2 min-h-10 text-sm leading-5 text-[#66715f]">
                    {product.description}
                  </p>
                </div>
              </button>
              <div className="flex items-center justify-between border-t border-[#edf1e8] p-4">
                <strong className="text-base">{currency.format(product.price)}</strong>
                <button
                  onClick={() => onAdd(product)}
                  disabled={busy === `add-${product._id}` || product.stock < 1}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1d5f43] px-3 text-sm font-semibold text-white hover:bg-[#174d38] disabled:cursor-not-allowed disabled:bg-[#a8b6a2]"
                >
                  {busy === `add-${product._id}` ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShoppingCart className="h-4 w-4" />
                  )}
                  Add
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function CartView({
  cart,
  subtotal,
  shipping,
  total,
  busy,
  onQty,
  onRemove,
  onCheckout,
  onShop,
}: {
  cart: Cart | null;
  subtotal: number;
  shipping: number;
  total: number;
  busy: string;
  onQty: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
  onShop: () => void;
}) {
  const items = cart?.items ?? [];

  if (!items.length) {
    return (
      <EmptyState
        title="Your cart is empty"
        text="Add products to cart before placing an order."
        action="Browse products"
        onAction={onShop}
      />
    );
  }

  return (
    <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        {items.map((item) => {
          const product = productFromCart(item);
          const productId = product?._id ?? String(item.product_id);
          return (
            <div
              key={productId}
              className="grid gap-4 rounded-md border border-[#dfe5d9] bg-white p-4 shadow-sm sm:grid-cols-[96px_1fr_auto]"
            >
              <img
                src={product?.image ?? "/window.svg"}
                alt={product?.name ?? "Product"}
                className="h-24 w-24 rounded-md object-cover"
              />
              <div>
                <h2 className="font-semibold">{product?.name ?? "Product"}</h2>
                <p className="mt-1 text-sm text-[#66715f]">{currency.format(item.price)}</p>
                <div className="mt-4 inline-flex items-center rounded-md border border-[#d6ded0]">
                  <IconButton
                    label="Decrease quantity"
                    onClick={() => onQty(productId, item.quantity - 1)}
                    disabled={item.quantity <= 1 || busy === `qty-${productId}`}
                  >
                    <Minus className="h-4 w-4" />
                  </IconButton>
                  <span className="w-12 text-center text-sm font-semibold">{item.quantity}</span>
                  <IconButton
                    label="Increase quantity"
                    onClick={() => onQty(productId, item.quantity + 1)}
                    disabled={busy === `qty-${productId}`}
                  >
                    <Plus className="h-4 w-4" />
                  </IconButton>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <strong>{currency.format(item.price * item.quantity)}</strong>
                <IconButton
                  label="Remove item"
                  onClick={() => onRemove(productId)}
                  disabled={busy === `remove-${productId}`}
                >
                  <Trash2 className="h-4 w-4 text-rose-600" />
                </IconButton>
              </div>
            </div>
          );
        })}
      </div>
      <Summary subtotal={subtotal} shipping={shipping} total={total}>
        <button
          onClick={onCheckout}
          className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#1d5f43] px-4 text-sm font-semibold text-white hover:bg-[#174d38]"
        >
          Checkout
          <ArrowRight className="h-4 w-4" />
        </button>
      </Summary>
    </section>
  );
}

function CheckoutView({
  user,
  address,
  subtotal,
  shipping,
  total,
  busy,
  onSubmit,
  onBack,
}: {
  user: User | null;
  address: ShippingAddress;
  subtotal: number;
  shipping: number;
  total: number;
  busy: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
}) {
  return (
    <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <form onSubmit={onSubmit} className="rounded-md border border-[#dfe5d9] bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-xl font-semibold">Shipping details</h2>
          <p className="mt-1 text-sm text-[#66715f]">Cash on delivery is selected because the backend currently validates COD only.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="fullName" label="Full name" defaultValue={user?.name ?? address.fullName} required />
          <Field name="phone" label="Phone" defaultValue={user?.phone ?? address.phone} required />
          <Field name="address" label="Address" defaultValue={address.address} required wide />
          <Field name="city" label="City" defaultValue={address.city} required />
          <Field name="postalCode" label="Postal code" defaultValue={address.postalCode} />
          <Field name="country" label="Country" defaultValue={address.country} required />
        </div>
        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="h-11 rounded-md border border-[#d6ded0] bg-white px-4 text-sm font-semibold text-[#445044] hover:bg-[#eef3e8]"
          >
            Back to cart
          </button>
          <button
            disabled={busy === "checkout" || total === 0}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#1d5f43] px-5 text-sm font-semibold text-white hover:bg-[#174d38] disabled:bg-[#a8b6a2]"
          >
            {busy === "checkout" ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackageCheck className="h-4 w-4" />}
            Place order
          </button>
        </div>
      </form>
      <Summary subtotal={subtotal} shipping={shipping} total={total} />
    </section>
  );
}

function OrdersView({
  orders,
  busy,
  hasReviewed,
  onCancel,
  onReview,
}: {
  orders: Order[];
  busy: string;
  hasReviewed: (orderId: string, productId: string) => boolean;
  onCancel: (orderId: string) => void;
  onReview: (event: FormEvent<HTMLFormElement>, order: Order, item: { product_id: string }) => void;
}) {
  if (!orders.length) {
    return <EmptyState title="No orders yet" text="Orders appear here after checkout." />;
  }

  return (
    <section className="space-y-4">
      {orders.map((order) => (
        <article key={order._id} className="rounded-md border border-[#dfe5d9] bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[#edf1e8] pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">{order.orderNumber}</h2>
              <p className="mt-1 text-sm text-[#66715f]">
                {new Date(order.createdAt).toLocaleString()} · {order.shippingAddress.city}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ring-1 ${statusTone(order.orderStatus)}`}>
                {order.orderStatus}
              </span>
              <span className="rounded-md bg-[#f0f5ec] px-2.5 py-1 text-xs font-semibold text-[#536050]">
                {order.paymentStatus}
              </span>
            </div>
          </div>
          <div className="mt-4 space-y-4">
            {order.items.map((item) => (
              <div key={`${order._id}-${item.product_id}`} className="grid gap-4 sm:grid-cols-[72px_1fr]">
                <img
                  src={item.image ?? "/window.svg"}
                  alt={item.name}
                  className="h-18 w-18 rounded-md object-cover"
                />
                <div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-medium">{item.name}</h3>
                      <p className="text-sm text-[#66715f]">
                        {item.quantity} x {currency.format(item.price)}
                      </p>
                    </div>
                    <strong>{currency.format(item.totalPrice)}</strong>
                  </div>
                  {order.orderStatus === "delivered" && !hasReviewed(order._id, item.product_id) && (
                    <form
                      onSubmit={(event) => onReview(event, order, item)}
                      className="mt-3 grid gap-2 rounded-md bg-[#f7f8f3] p-3 sm:grid-cols-[96px_1fr_auto]"
                    >
                      <select name="rating" className="h-10 rounded-md border border-[#d6ded0] bg-white px-3 text-sm">
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <option key={rating} value={rating}>{rating} stars</option>
                        ))}
                      </select>
                      <input
                        name="comment"
                        required
                        minLength={3}
                        maxLength={500}
                        placeholder="Write your review"
                        className="h-10 rounded-md border border-[#d6ded0] bg-white px-3 text-sm outline-none"
                      />
                      <button
                        disabled={busy === `review-${order._id}-${item.product_id}`}
                        className="h-10 rounded-md bg-[#1d5f43] px-3 text-sm font-semibold text-white disabled:bg-[#a8b6a2]"
                      >
                        Review
                      </button>
                    </form>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-col gap-3 border-t border-[#edf1e8] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#66715f]">
              Ship to {order.shippingAddress.fullName}, {order.shippingAddress.address}
            </p>
            <div className="flex items-center gap-3">
              {["pending", "confirmed"].includes(order.orderStatus) && (
                <button
                  onClick={() => onCancel(order._id)}
                  disabled={busy === `cancel-${order._id}`}
                  className="h-10 rounded-md border border-rose-200 bg-rose-50 px-3 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Cancel
                </button>
              )}
              <strong className="text-lg">{currency.format(order.totalAmount)}</strong>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

function ProfileView({
  user,
  busy,
  onSubmit,
  reviews,
}: {
  user: User | null;
  busy: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  reviews: Review[];
}) {
  return (
    <section className="grid gap-5 lg:grid-cols-[420px_1fr]">
      <form onSubmit={onSubmit} className="rounded-md border border-[#dfe5d9] bg-white p-5 shadow-sm">
        <h2 className="text-xl font-semibold">Profile</h2>
        <p className="mt-1 text-sm text-[#66715f]">{user?.email}</p>
        <div className="mt-5 space-y-4">
          <Field name="name" label="Name" defaultValue={user?.name ?? ""} required />
          <Field name="phone" label="Phone" defaultValue={user?.phone ?? ""} />
        </div>
        <button
          disabled={busy === "profile"}
          className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#1d5f43] px-4 text-sm font-semibold text-white disabled:bg-[#a8b6a2]"
        >
          {busy === "profile" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
          Save profile
        </button>
      </form>
      <div className="rounded-md border border-[#dfe5d9] bg-white p-5 shadow-sm">
        <h2 className="text-xl font-semibold">My reviews</h2>
        <div className="mt-4 space-y-3">
          {reviews.length ? (
            reviews.map((review) => (
              <div key={review._id} className="rounded-md bg-[#f7f8f3] p-4">
                <div className="flex items-center gap-1 text-[#c27a2c]">
                  {Array.from({ length: review.rating }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-2 text-sm text-[#445044]">{review.comment}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-[#66715f]">You have not written reviews yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}

function ProductDialog({
  product,
  reviews,
  busy,
  onClose,
  onAdd,
}: {
  product: Product;
  reviews: ProductReviews | null;
  busy: string;
  onClose: () => void;
  onAdd: (product: Product) => void;
}) {
  return (
    <div className="fixed inset-0 z-40 bg-black/40 p-4">
      <div className="mx-auto grid max-h-[92vh] max-w-5xl overflow-auto rounded-md bg-white shadow-2xl lg:grid-cols-[1fr_1fr]">
        <img src={product.image} alt={product.name} className="h-full min-h-80 w-full object-cover" />
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[#c27a2c]">{getCategoryName(product)}</p>
              <h2 className="mt-2 text-2xl font-semibold">{product.name}</h2>
              <p className="mt-2 text-sm text-[#66715f]">{product.description}</p>
            </div>
            <IconButton label="Close product details" onClick={onClose}>
              <X className="h-4 w-4" />
            </IconButton>
          </div>
          <div className="mt-5 flex items-center justify-between rounded-md bg-[#f7f8f3] p-4">
            <div>
              <p className="text-sm text-[#66715f]">Price</p>
              <strong className="text-xl">{currency.format(product.price)}</strong>
            </div>
            <button
              onClick={() => onAdd(product)}
              disabled={busy === `add-${product._id}` || product.stock < 1}
              className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1d5f43] px-4 text-sm font-semibold text-white disabled:bg-[#a8b6a2]"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to cart
            </button>
          </div>
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Customer reviews</h3>
              <span className="text-sm text-[#66715f]">
                {reviews ? `${reviews.averageRating} average · ${reviews.totalReviews} total` : "Loading"}
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {reviews?.reviews?.length ? (
                reviews.reviews.map((review) => (
                  <div key={review._id} className="rounded-md border border-[#edf1e8] p-3">
                    <div className="flex items-center gap-1 text-[#c27a2c]">
                      {Array.from({ length: review.rating }).map((_, index) => (
                        <Star key={index} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-2 text-sm text-[#445044]">{review.comment}</p>
                  </div>
                ))
              ) : (
                <p className="rounded-md bg-[#f7f8f3] p-3 text-sm text-[#66715f]">No approved reviews yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthDialog({
  mode,
  busy,
  onMode,
  onClose,
  onSubmit,
}: {
  mode: AuthMode;
  busy: boolean;
  onMode: (mode: AuthMode) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-md bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">{mode === "login" ? "Welcome back" : "Create account"}</h2>
            <p className="mt-1 text-sm text-[#66715f]">Use your backend auth endpoints to continue.</p>
          </div>
          <IconButton label="Close auth" onClick={onClose}>
            <X className="h-4 w-4" />
          </IconButton>
        </div>
        <div className="mt-5 space-y-4">
          {mode === "register" && (
            <>
              <Field name="name" label="Name" required />
              <Field name="phone" label="Phone" />
            </>
          )}
          <Field name="email" label="Email" type="email" required />
          <Field name="password" label="Password" type="password" required />
        </div>
        <button
          disabled={busy}
          className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#1d5f43] px-4 text-sm font-semibold text-white disabled:bg-[#a8b6a2]"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserRound className="h-4 w-4" />}
          {mode === "login" ? "Sign in" : "Create account"}
        </button>
        <button
          type="button"
          onClick={() => onMode(mode === "login" ? "register" : "login")}
          className="mt-4 w-full text-center text-sm font-medium text-[#1d5f43]"
        >
          {mode === "login" ? "Need an account? Register" : "Already have an account? Sign in"}
        </button>
      </form>
    </div>
  );
}

function Field({
  name,
  label,
  type = "text",
  defaultValue,
  required,
  wide,
}: {
  name: string;
  label: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
  wide?: boolean;
}) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1 block text-sm font-medium text-[#445044]">{label}</span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        className="h-11 w-full rounded-md border border-[#d6ded0] bg-white px-3 text-sm outline-none transition focus:border-[#1d5f43] focus:ring-2 focus:ring-[#1d5f43]/15"
      />
    </label>
  );
}

function Summary({
  subtotal,
  shipping,
  total,
  children,
}: {
  subtotal: number;
  shipping: number;
  total: number;
  children?: React.ReactNode;
}) {
  return (
    <aside className="h-fit rounded-md border border-[#dfe5d9] bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Order summary</h2>
      <div className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between text-[#66715f]">
          <span>Subtotal</span>
          <span>{currency.format(subtotal)}</span>
        </div>
        <div className="flex justify-between text-[#66715f]">
          <span>Shipping</span>
          <span>{shipping ? currency.format(shipping) : "Free"}</span>
        </div>
        <div className="border-t border-[#edf1e8] pt-3">
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>{currency.format(total)}</span>
          </div>
        </div>
      </div>
      {children}
    </aside>
  );
}

function EmptyState({
  title,
  text,
  action,
  onAction,
}: {
  title: string;
  text: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="grid min-h-72 place-items-center rounded-md border border-dashed border-[#cbd6c3] bg-white p-8 text-center">
      <div>
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-md bg-[#e7efe3] text-[#1d5f43]">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-xl font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-[#66715f]">{text}</p>
        {action && (
          <button
            onClick={onAction}
            className="mt-5 h-10 rounded-md bg-[#1d5f43] px-4 text-sm font-semibold text-white"
          >
            {action}
          </button>
        )}
      </div>
    </div>
  );
}

function IconButton({
  label,
  children,
  onClick,
  disabled,
}: {
  label: string;
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-[#d6ded0] bg-white text-[#445044] hover:bg-[#eef3e8] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

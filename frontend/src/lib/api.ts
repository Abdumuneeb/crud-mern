import type {
  ApiResult,
  AdminAnalytics,
  Cart,
  Category,
  ChatConversation,
  ChatMessage,
  Order,
  Product,
  ProductReviews,
  Review,
  ShippingAddress,
  User,
  Wishlist,
  WishlistToggleResult,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

type RequestOptions = Omit<RequestInit, "body"> & {
  token?: string | null;
  body?: unknown;
};

async function request<T>(path: string, options: RequestOptions = {}) {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => ({}))) as ApiResult<T>;

  if (!response.ok || payload.success === false) {
    const details = payload.errors?.length ? `: ${payload.errors.join(", ")}` : "";
    throw new Error(`${payload.message ?? "Request failed"}${details}`);
  }

  return payload;
}

async function uploadRequest<T>(
  path: string,
  formData: FormData,
  token?: string | null,
  options: Omit<RequestInit, "body"> = {},
) {
  const headers = new Headers(options.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    method: options.method ?? "POST",
    headers,
    body: formData,
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => ({}))) as ApiResult<T>;

  if (!response.ok || payload.success === false) {
    const details = payload.errors?.length ? `: ${payload.errors.join(", ")}` : "";
    throw new Error(`${payload.message ?? "Request failed"}${details}`);
  }

  return payload;
}

export const api = {
  baseUrl: API_URL,

  async register(body: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) {
    return request<User>("/auth/register", { method: "POST", body });
  },

  async login(body: { email: string; password: string }) {
    return request<User>("/auth/login", { method: "POST", body });
  },

  async profile(token: string) {
    return request<User>("/auth/profile", { token });
  },

  async updateProfile(token: string, body: { name?: string; phone?: string }) {
    return request<User>("/auth/profile", { method: "PUT", token, body });
  },

  async products() {
    return request<Product[]>("/products");
  },

  async product(id: string) {
    return request<Product>(`/products/${id}`);
  },

  async categories() {
    return request<Category[]>("/categories");
  },

  async cart(token: string) {
    return request<Cart>("/cart", { token });
  },

  async addToCart(token: string, productId: string, quantity: number) {
    return request<Cart>("/cart", {
      method: "POST",
      token,
      body: { product_id: productId, quantity },
    });
  },

  async updateCartItem(token: string, productId: string, quantity: number) {
    return request<Cart>(`/cart/${productId}`, {
      method: "PUT",
      token,
      body: { quantity },
    });
  },

  async removeCartItem(token: string, productId: string) {
    return request<Cart>(`/cart/${productId}`, { method: "DELETE", token });
  },

  async clearCart(token: string) {
    return request<Cart>("/cart", { method: "DELETE", token });
  },

  async wishlist(token: string) {
    return request<Wishlist>("/wishlist", { token });
  },

  async addToWishlist(token: string, productId: string) {
    return request<Wishlist>(`/wishlist/${productId}`, { method: "POST", token });
  },

  async removeFromWishlist(token: string, productId: string) {
    return request<Wishlist>(`/wishlist/${productId}`, { method: "DELETE", token });
  },

  async clearWishlist(token: string) {
    return request<Wishlist>("/wishlist", { method: "DELETE", token });
  },

  async checkWishlist(token: string, productId: string) {
    return request<{ isInWishlist: boolean }>(`/wishlist/check/${productId}`, { token });
  },

  async toggleWishlist(token: string, productId: string) {
    return request<WishlistToggleResult>(`/wishlist/toggle/${productId}`, {
      method: "POST",
      token,
    });
  },

  async createOrder(
    token: string,
    body: { shippingAddress: ShippingAddress; paymentMethod: "COD" },
  ) {
    return request<Order>("/orders", { method: "POST", token, body });
  },

  async myOrders(token: string) {
    return request<Order[]>("/orders/my-orders", { token });
  },

  async cancelOrder(token: string, orderId: string) {
    return request<Order>(`/orders/${orderId}/cancel`, { method: "PUT", token });
  },

  async productReviews(productId: string) {
    return request<ProductReviews>(`/reviews/product/${productId}`);
  },

  async myReviews(token: string) {
    return request<Review[]>("/reviews/my-reviews", { token });
  },

  async createReview(
    token: string,
    body: { product_id: string; order_id: string; rating: number; comment: string },
  ) {
    return request<Review>("/reviews", { method: "POST", token, body });
  },

  async updateReview(
    token: string,
    reviewId: string,
    body: { rating?: number; comment?: string },
  ) {
    return request<Review>(`/reviews/${reviewId}`, { method: "PUT", token, body });
  },

  async deleteReview(token: string, reviewId: string) {
    return request<Review>(`/reviews/${reviewId}`, { method: "DELETE", token });
  },

  async chatConversations(token: string, role?: string) {
    const path = role === "admin" ? "/chats/admin/all" : "/chats/my";
    return request<ChatConversation[]>(path, { token });
  },

  async createChatConversation(
    token: string,
    body: { subject?: string; order_id?: string | null } = {},
  ) {
    return request<ChatConversation>("/chats", { method: "POST", token, body });
  },

  async chatMessages(token: string, conversationId: string) {
    return request<ChatMessage[]>(`/chats/${conversationId}/messages`, { token });
  },

  async sendChatMessage(
    token: string,
    conversationId: string,
    body: { text?: string; attachments?: File[] },
  ) {
    const formData = new FormData();
    formData.set("text", body.text ?? "");
    body.attachments?.forEach((file) => formData.append("attachments", file));

    return uploadRequest<ChatMessage>(
      `/chats/${conversationId}/messages`,
      formData,
      token,
    );
  },

  async markChatSeen(token: string, conversationId: string) {
    return request<{ conversationId: string; seenBy: string }>(
      `/chats/${conversationId}/seen`,
      { method: "PUT", token },
    );
  },

  async markChatDelivered(token: string, conversationId: string) {
    return request<{ conversationId: string; deliveredTo: string }>(
      `/chats/${conversationId}/delivered`,
      { method: "PUT", token },
    );
  },

  async chatUnreadCount(token: string) {
    return request<{ unreadCount: number }>("/chats/unread-count", { token });
  },

  async closeChatConversation(token: string, conversationId: string) {
    return request<ChatConversation>(`/chats/${conversationId}/close`, {
      method: "PUT",
      token,
    });
  },

  async adminAnalytics(token: string) {
    return request<AdminAnalytics>("/admin/analytics", { token });
  },

  async adminCategories(token: string) {
    return request<Category[]>("/admin/categories", { token });
  },

  async adminProducts(token: string) {
    return request<Product[]>("/admin/products", { token });
  },

  async adminUsers(token: string) {
    return request<User[]>("/admin/users", { token });
  },

  async adminCreateUser(
    token: string,
    body: { name: string; email: string; password: string; phone?: string; role?: string },
  ) {
    return request<User>("/admin/users", { method: "POST", token, body });
  },

  async adminUpdateUser(
    token: string,
    id: string,
    body: { name?: string; phone?: string; role?: string; isActive?: boolean },
  ) {
    return request<User>(`/admin/users/${id}`, { method: "PUT", token, body });
  },

  async adminOrders(token: string) {
    return request<Order[]>("/orders/admin/all", { token });
  },

  async adminUpdateOrderStatus(token: string, id: string, orderStatus: string) {
    return request<Order>(`/orders/${id}/status`, {
      method: "PUT",
      token,
      body: { orderStatus },
    });
  },

  async adminCreateCategory(
    token: string,
    body: { name: string; description: string; isActive?: boolean },
  ) {
    return request<Category>("/categories", { method: "POST", token, body });
  },

  async adminUpdateCategory(
    token: string,
    id: string,
    body: { name?: string; description?: string; isActive?: boolean },
  ) {
    return request<Category>(`/categories/${id}`, { method: "PUT", token, body });
  },

  async adminDeleteCategory(token: string, id: string) {
    return request<Category>(`/categories/${id}`, { method: "DELETE", token });
  },

  async adminCreateProduct(
    token: string,
    body: Omit<Product, "_id" | "slug" | "category"> & { category: string },
  ) {
    return request<Product>("/products", { method: "POST", token, body });
  },

  async adminUpdateProduct(
    token: string,
    id: string,
    body: Partial<Omit<Product, "_id" | "slug" | "category">> & { category?: string },
  ) {
    return request<Product>(`/products/${id}`, { method: "PUT", token, body });
  },

  async adminDeleteProduct(token: string, id: string) {
    return request<Product>(`/products/${id}`, { method: "DELETE", token });
  },
};

export function productFromCart(item: { product_id: Product | string }) {
  return typeof item.product_id === "string" ? null : item.product_id;
}

export function productFromWishlist(product: Product | string) {
  return typeof product === "string" ? null : product;
}

export function isMongoObjectId(value: string) {
  return /^[a-f\d]{24}$/i.test(value);
}

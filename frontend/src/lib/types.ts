export type User = {
  _id: string;
  name: string;
  email: string;
  role?: string;
  phone?: string;
  isActive?: boolean;
  createdAt?: string;
};

export type Category = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  isActive?: boolean;
  createdAt?: string;
};

export type Product = {
  _id: string;
  name: string;
  slug?: string;
  category?: Category | string;
  category_id?: string;
  brand?: string | null;
  description: string;
  price: number;
  stock: number;
  image: string;
  isActive?: boolean;
  createdAt?: string;
};

export type CartItem = {
  _id?: string;
  product_id: Product | string;
  price: number;
  quantity: number;
};

export type Cart = {
  _id: string;
  user_id: string;
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
};

export type Wishlist = {
  _id: string;
  user_id: string;
  products: Array<Product | string>;
};

export type WishlistToggleResult = {
  wishlist: Wishlist;
  action: "added" | "removed";
};

export type ShippingAddress = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode?: string;
  country: string;
};

export type OrderItem = {
  product_id: string;
  name: string;
  image?: string | null;
  brand?: string | null;
  quantity: number;
  price: number;
  totalPrice: number;
};

export type Order = {
  _id: string;
  user_id: User | string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotal: number;
  shippingFee: number;
  tax: number;
  discount: number;
  totalAmount: number;
  deliveredAt?: string | null;
  cancelledAt?: string | null;
  createdAt: string;
};

export type AdminAnalytics = {
  summary: {
    totalUsers: number;
    activeUsers: number;
    totalProducts: number;
    lowStockProducts: number;
    totalCategories: number;
    totalOrders: number;
    revenue: number;
  };
  salesByMonth: Array<{ _id: string; revenue: number; orders: number }>;
  ordersByStatus: Array<{ _id: string; count: number }>;
  productsByCategory: Array<{ name: string; count: number }>;
  recentOrders: Order[];
};

export type Review = {
  _id: string;
  user_id: User | string;
  product_id: Product | string;
  order_id: Order | string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
};

export type ProductReviews = {
  totalReviews: number;
  averageRating: number;
  reviews: Review[];
};

export type ChatAttachment = {
  url: string;
  filename: string;
  mimetype: string;
  size: number;
  type: "image" | "pdf";
};

export type ChatConversation = {
  _id: string;
  user_id: User | string;
  assigned_admin_id?: User | string | null;
  order_id?: string | null;
  subject: string;
  status: "open" | "closed";
  lastMessage?: string;
  lastMessageBy?: User | string | null;
  lastMessageAt?: string;
  closedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ChatMessage = {
  _id: string;
  conversation_id: string;
  sender_id: User | string;
  senderRole: "user" | "admin";
  messageType: "text" | "file" | "mixed";
  text: string;
  attachments: ChatAttachment[];
  status: "sent" | "delivered" | "read";
  deliveredAt?: string | null;
  readAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ApiResult<T> = {
  success?: boolean;
  status?: boolean;
  message?: string;
  token?: string;
  user?: User;
  total?: number;
  data?: T;
  errors?: string[];
};

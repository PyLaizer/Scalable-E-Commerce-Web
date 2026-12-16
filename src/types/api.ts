export type UserRole = "CUSTOMER" | "ADMIN";

export interface AuthUser {
  id: string;
  email: string;
  emailVerified?: boolean;
  emailVerifiedAt?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface ResendVerificationResponse {
  message: string;
  expiresAt: string;
}

export interface VerifyEmailResponse {
  message: string;
  emailVerified: true;
  emailVerifiedAt: string;
}

export interface AuthSessionResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface Address {
  id: string;
  label?: string | null;
  recipientName: string;
  streetLine1: string;
  streetLine2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string | null;
  isDefault: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  parentId?: string | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku?: string;
  description?: string | null;
  price: number;
  currency?: string;
  stock: number;
  images: string[];
  categoryId?: string | null;
  category?: Category | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface CartItem {
  productId: string;
  name: string;
  slug?: string;
  imageUrl?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  inStock?: boolean;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  stale?: boolean;
}

export type OrderStatus =
  | "PENDING"
  | "STOCK_RESERVED"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber?: string;
  userId: string;
  status: OrderStatus;
  items: OrderItem[];
  totalAmount: number;
  currency?: string;
  shippingAddress?: Address | Record<string, unknown>;
  createdAt: string;
  updatedAt?: string;
}

export type PaymentStatus =
  "PENDING" | "PROCESSING" | "SUCCEEDED" | "FAILED" | "REFUNDED";

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  provider?: "stripe" | "mock" | string;
  clientSecret?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiErrorPayload {
  statusCode?: number;
  message?: string | string[];
  error?: string;
  code?: string;
  details?: unknown;
}

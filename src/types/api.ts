export type UserRole = "CUSTOMER" | "ADMIN";

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  role: UserRole;
  isActive?: boolean;
  emailVerified?: boolean;
  emailVerifiedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type SanitizedUser = AuthUser;

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthSessionResponse extends TokenPair {
  user: AuthUser;
}

export interface ResendVerificationResponse {
  message: string;
  expiresAt: string;
}

export interface VerifyEmailResponse {
  message: string;
  emailVerified: boolean;
  emailVerifiedAt: string;
}

export interface MessageResponse {
  message: string;
}

export interface Address {
  id: string;
  userId?: string;
  label: string;
  fullName: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type ShippingAddress = Address;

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
  totalItems: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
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

export interface ApiResponse<T = unknown> {
  status: string;
  error?: string;
  message?: string;
}

export interface SuccessResponse<T> {
  status: "OK" | "Created";
}

export interface ErrorResponse {
  error: string;
  message: string;
}

export interface HealthResponse {
  status: "ok";
  env: string;
  version: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: string;
  expiry_date: string;
  version: number;
  average_rating: number;
  review_count: number;
  stock_quantity: number;
  stock_status: string;
  allow_backorder: boolean;
  images: string[];
  categories: string[];
  customer_id?: string; // The seller/owner ID of the product
}

export interface ProductsResponse {
  status: "OK";
  products: Product[];
}

export interface ProductResponse {
  status: "OK";
  product: Product;
}

export interface CategoriesResponse {
  status: "OK";
  categories: Category[];
}

export interface SearchRequest {
  text?: string;
  category?: string;
}

export interface SearchResult {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: string;
  categories: string[];
}

export interface SearchResponse {
  status: "OK";
  "search result": SearchResult[];
}

export interface RegisterRequest {
  first_name: string;
  last_name: string;
  password: string;
  email: string;
  phone_number: string;
}

export interface RegisterResponse {
  status: "Created";
  message: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  status: "OK";
  token: string;
}

export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  created_at: string;
  is_activated?: boolean;
}

export interface ActivationStatusResponse {
  status: string;
  Key: string;
  Data: boolean;
}

export interface UserProfileResponse {
  status: "OK";
  profile: UserProfile;
}

export interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  phone_number?: string;
}

export interface RequestEmailChangeRequest {
  email: string;
}

export interface ConfirmEmailChangeRequest {
  token: string;
}

export interface OrderItem {
  product_id: string;
  quantity: number;
}

export interface CreateOrderRequest {
  products: OrderItem[];
  address_id?: string;
}

export interface CreateOrderResponse {
  status: "Created";
  order_id: string;
}

export interface OrderStatus {
  order_status: string;
  valid: boolean;
}

export interface OrderItemDetails {
  product_name: string;
  quantity: number;
  price: string;
}

export interface OrderHistoryItem {
  order_id: string;
  order_status: string;
  items: OrderItemDetails[];
}

export interface OrderHistoryResponse {
  status: "OK";
  "orders history": OrderHistoryItem[];
}

export interface OrderTrackerItem {
  order_id: string;
  order_status: string;
  items: OrderItemDetails[];
  subtotal: number;
  delivery_fee: number;
  total: number;
}

export interface OrderTrackerResponse {
  status: "OK";
  "orders tracker": OrderTrackerItem[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  itemId?: string;
}

export interface AddressLabel {
  address_label: "home" | "work" | "building";
  valid: boolean;
}

export interface Address {
  id: string;
  customer_id: string;
  label: "home" | "work" | "building" | { address_label: "home" | "work" | "building"; valid: boolean };
  street: string;
  city: string;
  house_number: string;
  is_default: boolean;
}

export interface CreateAddressRequest {
  label: "home" | "work" | "building";
  street: string;
  city: string;
  house_number: string;
}

export interface UpdateAddressRequest {
  label?: "home" | "work" | "building";
  street?: string;
  city?: string;
  house_number?: string;
}

export interface AddressesResponse {
  status: "OK";
  addresses: Address[];
}

export interface AddressResponse {
  status: "OK";
  address: Address;
}

export interface User {
  id: string;
  email: string;
  token: string;
}

// Wishlist types
export interface WishlistItem {
  id: string;
  customer_id: string;
  product_id: string;
  created_at: string;
  updated_at: string;
  id_2: string;
  customer_id_2: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  expiry_date: string;
  version: number;
  average_rating: number;
  review_count: number;
  stock_quantity: number;
  stock_status: string;
  allow_backorder: boolean;
  images: string[];
}

export interface WishlistResponse {
  status: "OK";
  wishlist: WishlistItem[];
}

export interface WishlistCountResponse {
  status: "OK";
  count: number;
}

export interface WishlistCheckResponse {
  status: "OK";
  in_wishlist: boolean;
}

export interface AddToWishlistRequest {
  product_id: string;
}

export interface CreateWishlistResponse {
  status: "Created";
  wishlist_id: string;
}

// Review types
export interface Review {
  id: string;
  product_id: string;
  customer_id: string;
  customer_name: string;
  rating: number;
  title: string;
  content: string;
  helpful_count: number;
  unhelpful_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProductReviewsResponse {
  status: "OK";
  reviews: Review[];
}

export interface ReviewResponse {
  status: "OK";
  review: Review;
}

export interface CreateReviewRequest {
  product_id: string;
  order_id?: string;
  rating: number;
  title: string;
  content: string;
  is_verified_purchase?: boolean;
}

export interface CreateReviewResponse {
  status: "Created";
  review_id: string;
}

export interface UpdateReviewRequest {
  rating?: number;
  title?: string;
  content?: string;
}

export interface VoteReviewRequest {
  review_id: string;
  vote_type: "helpful" | "unhelpful";
}

export interface MyReviewsResponse {
  status: "OK";
  reviews: Review[];
}

export interface PendingReviewsResponse {
  status: "OK";
  pending_reviews: Review[];
}

// Cart API types
export interface CartItemResponse {
  item_id: string;
  product_id: string;
  quantity: number;
  price: number;
  name: string;
}

export interface CartAPIResponse {
  status: "OK";
  cart: {
    customer_id: string;
    session_id: string;
    items: CartItemResponse[];
    created_at: string;
    updated_at: string;
  };
}

export interface AddCartItemRequest {
  product_id: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface GuestCheckoutRequest {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  address: string;
}

export interface GuestCheckoutResponse {
  status: "Created";
  order_id: string;
}

export interface GuestOrderItem {
  product_id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface GuestOrder {
  order_id: string;
  order_date: string;
  total_amount: number;
  status: string;
  items: GuestOrderItem[];
}

export interface GuestOrdersResponse {
  status: "OK";
  guest_orders: GuestOrder[];
}

// Payment types
export interface RecordPaymentRequest {
  cash_amount: number;
  notes?: string;
}

export interface UnpaidOrder {
  id: string;
  customer_id: string;
  order_date: string;
  total_amount: number;
  payment_status: string;
  created_at: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
}

export interface UnpaidOrdersResponse {
  status: "OK";
  orders: UnpaidOrder[];
}

export interface PaymentHistory {
  id: string;
  order_id: string;
  amount: number;
  cash_amount: number;
  cash_change: number;
  recorded_by: string;
  notes: string;
  created_at: string;
}

export interface PaymentHistoryResponse {
  status: "OK";
  payment_history: PaymentHistory[];
}

export interface PaymentStats {
  total_orders: number;
  total_revenue: number;
  paid_orders: number;
  pending_payments: number;
}

export interface PaymentStatsResponse {
  status: "OK";
  stats: PaymentStats;
}

// Inventory types
export interface LowStockProduct {
  id: string;
  name: string;
  stock_quantity: number;
  low_stock_threshold: number;
  stock_status: string;
  category_name: string;
  images?: string[];
}

export interface LowStockResponse {
  status: "OK";
  low_stock_products: LowStockProduct[];
}

export interface RestockRequest {
  product_id: string;
  quantity: number;
  reason?: string;
}

export interface InventoryLog {
  id: string;
  product_id: string;
  quantity_change: number;
  previous_stock: number;
  new_stock: number;
  notes: string;
  created_at: string;
  recorded_by: string;
}

export interface InventoryLogsResponse {
  status: "OK";
  logs: InventoryLog[];
}

export interface InventoryStats {
  total_products: number;
  total_stock: number;
  low_stock_count: number;
  total_value: number;
}

export interface InventoryStatsResponse {
  status: "OK";
  inventory_stats: InventoryStats;
}

// Seller types - matching backend API.md documentation

export interface SellerDashboardStats {
  orders_today: number;
  revenue_today: number;
  total_orders: number;
  total_revenue: number;
  pending_orders: number;
  total_products: number;
  low_stock_products: number;
}

export interface SellerDashboardStatsResponse {
  status: "OK";
  stats: SellerDashboardStats;
}

export interface SellerRevenueStat {
  date: string;
  revenue: number;
  orders: number;
}

export interface SellerRevenueStatsResponse {
  status: "OK";
  revenue_stats: SellerRevenueStat[];
}

export interface SellerTopProduct {
  id: string;
  name: string;
  price: number;
  total_sold: number;
  total_revenue: number;
}

export interface SellerTopProductsResponse {
  status: "OK";
  top_products: SellerTopProduct[];
}

export interface OrderStatusValue {
  order_status: string;
  valid: boolean;
}

export interface PaymentStatusValue {
  payment_status: string;
  valid: boolean;
}

export interface AddressLabelValue {
  address_label: string;
  valid: boolean;
}

export interface SellerOrder {
  order_id: string;
  order_date: string;
  order_status: string | OrderStatusValue;
  payment_status: string | PaymentStatusValue;
  delivery_fee: number;
  customer_name: string;
  customer_email: string;
  street: string;
  city: string;
  house_number: string;
  label: string | AddressLabelValue;
}

export interface SellerOrdersResponse {
  status: "OK";
  orders: SellerOrder[];
}

export interface SellerRecentOrder {
  id: string;
  status: string;
  order_date: string;
  payment_status: string;
  customer_name: string;
  seller_total: number;
}

export interface SellerRecentOrdersResponse {
  status: "OK";
  orders: SellerRecentOrder[];
}

export interface SellerOrderItem {
  order_id: string;
  order_date: string;
  order_status: string;
  payment_status: string;
  product_id: string;
  product_name: string;
  quantity: number;
  price_at_purchase: number;
  item_total: number;
}

export interface SellerOrderItemsResponse {
  status: "OK";
  order_items: SellerOrderItem[];
}

export interface SellerProduct extends Product {
  seller_id: string;
}

export interface SellerProductsResponse {
  status: "OK";
  products: SellerProduct[];
}

export interface AddSellerProductRequest {
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  expiry_date?: string;
  categories: string[];
  images?: string[];
}

export interface UpdateSellerProductRequest {
  sku?: string;
  name?: string;
  description?: string;
  price?: number;
  expiry_date?: string;
  stock_quantity?: number;
  version?: number;
  categories?: string[];
}

// Legacy types kept for backwards compatibility
export interface SalesStats {
  total_revenue: number;
  total_orders: number;
  active_products: number;
  pending_orders: number;
}

export interface SellerStatsResponse {
  status: "OK";
  stats: SalesStats;
}

// Admin types
export interface AdminDashboardStats {
  orders_today: number;
  revenue_today: number;
  new_customers_today: number;
  pending_orders: number;
  total_products: number;
  low_stock_products: number;
  total_customers: number;
  active_customers: number;
}

export interface AdminStatsResponse {
  status: "OK";
  stats: AdminDashboardStats;
}

export interface AdminUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  created_at: string;
  is_activated: boolean;
  role_id: number;
}

export interface AdminUsersResponse {
  status: "OK";
  users: AdminUser[];
}

export interface UpdateUserRoleRequest {
  role_id: number;
}


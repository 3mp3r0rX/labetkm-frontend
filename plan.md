# Labetkm Frontend Implementation Plan

## Executive Summary

The frontend currently implements core e-commerce functionality but is missing several key features available in the backend API. This plan outlines all missing features to create a complete e-commerce experience.

---

## Current Implementation Status

### ✅ Fully Implemented

#### Infrastructure
- Base API client with error handling (`lib/api.ts`)
- TypeScript type definitions (`types/api.ts`)
- React Context providers (Auth, Cart, Address, Toast)
- Responsive UI with Tailwind CSS
- Next.js 14 App Router architecture

#### Authentication
- User registration flow
- Login/logout functionality
- JWT token management
- Profile management (name, phone updates)
- Email change request/verification flow
- Activation status checking

#### Products & Categories
- Product listing with pagination
- Product detail pages
- Search functionality with autocomplete
- Categories listing
- Product cards with images

#### Cart
- Add/remove items from cart
- Quantity updates
- Cart persistence in localStorage
- Delivery fee calculation
- Order creation with address selection

#### Addresses
- Create/read/update/delete addresses
- Default address management
- Address type selection (home/work/building)

#### Orders
- Order history viewing
- Active order tracking
- Order status indicators

#### UI Components
- Header with navigation, search, cart count, user menu
- Footer with links
- Product cards
- Toast notifications
- Activation banner
- Loading states and error handling

---

## 🚧 Missing Features to Implement

### Priority 1: Core Customer Experience

#### 1. Wishlist System

**Missing APIs:** `lib/wishlist.ts`

**Type Definitions Needed:**
```typescript
interface WishlistItem {
  id: string;
  customer_id: string;
  product_id: string;
  created_at: string;
  product: {
    id: string;
    name: string;
    price: string;
    images: string[];
  };
}

interface WishlistResponse {
  status: "OK";
  wishlist: WishlistItem[];
}

interface WishlistCountResponse {
  status: "OK";
  count: number;
}

interface WishlistCheckResponse {
  status: "OK";
  in_wishlist: boolean;
}
```

**API Methods to Implement:**
- `addToWishlist(product_id)` - POST /wishlist
- `getWishlist(limit?, offset?)` - GET /wishlist
- `getWishlistCount()` - GET /wishlist/count
- `checkInWishlist(product_id)` - GET /wishlist/check/:productID
- `removeFromWishlist(product_id)` - DELETE /wishlist/:productID
- `clearWishlist()` - DELETE /wishlist/clear

**Context Required:** `contexts/WishlistContext.tsx`

**Pages Required:**
- `/app/wishlist/page.tsx` - Dedicated wishlist page

**UI Components:**
- Wishlist button on product cards (heart icon toggle)
- Wishlist count in header
- Wishlist page with product grid

---

#### 2. Product Reviews System

**Missing APIs:** `lib/reviews.ts`

**Type Definitions Needed:**
```typescript
interface Review {
  id: string;
  product_id: string;
  customer_id: string;
  rating: number;
  title: string;
  comment: string;
  is_approved: boolean;
  helpful_count: number;
  created_at: string;
  customer: {
    first_name: string;
  };
}

interface ProductReviewsResponse {
  status: "OK";
  reviews: Review[];
}

interface CreateReviewRequest {
  product_id: string;
  rating: number;
  title: string;
  comment: string;
}

interface VoteReviewRequest {
  is_helpful: boolean;
}
```

**API Methods to Implement:**

**Customer-facing:**
- `createReview(data)` - POST /reviews
- `getProductReviews(product_id, limit?, offset?)` - GET /reviews/product/:productID
- `getReview(review_id)` - GET /reviews/:reviewID
- `getMyReviews(limit?, offset?)` - GET /reviews/my-reviews
- `updateReview(review_id, data)` - PATCH /reviews/:reviewID
- `deleteReview(review_id)` - DELETE /reviews/:reviewID
- `voteOnReview(review_id, data)` - POST /reviews/:reviewID/vote

**Admin-facing (future):**
- `getPendingReviews()` - GET /reviews/pending
- `approveReview(review_id)` - PATCH /reviews/:reviewID/approve
- `rejectReview(review_id)` - DELETE /reviews/:reviewID/reject

**Pages Required:**
- Review section on product detail page (`/app/products/[id]/page.tsx`)
- `/app/my-reviews/page.tsx` - User's review history (optional)

**UI Components:**
- Rating star component (1-5 stars)
- Review card component
- Review submission form
- Vote helpful buttons (thumbs up/down)
- Review filtering/sorting

---

### Priority 2: User Account Completion

#### 3. Account Activation Flow

**Current Status:** API exists, but UI is incomplete
**Missing:** Dedicated activation success/error pages

**Pages Required:**
- `/app/activate/[token]/page.tsx` - Handle activation from email link
  - Show loading while activating
  - Success message with login button
  - Error message for expired/invalid tokens

**Flow:**
1. User clicks link in activation email → `/activate/[token]`
2. Page calls `authApi.activateAccount(token)`
3. Show success and redirect to login
4. Or show error and offer to resend activation

---

#### 4. Guest Checkout Flow

**Current Status:** Not implemented
**API Support:** Yes (POST /cart/guest/checkout)

**Implementation Required:**

**Context Enhancement:** `contexts/CartContext.tsx`
- Add session ID management (generate UUID for guests)
- Sync with localStorage
- Pass X-Session-ID header in API requests

**API Updates:** `lib/cart.ts` (new file needed)
```typescript
interface CartItemResponse {
  item_id: string;
  product_id: string;
  quantity: number;
  price: number;
  name: string;
}

interface CartResponse {
  status: "OK";
  cart: {
    customer_id: string;
    session_id: string;
    items: CartItemResponse[];
    created_at: string;
    updated_at: string;
  };
}

interface GuestCheckoutRequest {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  address: string;
}

interface GuestCheckoutResponse {
  status: "Created";
  order_id: string;
}
```

**API Methods:**
- `getCart(session_id?)` - GET /cart
- `addToCart(product_id, quantity, session_id?)` - POST /cart/items
- `updateCartItem(item_id, quantity, session_id?)` - PATCH /cart/items/:itemID
- `removeFromCart(item_id, session_id?)` - DELETE /cart/items/:itemID
- `clearCart(session_id?)` - DELETE /cart
- `guestCheckout(data, session_id)` - POST /cart/guest/checkout

**Pages Required:**
- `/app/guest-checkout/page.tsx` - Guest checkout form
  - Collect name, email, phone, address
  - Show order summary
  - Create order from cart
  - Clear cart after successful order

**Header Updates:**
- Show "Guest" if not authenticated
- Link to guest checkout if cart has items

---

### Priority 3: Admin & Operations

#### 5. Payment Recording & Tracking

**Missing APIs:** `lib/payments.ts`

**Type Definitions Needed:**
```typescript
interface RecordPaymentRequest {
  cash_amount: number;
  notes?: string;
}

interface UnpaidOrder {
  id: string;
  customer_id: string;
  total_amount: number;
  payment_status: string;
  created_at: string;
}

interface PaymentHistory {
  id: string;
  order_id: string;
  amount: number;
  cash_amount: number;
  cash_change: number;
  recorded_by: string;
  notes: string;
  created_at: string;
}

interface PaymentStats {
  total_orders: number;
  total_revenue: number;
  paid_orders: number;
  pending_payments: number;
}
```

**API Methods to Implement:**
- `recordPayment(order_id, data, token)` - POST /payments/orders/:orderID/record
- `getUnpaidOrders(token)` - GET /payments/orders/unpaid
- `getPaymentStats(from_date?, token)` - GET /payments/stats
- `getPaymentHistory(order_id, token)` - GET /payments/orders/:orderID/history

**Pages Required:**
- `/app/admin/payments/page.tsx` - Payment dashboard
  - List of unpaid orders
  - Payment recording form
  - Payment statistics
  - Payment history per order

**UI Components:**
- Payment form with cash amount calculation
- Change calculator
- Payment status badges
- Statistics cards

---

#### 6. Inventory Management

**Missing APIs:** `lib/inventory.ts`

**Type Definitions Needed:**
```typescript
interface LowStockProduct {
  id: string;
  name: string;
  sku: string;
  current_stock: number;
  reorder_level: number;
}

interface RestockRequest {
  product_id: string;
  quantity: number;
  notes?: string;
}

interface InventoryLog {
  id: string;
  product_id: string;
  quantity_change: number;
  previous_stock: number;
  new_stock: number;
  notes: string;
  created_at: string;
  recorded_by: string;
}

interface InventoryStats {
  total_products: number;
  total_stock: number;
  low_stock_count: number;
  total_value: number;
}
```

**API Methods to Implement:**
- `getLowStockProducts(token)` - GET /inventory/low-stock
- `restockProduct(data, token)` - POST /inventory/restock
- `getInventoryStats(token)` - GET /inventory/stats (admin only)
- `getInventoryLogs(product_id, limit?, offset?, token)` - GET /inventory/logs/:productID

**Pages Required:**
- `/app/admin/inventory/page.tsx` - Inventory dashboard
  - Low stock alerts
  - Restock form
  - Inventory statistics
  - Product inventory logs

**UI Components:**
- Low stock alert cards
- Restock quick action
- Inventory trend charts
- Log history table

---

### Priority 4: Enhancements & Polish

#### 7. Search Improvements

**Current Status:** Basic search with autocomplete
**Enhancements:**
- Search results page with filters
- Search by category
- Price range filters
- Sort options (price, name, newest)
- Search history
- Advanced search page

---

#### 8. Product Categories Enhancement

**Current Status:** Basic category listing
**Enhancements:**
- Category detail pages with filtered products
- Category navigation in product detail
- Breadcrumb navigation
- Category-based product filtering

**Pages Required:**
- `/app/categories/[id]/page.tsx` - Category detail page

---

#### 9. Order Details & Printing

**Current Status:** Order listing and tracking
**Missing:** Individual order detail view

**API Already Exists:** `GET /orders/:orderID` (returns HTML)

**Pages Required:**
- `/app/orders/[id]/page.tsx` - Order detail page
  - Display HTML order receipt
  - Print button
  - Download as PDF option

---

#### 10. Cart API Integration

**Current Status:** Local cart only
**Missing:** Server-side cart sync for logged-in users

**Implementation:**
- Sync local cart with server on login
- Persist cart to server for authenticated users
- Guest cart merge on login
- Server-side cart validation

---

#### 11. Image Gallery

**Current Status:** Single product image
**Enhancement:** Multiple images with gallery

**Pages to Update:**
- `/app/products/[id]/page.tsx`

**Components:**
- Image thumbnails
- Main image with zoom
- Image carousel for mobile

---

#### 12. Admin Panel

**Future Priority:**
- User management
- Order management (view, update status)
- Product management (CRUD operations with image upload)
- Review moderation (approve/reject pending reviews)
- Payment history dashboard
- Inventory overview

**Pages Required:**
- `/app/admin/dashboard/page.tsx` - Admin dashboard
- `/app/admin/products/page.tsx` - Product management
- `/app/admin/orders/page.tsx` - Order management
- `/app/admin/reviews/page.tsx` - Review moderation

---

## Implementation Sequence

### Phase 1: Core Customer Features (Weeks 1-2)
1. Wishlist system (API + context + pages)
2. Product reviews (API + context + product page integration)
3. Account activation flow

### Phase 2: Guest Experience (Week 3)
4. Guest checkout flow
5. Cart API integration and sync

### Phase 3: Admin & Operations (Weeks 4-5)
6. Payment recording dashboard
7. Inventory management

### Phase 4: Enhancements (Week 6)
8. Search improvements
9. Category detail pages
10. Order detail page with printing

### Phase 5: Polish & Future (Weeks 7-8)
11. Image gallery enhancement
12. Admin panel
13. Performance optimization
14. Testing & bug fixes

---

## Technical Considerations

### Session Management
- Implement UUID generation for guest sessions
- Store session_id in localStorage
- Merge guest cart to user cart on login
- Handle session expiration

### Error Handling
- Consistent error messages across all pages
- Retry logic for failed requests
- User-friendly error displays
- Loading states for all async operations

### State Management
- Consider using React Query or SWR for server state
- Optimize re-renders in contexts
- Implement optimistic updates where appropriate

### Performance
- Implement virtual scrolling for large lists
- Image lazy loading
- Code splitting for admin routes
- Cache strategy for API responses

### Security
- CSRF protection for admin actions
- Input sanitization for all forms
- Secure token storage (consider httpOnly cookies)
- Rate limiting awareness

### Accessibility
- Keyboard navigation support
- Screen reader compatibility
- ARIA labels on all interactive elements
- Color contrast compliance

---

## Testing Strategy

1. **Unit Tests** - API client functions
2. **Integration Tests** - Context integration
3. **E2E Tests** - Critical user flows (checkout, order placement)
4. **Visual Regression Tests** - UI consistency

---

## Dependencies to Consider Adding

- **Data Fetching:** `@tanstack/react-query` or `swr`
- **Forms:** `react-hook-form` + `zod` for validation
- **Date Handling:** `date-fns` or `dayjs`
- **PDF Generation:** `html2canvas` + `jspdf` for order printing
- **Charts:** `recharts` for admin dashboards
- **Image Handling:** `next/image` optimization

---

## Documentation

- API integration guide
- Component usage documentation
- State management patterns
- Deployment checklist

---

This plan provides a comprehensive roadmap to complete frontend implementation, covering all missing features from API while maintaining code quality, user experience, and performance. The phased approach allows for incremental delivery and feedback.

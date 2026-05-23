# Test Plan - labetkm-frontend

## Overview
This document outlines the testing strategy for the labetkm e-commerce frontend application using Testsprite.

## Testing Scope

### 1. User Authentication Flow

#### 1.1 Registration
- [ ] Verify registration form validates all required fields
- [ ] Test password minimum length validation (8 characters)
- [ ] Verify email format validation
- [ ] Test successful user registration
- [ ] Verify activation token is received
- [ ] Test duplicate email registration error handling
- [ ] Verify phone number format validation

#### 1.2 Login
- [ ] Verify email and password authentication
- [ ] Test JWT token storage in localStorage
- [ ] Verify successful login redirects to home page
- [ ] Test invalid credentials error handling
- [ ] Test user session persistence across page refreshes

#### 1.3 Logout
- [ ] Verify logout clears authentication state
- [ ] Test JWT token removal from localStorage
- [ ] Verify redirect to home page after logout
- [ ] Test cart persistence after logout

#### 1.4 Profile Management
- [ ] Verify user profile data display
- [ ] Test profile update functionality
- [ ] Verify profile photo upload (if available)

---

### 2. Product Catalog

#### 2.1 Product Listing (Home Page)
- [ ] Verify products load with loading indicator
- [ ] Test pagination (Load More button)
- [ ] Verify product grid layout (1-4 columns responsive)
- [ ] Test empty state handling (no products)
- [ ] Verify error state handling (API failure)
- [ ] Test product card hover effects
- [ ] Verify product details display (name, price, image)

#### 2.2 Product Search
- [ ] Verify search functionality from header
- [ ] Test search results page
- [ ] Verify empty search results handling
- [ ] Test search with special characters
- [ ] Verify search result pagination

#### 2.3 Product Categories
- [ ] Verify categories list loads
- [ ] Test category filtering
- [ ] Verify products filtered by category
- [ ] Test category navigation

#### 2.4 Product Details Page
- [ ] Verify product detail page loads for valid ID
- [ ] Test 404 handling for invalid product ID
- [ ] Verify product information display
- [ ] Test add to cart from detail page
- [ ] Verify product images display
- [ ] Test related products section (if available)

---

### 3. Shopping Cart

#### 3.1 Cart Operations
- [ ] Verify add to cart functionality from product list
- [ ] Verify add to cart functionality from product details
- [ ] Test cart item quantity increment
- [ ] Test cart item quantity decrement
- [ ] Test removing items from cart
- [ ] Verify cart persistence in localStorage
- [ ] Test empty cart state

#### 3.2 Cart Calculations
- [ ] Verify subtotal calculation
- [ ] Test delivery fee calculation:
  - Orders ≤ $5.00: $0.25
  - Orders ≤ $20.00: $0.50
  - Orders > $20.00: Free delivery
- [ ] Verify total price calculation (subtotal + delivery)
- [ ] Test calculations update on quantity changes
- [ ] Test cart count badge in header

#### 3.3 Cart Navigation
- [ ] Verify cart page loads correctly
- [ ] Test navigation from cart to home
- [ ] Test continue shopping button

---

### 4. Order Management (Authenticated)

#### 4.1 Order Creation
- [ ] Verify order creation from cart
- [ ] Test address selection for order
- [ ] Verify order confirmation page
- [ ] Test order placement with empty cart error
- [ ] Verify cart clears after successful order

#### 4.2 Order History
- [ ] Verify order history loads for authenticated user
- [ ] Test order list display
- [ ] Verify order status display
- [ ] Test navigation to order details
- [ ] Verify empty order history state

#### 4.3 Order Tracking
- [ ] Verify active orders load
- [ ] Test order status updates display
- [ ] Verify tracking information display
- [ ] Test empty active orders state

#### 4.4 Order Details
- [ ] Verify order details page loads
- [ ] Test order items display
- [ ] Verify order total calculation
- [ ] Test shipping address display
- [ ] Verify order status timeline

---

### 5. Address Management (Authenticated)

#### 5.1 Address CRUD
- [ ] Verify address list loads
- [ ] Test adding new address
- [ ] Verify address form validation
- [ ] Test editing existing address
- [ ] Test deleting address
- [ ] Verify default address setting

#### 5.2 Address Selection
- [ ] Verify address selection in checkout
- [ ] Test multiple addresses display
- [ ] Verify default address is pre-selected

---

### 6. UI/UX Components

#### 6.1 Header Component
- [ ] Verify navigation links work (Shop, Categories, Deals)
- [ ] Test search bar functionality
- [ ] Verify cart count badge updates
- [ ] Test user authentication state display
- [ ] Verify mobile menu (responsive)
- [ ] Test logo navigation to home

#### 6.2 Footer Component
- [ ] Verify all links work
- [ ] Test social media icons
- [ ] Verify newsletter signup form (if functional)

#### 6.3 Activation Banner
- [ ] Verify banner displays for unactivated users
- [ ] Test banner dismissal (if available)
- [ ] Verify banner content accuracy

#### 6.4 Toast Notifications
- [ ] Verify success toast displays
- [ ] Verify error toast displays
- [ ] Test toast auto-dismissal
- [ ] Verify toast positioning and animation

---

### 7. Responsive Design

#### 7.1 Mobile (< 768px)
- [ ] Test header navigation (hamburger menu)
- [ ] Verify single column product grid
- [ ] Test responsive cart page
- [ ] Verify form layouts on mobile
- [ ] Test touch interactions

#### 7.2 Tablet (768px - 1024px)
- [ ] Verify 2 column product grid
- [ ] Test responsive layouts
- [ ] Verify component scaling

#### 7.3 Desktop (> 1024px)
- [ ] Verify 3-4 column product grid
- [ ] Test full feature availability
- [ ] Verify hover effects

---

### 8. Error Handling

#### 8.1 Network Errors
- [ ] Test offline state handling
- [ ] Verify API timeout handling
- [ ] Test retry functionality (e.g., load products)

#### 8.2 Validation Errors
- [ ] Test form validation error messages
- [ ] Verify error display styling
- [ ] Test error recovery

#### 8.3 404 Errors
- [ ] Test invalid routes
- [ ] Verify 404 page display
- [ ] Test navigation back to home

---

### 9. State Management

#### 9.1 AuthContext
- [ ] Verify authentication state persists
- [ ] Test user data storage
- [ ] Verify logout clears state
- [ ] Test login updates state

#### 9.2 CartContext
- [ ] Verify cart items persist across routes
- [ ] Test cart updates reflect in UI
- [ ] Verify localStorage synchronization
- [ ] Test cart operations update state correctly

#### 9.3 AddressContext
- [ ] Verify addresses load for authenticated users
- [ ] Test address CRUD operations
- [ ] Verify address selection state

#### 9.4 ToastContext
- [ ] Verify toast notifications display
- [ ] Test multiple toast queue
- [ ] Verify toast removal from queue

---

### 10. Security

#### 10.1 Authentication
- [ ] Verify protected routes redirect to login
- [ ] Test JWT token expires handling
- [ ] Verify token storage in localStorage (not cookies)
- [ ] Test token attached to API requests

#### 10.2 Data Validation
- [ ] Verify server validation errors display
- [ ] Test XSS prevention in inputs
- [ ] Verify CSRF protection (if applicable)

---

### 11. Performance

#### 11.1 Load Times
- [ ] Verify initial page load performance
- [ ] Test product list load performance
- [ ] Verify image loading optimization
- [ ] Test lazy loading for products

#### 11.2 Interactions
- [ ] Test cart update responsiveness
- [ ] Verify form submission performance
- [ ] Test navigation smoothness

---

### 12. Cross-Browser Compatibility
- [ ] Test on Chrome
- [ ] Test on Firefox
- [ ] Test on Safari
- [ ] Test on Edge (if available)

---

## Test Data Requirements

### Test Users
1. **Unauthenticated User**: Basic browsing, cart operations
2. **Registered User**: Full order flow, profile management
3. **Admin User** (if applicable): Admin features

### Test Products
- Low price product (< $5)
- Medium price product ($5-$20)
- High price product (> $20)
- Multiple products for pagination testing

### Test Addresses
- Default address
- Multiple addresses for selection testing

---

## Test Execution Notes

### Prerequisites
- Backend API running at `http://localhost:8080/v1`
- Frontend dev server running at `http://localhost:3000`
- Clean browser state before tests

### Test Environment
- Use Testsprite's automated browser testing
- Configure viewport sizes for responsive tests
- Use test data isolation (cleanup after tests)

### Known Limitations
- Some tests may require mocked API responses
- Email activation flow may need manual verification
- Payment integration tests (if implemented) require sandbox

---

## Priority Matrix

| Feature | Priority | Notes |
|---------|----------|-------|
| Authentication Flow | High | Critical for user access |
| Cart Operations | High | Core e-commerce functionality |
| Product Catalog | High | Primary user interface |
| Order Creation | High | Revenue-generating flow |
| Responsive Design | Medium | Important for mobile users |
| Error Handling | Medium | Improves user experience |
| Profile Management | Medium | Secondary features |
| Address Management | Low | Nice-to-have features |

---

## Success Criteria

### Critical Path Tests
- User can register → login → browse → add to cart → checkout → view order
- All protected routes redirect unauthenticated users
- Cart persists correctly across sessions
- API errors display user-friendly messages

### Performance Benchmarks
- Page load < 3 seconds
- Product list load < 2 seconds
- Cart updates < 500ms

### Bug-Free State
- Zero JavaScript errors in console
- All forms validate correctly
- No broken links or images

---

## Next Steps

1. Review and approve this test plan
2. Configure Testsprite with project settings
3. Generate test scripts based on this plan
4. Execute automated tests
5. Review test results and fix issues
6. Retest until all critical tests pass

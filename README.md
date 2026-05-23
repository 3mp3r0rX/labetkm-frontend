# labetkm-frontend

Frontend for the labetkm e-commerce platform, built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- **User Authentication**: Login, Register, and JWT token management
- **Product Catalog**: Browse products from the API with loading and error states
- **Shopping Cart**: Add to cart, update quantities, remove items
- **Responsive Design**: Mobile-first approach with beautiful UI
- **Real-time Cart Updates**: Cart items persisted in localStorage
- **Type Safety**: Full TypeScript support with type definitions for all API responses

## API Integration

The frontend connects to the [labetkm API](https://github.com/veirtex/labetkm/blob/dev/docs/API.md) at `http://localhost:8080/v1`

### Available Endpoints

#### Authentication
- `POST /v1/authentication/user` - Register new user
- `POST /v1/authentication/token` - Login user
- `GET /v1/users/profile` - Get user profile (auth required)

#### Products
- `GET /v1/products/` - List products (with pagination)
- `GET /v1/products/:id` - Get product details
- `POST /v1/products/search` - Search products

#### Categories
- `GET /v1/categories/` - List categories

#### Orders
- `POST /v1/orders/` - Create order (auth required)
- `GET /v1/orders/history` - Get order history (auth required)
- `GET /v1/orders/tracker` - Track active orders (auth required)
- `GET /v1/orders/:id` - Get order details (auth required)

## Project Structure

```
labetkm-frontend/
├── app/                    # Next.js app directory
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Home page with product listing
│   ├── login/              # Login page
│   ├── register/           # Registration page
│   ├── cart/              # Shopping cart page
│   └── globals.css        # Global styles
├── components/             # React components
│   ├── Header.tsx         # Navigation header with cart count
│   ├── Footer.tsx         # Footer component
│   └── ProductCard.tsx   # Product display card
├── contexts/              # React contexts
│   ├── AuthContext.tsx     # Authentication state management
│   └── CartContext.tsx    # Shopping cart state management
├── lib/                   # API clients and utilities
│   ├── api.ts            # Base API client with error handling
│   ├── auth.ts           # Authentication API calls
│   ├── products.ts       # Products API calls
│   └── orders.ts        # Orders API calls
├── types/                 # TypeScript type definitions
│   └── api.ts           # API response types
└── .env.local            # Environment variables (not committed)
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running at `http://localhost:8080`

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd labetkm-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` and set your API URL:
```env
NEXT_PUBLIC_API_URL=http://localhost:8080/v1
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Usage

### User Registration

1. Navigate to `/register`
2. Fill in all required fields:
   - First name, Last name
   - Email address
   - Phone number
   - Password (minimum 8 characters)
   - Address (street, city, house number, type)
3. Click "Create Account"
4. You'll receive an activation token

### User Login

1. Navigate to `/login`
2. Enter your email and password
3. Click "Sign In"

### Shopping

1. Browse products on the home page
2. Click "Add to Cart" on any product
3. Navigate to `/cart` to view your cart
4. Update quantities or remove items
5. See cart total with delivery fee calculated automatically

### Delivery Fees

- Orders ≤ $5.00: $0.25
- Orders ≤ $20.00: $0.50
- Orders > $20.00: Free delivery

## State Management

### AuthContext

Manages user authentication state:
- `isAuthenticated`: Boolean indicating if user is logged in
- `token`: JWT token stored in localStorage
- `user`: User profile data
- `login()`: Authenticate user
- `register()`: Register new user
- `logout()`: Clear authentication state

### CartContext

Manages shopping cart state:
- `items`: Array of cart items with products
- `totalItems`: Total quantity of items
- `totalPrice`: Subtotal before delivery
- `addToCart()`: Add product to cart
- `removeFromCart()`: Remove product from cart
- `updateQuantity()`: Change product quantity
- `clearCart()`: Empty the cart

Cart items are automatically persisted to localStorage.

## API Client

The base API client (`lib/api.ts`) provides:
- Automatic error handling with `ApiError` class
- JSON request/response parsing
- JWT token attachment via Authorization header
- Configurable base URL via environment variable

Example usage:
```typescript
import { productsApi } from "@/lib/products";

const products = await productsApi.getProducts(20, 0);
const product = await productsApi.getProduct("prod123");
const searchResults = await productsApi.searchProducts("speaker");
```

## Styling

The project uses Tailwind CSS with custom brand colors:
- `brand-primary`: #6366f1 (indigo)
- `brand-secondary`: #8b5cf6 (violet)
- `brand-accent`: #06b6d4 (cyan)
- `brand-dark`: #0f172a (slate)

## Components

### Header
- Navigation links (Shop, Categories, Deals)
- Search bar
- User authentication state
- Shopping cart with item count

### ProductCard
- Product image
- Product name
- Price
- Add to cart button
- Hover effects

### Footer
- Company information
- Navigation links
- Social media icons
- Newsletter signup

## Error Handling

All API errors are caught and displayed to users:
- Network errors
- Validation errors (400)
- Authentication errors (401)
- Not found errors (404)
- Server errors (500)

Loading states are displayed for:
- Initial page load
- Product fetching
- Form submissions

## Security

- JWT tokens stored in localStorage
- Authorization header attached to protected requests
- Environment variables for API configuration
- HTTPS recommended for production

## Future Enhancements

- [ ] Product detail pages
- [ ] Order history page
- [ ] Order tracking page
- [ ] Search functionality
- [ ] Category filtering
- [ ] Checkout flow
- [ ] Payment integration
- [ ] User profile page
- [ ] Password reset
- [ ] Email verification
- [ ] Product reviews and ratings

## License

[Add your license here]

# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Development Commands

### Environment Setup
```bash
# Install dependencies
npm install

# Copy environment file and configure database URL
copy .env.example .env
# Edit .env to set your PostgreSQL connection string and other config
```

### Database Operations
```bash
# Initialize database with tables and sample data
npm run db:init

# The database uses PostgreSQL (Neon hosting) with tables:
# - users (authentication, profile info)
# - products (food items with prices, images, ratings)
# - orders (order records with status tracking)
# - order_items (individual items within orders)
```

### Running the Application
```bash
# Production server
npm start

# Development server with auto-reload
npm run dev

# Access at http://localhost:3000
```

### Testing Database Connection
Once the server is running, you can verify the database connection by checking the console output or hitting any API endpoint like `GET /api/products`.

## Architecture Overview

### Tech Stack
- **Backend**: Node.js + Express.js serving REST API and static files
- **Database**: PostgreSQL (hosted on Neon) with pg driver
- **Frontend**: Vanilla JavaScript, HTML5, CSS3 (no frameworks)
- **Authentication**: bcrypt for password hashing, localStorage for client state
- **UI Components**: Swiper.js for testimonials carousel

### API Structure
The Express server (`server.js`) provides a REST API with three main route groups:
- `/api/auth/*` - User registration and login endpoints
- `/api/products/*` - Product catalog operations
- `/api/orders/*` - Order creation and retrieval

### Frontend Architecture
The client-side is organized as multiple JavaScript modules:
- `main.js` - Product display, shopping cart logic, search functionality
- `user.js` - Authentication forms, profile menu, user state management
- `*.html` - Static pages (index, sign-in, sign-up)

### Data Flow
1. **Product Loading**: Frontend fetches products from `/api/products`, falls back to hardcoded data if API fails
2. **Shopping Cart**: Client-side cart state stored in memory, submitted to API on checkout
3. **Authentication**: Login/register via API, user data cached in localStorage
4. **Order Processing**: Cart contents sent to `/api/orders` with user ID for transaction processing

### Key Design Patterns
- **API-First with Graceful Degradation**: Frontend works offline with fallback data if API is unavailable
- **Transaction Safety**: Order creation uses database transactions to ensure data consistency
- **Responsive Design**: CSS uses modern techniques for mobile-first responsive layout
- **Authentication State**: Uses localStorage for user session persistence across page loads

### Database Schema Notes
- Products use both internal `id` (SERIAL) and external `product_id` (VARCHAR) for frontend compatibility
- Orders link to users via foreign key with CASCADE delete
- Order items reference both orders and products with quantity and price snapshot
- Indexes on email, product_id, user_id, and order_id for query performance

### Environment Variables Required
- `DATABASE_URL` - PostgreSQL connection string (required)
- `PORT` - Server port (defaults to 3000)
- `JWT_SECRET` - Security key (not currently used but planned)

### Static Assets
All product images stored in `./img/` directory and served statically by Express. Database contains relative paths to these images.
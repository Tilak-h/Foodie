# 🍔 Foodie - Food Order System

A modern, responsive food ordering website with full database integration using Node.js, Express, and PostgreSQL.

## ✨ Features

- 🛍️ **Guest Browsing** - Browse menu without registration
- 🔐 **User Authentication** - Secure registration and login
- 🛒 **Shopping Cart** - Add/remove items with real-time updates
- 🔍 **Smart Search** - Search and filter food items
- 📱 **Responsive Design** - Works on all devices
- 💾 **Database Integration** - PostgreSQL with Neon hosting
- 🎨 **Modern UI** - Clean and intuitive interface

## 🚀 Technologies Used

### Frontend
- HTML5
- CSS3 
- Vanilla JavaScript
- Font Awesome Icons
- Swiper.js for testimonials

### Backend
- Node.js
- Express.js
- PostgreSQL (Neon Database)
- bcrypt for password hashing
- CORS enabled

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/Foodie.git
   cd Foodie
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL=your_postgresql_connection_string
   PORT=3000
   JWT_SECRET=your_secret_key
   ```

4. **Initialize Database**
   ```bash
   npm run db:init
   ```

5. **Start the server**
   ```bash
   npm start
   ```

6. **Access the application**
   Open `http://localhost:3000` in your browser

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders/user/:userId` - Get user orders

## 🗂️ Project Structure

```
Foodie/
├── database/
│   ├── init.js          # Database initialization
│   └── schema.sql       # Database schema
├── img/                 # Product images
├── index.html          # Main page
├── sign-in.html        # Login page
├── sign-up.html        # Registration page
├── main.js             # Main application logic
├── user.js             # User authentication logic
├── server.js           # Express server
├── Style.css           # Styles
├── package.json        # Dependencies
└── README.md          # This file
```

## 🍕 Menu Items

Our delicious menu includes:
- Double Chicken Burger - ₹200
- Pizza - ₹150
- Sandwich - ₹120
- Fried Chicken - ₹180
- Spaghetti - ₹130
- Lasagna - ₹160
- Spring Roll - ₹90
- Chicken Roll - ₹110

## 🔧 Development

### Available Scripts
- `npm start` - Start the production server
- `npm run dev` - Start development server with nodemon
- `npm run db:init` - Initialize database with sample data

### Database Schema
The application uses PostgreSQL with the following tables:
- `users` - User information and authentication
- `products` - Food items and details
- `orders` - Order records
- `order_items` - Individual order items

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 📞 Contact

For any questions or support, please reach out to the development team.

---

**Enjoy your meal! 🍽️**
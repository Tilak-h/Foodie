const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files from current directory

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('Error connecting to database:', err.stack);
  } else {
    console.log('Connected to Neon PostgreSQL database successfully');
    release();
  }
});

// Helper function to handle database errors
const handleDBError = (res, error, message = 'Database error') => {
  console.error(message, error);
  res.status(500).json({ error: message });
};

// =============================================================================
// USER AUTHENTICATION ROUTES
// =============================================================================

// User Registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, email, phone, address, password } = req.body;
    
    // Validation
    if (!fullName || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    
    // Check if user already exists
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }
    
    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    
    // Insert new user
    const result = await pool.query(
      'INSERT INTO users (full_name, email, phone, address, password_hash) VALUES ($1, $2, $3, $4, $5) RETURNING id, full_name, email, phone, address, created_at',
      [fullName, email, phone || null, address || null, passwordHash]
    );
    
    const user = result.rows[0];
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        createdAt: user.created_at
      }
    });
    
  } catch (error) {
    handleDBError(res, error, 'Error registering user');
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    // Find user by email
    const result = await pool.query(
      'SELECT id, full_name, email, phone, address, password_hash FROM users WHERE email = $1',
      [email]
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    const user = result.rows[0];
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    // Return user data (excluding password hash)
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone,
        address: user.address
      }
    });
    
  } catch (error) {
    handleDBError(res, error, 'Error during login');
  }
});

// =============================================================================
// PRODUCTS ROUTES
// =============================================================================

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, product_id, name, price, image, rating, description FROM products ORDER BY name'
    );
    
    // Format products to match frontend expectations
    const products = result.rows.map(product => ({
      id: product.product_id, // Use product_id as id for frontend compatibility
      name: product.name,
      price: parseFloat(product.price),
      image: product.image,
      rating: product.rating,
      desc: product.description
    }));
    
    res.json({ success: true, products });
  } catch (error) {
    handleDBError(res, error, 'Error fetching products');
  }
});

// Get single product
app.get('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT id, product_id, name, price, image, rating, description FROM products WHERE product_id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const product = result.rows[0];
    res.json({
      success: true,
      product: {
        id: product.product_id,
        name: product.name,
        price: parseFloat(product.price),
        image: product.image,
        rating: product.rating,
        desc: product.description
      }
    });
  } catch (error) {
    handleDBError(res, error, 'Error fetching product');
  }
});

// =============================================================================
// ORDERS ROUTES
// =============================================================================

// Create new order
app.post('/api/orders', async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { userId, items } = req.body; // items: [{ productId, quantity, price }]
    
    if (!userId || !items || items.length === 0) {
      return res.status(400).json({ error: 'User ID and items are required' });
    }
    
    await client.query('BEGIN');
    
    // Calculate total amount
    let totalAmount = 0;
    for (const item of items) {
      totalAmount += item.quantity * item.price;
    }
    
    // Insert order
    const orderResult = await client.query(
      'INSERT INTO orders (user_id, total_amount) VALUES ($1, $2) RETURNING id',
      [userId, totalAmount]
    );
    const orderId = orderResult.rows[0].id;
    
    // Insert order items
    for (const item of items) {
      // Get the internal product ID
      const productResult = await client.query(
        'SELECT id FROM products WHERE product_id = $1',
        [item.productId]
      );
      
      if (productResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: `Product ${item.productId} not found` });
      }
      
      const productId = productResult.rows[0].id;
      
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [orderId, productId, item.quantity, item.price]
      );
    }
    
    await client.query('COMMIT');
    
    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      orderId,
      totalAmount
    });
    
  } catch (error) {
    await client.query('ROLLBACK');
    handleDBError(res, error, 'Error creating order');
  } finally {
    client.release();
  }
});

// Get user orders
app.get('/api/orders/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const result = await pool.query(`
      SELECT 
        o.id,
        o.total_amount,
        o.status,
        o.order_date,
        json_agg(
          json_build_object(
            'productName', p.name,
            'quantity', oi.quantity,
            'price', oi.price,
            'image', p.image
          )
        ) as items
      FROM orders o
      JOIN order_items oi ON o.id = oi.order_id
      JOIN products p ON oi.product_id = p.id
      WHERE o.user_id = $1
      GROUP BY o.id, o.total_amount, o.status, o.order_date
      ORDER BY o.order_date DESC
    `, [userId]);
    
    const orders = result.rows.map(order => ({
      id: order.id,
      totalAmount: parseFloat(order.total_amount),
      status: order.status,
      orderDate: order.order_date,
      items: order.items
    }));
    
    res.json({ success: true, orders });
  } catch (error) {
    handleDBError(res, error, 'Error fetching orders');
  }
});

// =============================================================================
// STATIC FILE SERVING
// =============================================================================

// Serve HTML files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/sign-in', (req, res) => {
  res.sendFile(path.join(__dirname, 'sign-in.html'));
});

app.get('/sign-up', (req, res) => {
  res.sendFile(path.join(__dirname, 'sign-up.html'));
});

// =============================================================================
// ERROR HANDLING
// =============================================================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// =============================================================================
// SERVER START
// =============================================================================

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('API endpoints:');
  console.log('  POST /api/auth/register - User registration');
  console.log('  POST /api/auth/login    - User login');
  console.log('  GET  /api/products      - Get all products');
  console.log('  GET  /api/products/:id  - Get single product');
  console.log('  POST /api/orders        - Create order');
  console.log('  GET  /api/orders/user/:userId - Get user orders');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down server...');
  await pool.end();
  process.exit(0);
});
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
// Middleware to verify JWT tokens before processing sensitive requests
const verifyToken = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ message: 'Access Denied. Please log in first.' });

    try {
        // Strip out 'Bearer ' if present in the header string
        const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
        const verified = jwt.verify(cleanToken, 'secret_key_123');
        req.user = verified; // Attaches user ID to the request object
        next();
    } catch (err) {
        res.status(400).json({ message: 'Invalid or expired login session.' });
    }
};
// Middleware 
app.use(cors());
app.use(express.json()); // Allows our server to seamlessly process incoming JSON data strings

// Connect to your local MongoDB Database Engine
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/bookstore';
mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB Vault Connected successfully!'))
    .catch(err => console.error('Database Connection Error:', err));

// Standard Test Route
app.get('/', (req, res) => {
    res.send('Bookstore API Backend Engine is running smoothly.');
});
const Book = require('./models/Book');

// API Endpoint 1: Fetch every single book in our inventory
app.get('/api/books', async (req, res) => {
    try {
        const books = await Book.find();
        res.json(books);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API Endpoint 2: Insert a new book record permanently into the cluster
app.post('/api/books', async (req, res) => {
    try {
        const newBook = new Book(req.body);
        const savedBook = await newBook.save();
        res.json(savedBook);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});
// Configure server to listen for network requests
const User = require('./models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// API Endpoint 3: User Registration
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        // Check if user already exists
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User already exists' });

        // Encrypt password securely
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({ username, email, password: hashedPassword });
        await user.save();

        res.status(201).json({ message: 'User registered successfully!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API Endpoint 4: User Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        // Verify password
        const isMatch = await bcrypt.compare(password, user['password']);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        // Create a secure token (JWT)
        const token = jwt.sign({ id: user._id }, 'secret_key_123', { expiresIn: '1h' });

        res.json({ token, username: user.username, message: 'Logged in successfully!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
const Order = require('./models/Order');

// API Endpoint 5: Secure Order Checkout
app.post('/api/orders/checkout', verifyToken, async (req, res) => {
    try {
        const { cartItems } = req.body;
        if (!cartItems || cartItems.length === 0) {
            return res.status(400).json({ message: "Your shopping cart is empty." });
        }

        // Calculate total securely on the backend server side
        const totalPrice = cartItems.reduce((sum, item) => sum + item.price, 0);

        const newOrder = new Order({
            userId: req.user.id, // Extracted safely from the JWT token signature
            books: cartItems.map(item => ({ title: item.title, price: item.price })),
            totalPrice: totalPrice
        });

        await newOrder.save();
        res.status(201).json({ message: 'Order placed successfully! Transaction recorded.', order: newOrder });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API Endpoint 6: Fetch past orders for the logged-in user
app.get('/api/orders/history', verifyToken, async (req, res) => {
    try {
        const userOrders = await Order.find({ userId: req.user.id }).sort({ purchaseDate: -1 });
        res.json(userOrders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server executing safely on port ${PORT}`);
});
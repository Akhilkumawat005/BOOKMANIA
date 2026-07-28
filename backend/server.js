const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Import Database Models
const Book = require('./models/Book');
const User = require('./models/User');
const Order = require('./models/Order');

// Initialize Express App
const app = express();

// Middleware 
app.use(cors());
app.use(express.json()); 

// Connect to MongoDB Database
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/bookstore';
mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB Vault Connected successfully!'))
    .catch(err => console.error('Database Connection Error:', err));

// --- JWT Verification Middleware ---
const verifyToken = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ message: 'Access Denied. Please log in first.' });

    try {
        const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
        const verified = jwt.verify(cleanToken, 'secret_key_123');
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).json({ message: 'Invalid or expired login session.' });
    }
};

// --- API ENDPOINTS ---

// Root Health Route
app.get('/', (req, res) => {
    res.send('Bookstore API Backend Engine is running smoothly.');
});

// 1. Fetch All Books
app.get('/api/books', async (req, res) => {
    try {
        const books = await Book.find();
        res.json(books);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Add / Seed New Book Item
app.post('/api/books', async (req, res) => {
    try {
        const newBook = new Book(req.body);
        const savedBook = await newBook.save();
        res.status(201).json(savedBook);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 3. User Registration (Create Account)
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User with this email already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({ username, email, password: hashedPassword });
        await user.save();

        res.status(201).json({ message: 'Account created successfully! Please sign in.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. User Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid email or password' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid email or password' });

        const token = jwt.sign({ id: user._id }, 'secret_key_123', { expiresIn: '1h' });
        res.json({ token, username: user.username, message: 'Logged in successfully!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. Secure Checkout (Requires JWT)
app.post('/api/orders/checkout', verifyToken, async (req, res) => {
    try {
        const { cartItems } = req.body;
        if (!cartItems || cartItems.length === 0) {
            return res.status(400).json({ message: "Shopping cart is empty." });
        }

        const totalPrice = cartItems.reduce((sum, item) => sum + item.price, 0);

        const newOrder = new Order({
            userId: req.user.id,
            books: cartItems.map(item => ({ title: item.title, price: item.price })),
            totalPrice: totalPrice
        });

        await newOrder.save();
        res.status(201).json({ message: 'Order placed successfully!', order: newOrder });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. User Order History (Requires JWT)
app.get('/api/orders/history', verifyToken, async (req, res) => {
    try {
        const userOrders = await Order.find({ userId: req.user.id }).sort({ purchaseDate: -1 });
        res.json(userOrders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start Backend Engine
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server executing safely on port ${PORT}`);
});
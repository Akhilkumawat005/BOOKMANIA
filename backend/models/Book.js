const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, default: 'Tech Lead' },
    originalPrice: { type: Number, default: 999 },
    discountPrice: { type: Number },
    price: { type: Number, required: true },
    // Make imagePath optional or give it a fallback default so validation never fails
    imagePath: { type: String, default: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80' },
    imageUrl: { type: String },
    category: { type: String, default: 'General' },
    badge: { type: String, default: 'BESTSELLER' },
    format: { type: String, default: 'Paperback' },
    rating: { type: Number, default: 4.8 },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Book', BookSchema);              
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const DEFAULT_BOOK_COVER = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

function App() {
  const [books, setBooks] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  
  // Auth & View States
  const [user, setUser] = useState(localStorage.getItem('username') || null);
  const [isRegisterMode, setIsRegisterMode] = useState(false); // Toggle between Login & Register
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [view, setView] = useState('store'); // 'store' | 'orders'

  // Cart Drawer State
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Admin Modal State
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    price: '',
    originalPrice: '',
    category: 'Frontend',
    badge: 'NEW',
    imageUrl: ''
  });

  // Checkout State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = () => {
    axios.get('http://localhost:5000/api/books')
      .then(response => setBooks(response.data))
      .catch(error => console.error('Error fetching inventory:', error));
  };

  // --- Auth Handlers (Login & Register) ---
  const handleAuthSubmit = (e) => {
    e.preventDefault();

    if (isRegisterMode) {
      // Create Account Endpoint Call
      axios.post('http://localhost:5000/api/auth/register', { username, email, password })
        .then(res => {
          toast.success(res.data.message || 'Account created successfully!');
          setIsRegisterMode(false); // Switch to login tab after success
          setPassword('');
        })
        .catch(err => toast.error(err.response?.data?.message || 'Registration failed'));
    } else {
      // Login Endpoint Call
      axios.post('http://localhost:5000/api/auth/login', { email, password })
        .then(res => {
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('username', res.data.username);
          setUser(res.data.username);
          setShowAuthModal(false);
          setPassword('');
          toast.success(`Welcome back to Book Mania, ${res.data.username}! 👋`);
        })
        .catch(err => toast.error(err.response?.data?.message || 'Login failed'));
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setOrders([]);
    setView('store');
    toast.info("Logged out from Book Mania session.");
  };

  // Admin Add Book Handler
  const handleAddBook = (e) => {
    e.preventDefault();
    const finalPrice = Number(newBook.price);
    const origPrice = newBook.originalPrice ? Number(newBook.originalPrice) : Math.round(finalPrice * 1.25);
    const img = newBook.imageUrl.trim() || DEFAULT_BOOK_COVER;

    const payload = {
      title: newBook.title,
      author: newBook.author || 'Tech Lead',
      price: finalPrice,
      discountPrice: finalPrice,
      originalPrice: origPrice,
      category: newBook.category,
      badge: newBook.badge || 'NEW',
      imageUrl: img,
      imagePath: img
    };

    axios.post('http://localhost:5000/api/books', payload)
      .then(res => {
        toast.success(`🎉 Book "${res.data.title}" added to store!`);
        fetchBooks();
        setShowAdminModal(false);
        setNewBook({ title: '', author: '', price: '', originalPrice: '', category: 'Frontend', badge: 'NEW', imageUrl: '' });
      })
      .catch(() => toast.error("Failed to add book to inventory."));
  };

  // Cart & Wishlist Handlers
  const addToCart = (book) => {
    setCart(prev => {
      const idx = prev.findIndex(item => item._id === book._id);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx].quantity += 1;
        return updated;
      }
      return [...prev, { ...book, quantity: 1 }];
    });
  };

  const toggleWishlist = (book) => {
    if (wishlist.some(item => item._id === book._id)) {
      setWishlist(wishlist.filter(item => item._id !== book._id));
      toast.info("Removed from Wishlist.");
    } else {
      setWishlist([...wishlist, book]);
      toast.success("Saved to Wishlist! ❤️");
    }
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item._id === id) {
        const q = item.quantity + delta;
        return q > 0 ? { ...item, quantity: q } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item._id !== id));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + ((item.discountPrice || item.price) * item.quantity), 0);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Checkout Handler
  const processOrder = (e) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      const token = localStorage.getItem('token');
      const checkoutItems = cart.flatMap(item => 
        Array(item.quantity).fill({ title: item.title, price: item.discountPrice || item.price })
      );

      axios.post('http://localhost:5000/api/orders/checkout', 
        { cartItems: checkoutItems },
        { headers: { 'Authorization': `Bearer ${token}` } }
      )
      .then(() => {
        setIsProcessing(false);
        setShowPaymentModal(false);
        setIsCartOpen(false);
        setCart([]);
        toast.success("🎉 Order Placed Successfully!");
      })
      .catch(err => {
        setIsProcessing(false);
        toast.error(err.response?.data?.message || "Checkout failed.");
      });
    }, 1500);
  };

  const loadOrderHistory = () => {
    const token = localStorage.getItem('token');
    axios.get('http://localhost:5000/api/orders/history', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(response => {
      setOrders(response.data);
      setView('orders');
    })
    .catch(() => toast.error("Error loading order history."));
  };

  const categories = ['All', 'Frontend', 'Backend', 'AI & ML', 'System Design', 'Bestsellers'];
  const filteredBooks = books.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (b.author && b.author.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || b.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div style={{ backgroundColor: '#0b0f19', color: '#f8fafc', minHeight: '100vh', width: '100%', position: 'relative' }}>
      <ToastContainer autoClose={2000} theme="dark" />

      {/* 1. Top Announcement Bar */}
      <div style={{ background: 'linear-gradient(90deg, #38bdf8 0%, #818cf8 100%)', color: '#090d16', fontSize: '12px', fontWeight: '800', padding: '8px 20px', textAlign: 'center', letterSpacing: '0.5px' }}>
        ⚡ FREE EXPRESS SHIPPING ON ORDERS OVER ₹500 | USE CODE <span style={{ textDecoration: 'underline' }}>MANIA10</span> FOR 10% OFF
      </div>

      {/* 2. Glassmorphic Book Mania Header */}
      <header style={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 100, borderBottom: '1px solid #1e293b' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px' }}>
          
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setView('store')}>
            <span style={{ fontSize: '32px' }}>📚</span>
            <div>
              <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '900', background: 'linear-gradient(to right, #38bdf8, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1 }}>BOOK MANIA</h1>
              <span style={{ fontSize: '9px', fontWeight: '800', color: '#94a3b8', letterSpacing: '2.5px', textTransform: 'uppercase', display: 'block', marginTop: '3px' }}>Digital Edition Store</span>
            </div>
          </div>

          {/* Search Bar */}
          <div style={{ position: 'relative', flex: 1, maxWidth: '450px' }}>
            <input 
              type="text" 
              placeholder="Search by Title, Author, or Tech Domain..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '12px 45px 12px 20px', backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '30px', color: '#ffffff', fontSize: '13px', outline: 'none' }}
            />
            <span style={{ position: 'absolute', right: '18px', top: '50%', transform: 'translateY(-50%)', fontSize: '15px' }}>🔍</span>
          </div>

          {/* Header Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            
            {/* Admin Add Book Button */}
            <button 
              onClick={() => setShowAdminModal(true)} 
              style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white', border: 'none', padding: '9px 16px', borderRadius: '20px', fontWeight: '800', fontSize: '12px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)' }}
            >
              + Admin Add Book
            </button>

            {/* Wishlist Button */}
            <div style={{ cursor: 'pointer', textAlign: 'center' }}>
              <span style={{ fontSize: '20px', display: 'block' }}>❤️</span>
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8' }}>Wishlist ({wishlist.length})</span>
            </div>

            {/* Header Cart Drawer Trigger */}
            <button 
              onClick={() => setIsCartOpen(true)}
              style={{ position: 'relative', background: '#1e293b', border: '1px solid #334155', color: '#38bdf8', padding: '9px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              🛒 Cart
              {totalCartCount > 0 && (
                <span style={{ background: '#38bdf8', color: '#090d16', fontSize: '11px', fontWeight: '900', borderRadius: '50%', padding: '2px 7px' }}>
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* User Auth Buttons */}
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button onClick={loadOrderHistory} style={{ background: '#1e293b', color: '#38bdf8', border: '1px solid #334155', padding: '8px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}>My Orders</button>
                <button onClick={handleLogout} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}>Logout</button>
              </div>
            ) : (
              <button onClick={() => setShowAuthModal(true)} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '20px', fontWeight: '800', fontSize: '13px', cursor: 'pointer' }}>Sign In / Register</button>
            )}
          </div>
        </div>

        {/* Category Navigation Bar */}
        <div style={{ backgroundColor: '#0f172a', borderTop: '1px solid #1e293b' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', display: 'flex', gap: '30px', overflowX: 'auto' }}>
            {categories.map(cat => (
              <button 
                key={cat} 
                onClick={() => setSelectedCategory(cat)}
                style={{ 
                  padding: '13px 0', 
                  background: 'none', 
                  border: 'none', 
                  borderBottom: selectedCategory === cat ? '3px solid #38bdf8' : '3px solid transparent',
                  color: selectedCategory === cat ? '#38bdf8' : '#94a3b8',
                  fontWeight: selectedCategory === cat ? '800' : '600',
                  fontSize: '12px',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 3. Hero Banner */}
      {view === 'store' && (
        <section style={{ background: 'radial-gradient(circle at top, #1e293b 0%, #0b0f19 100%)', color: 'white', padding: '45px 24px', textAlign: 'center', borderBottom: '1px solid #1e293b' }}>
          <div style={{ maxWidth: '850px', margin: '0 auto' }}>
            <span style={{ background: '#38bdf8', color: '#090d16', padding: '4px 14px', borderRadius: '20px', fontWeight: '900', fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase' }}>OFFICIAL BOOK MANIA CATALOG</span>
            <h2 style={{ fontSize: '32px', fontWeight: '900', margin: '14px 0 10px 0', letterSpacing: '-0.5px' }}>Fuel Your Tech Journey with Top Engineering Titles</h2>
            <p style={{ fontSize: '14px', color: '#94a3b8', margin: '0 auto', lineHeight: '1.6', maxWidth: '650px' }}>Explore handpicked guides on Full-Stack Web Development, System Architecture, AI/ML, and High-Performance Systems.</p>
          </div>
        </section>
      )}

      {/* 4. Full Width Grid Store Workspace */}
      <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '36px 24px' }}>
        {view === 'store' ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '800', color: '#f8fafc' }}>{selectedCategory} Titles <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>({filteredBooks.length})</span></h3>
            </div>

            {/* Clean 4-Column Full-Width Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '24px' }}>
              {filteredBooks.map(book => (
                <div key={book._id} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative' }}>
                  
                  {/* Badge */}
                  <span style={{ position: 'absolute', top: '12px', left: '12px', background: '#2563eb', color: 'white', fontSize: '10px', fontWeight: '800', padding: '3px 8px', borderRadius: '6px', zIndex: 2, textTransform: 'uppercase' }}>
                    {book.badge || book.category || 'BESTSELLER'}
                  </span>

                  {/* Wishlist Button */}
                  <button onClick={() => toggleWishlist(book)} style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(15, 23, 42, 0.8)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', zIndex: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                    {wishlist.some(w => w._id === book._id) ? '❤️' : '🤍'}
                  </button>

                  <div>
                    {/* Image Box */}
                    <div style={{ backgroundColor: '#0f172a', padding: '20px', textAlign: 'center', borderBottom: '1px solid #334155', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img 
                        src={book.imageUrl || book.imagePath || DEFAULT_BOOK_COVER} 
                        alt={book.title} 
                        onError={(e) => { e.target.onerror = null; e.target.src = DEFAULT_BOOK_COVER; }}
                        style={{ maxHeight: '180px', width: 'auto', maxWidth: '100%', objectFit: 'contain', borderRadius: '6px', boxShadow: '0 6px 16px rgba(0,0,0,0.4)' }} 
                      />
                    </div>

                    <div style={{ padding: '18px' }}>
                      <span style={{ fontSize: '10px', color: '#38bdf8', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '4px' }}>{book.format || 'Paperback'}</span>
                      <h4 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: '700', color: '#f8fafc', lineHeight: '1.3', height: '42px', overflow: 'hidden' }}>{book.title}</h4>
                      <p style={{ margin: '0 0 14px 0', fontSize: '12px', color: '#94a3b8' }}>by {book.author || 'Tech Lead'}</p>
                      
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        <span style={{ fontSize: '20px', fontWeight: '800', color: '#38bdf8' }}>₹{book.discountPrice || book.price}</span>
                        {book.originalPrice && (
                          <span style={{ fontSize: '13px', color: '#64748b', textDecoration: 'line-through' }}>₹{book.originalPrice}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '0 18px 18px 18px' }}>
                    <button onClick={() => addToCart(book)} style={{ width: '100%', backgroundColor: '#2563eb', color: '#ffffff', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: '800', fontSize: '12px', cursor: 'pointer' }}>
                      ADD TO CART
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Order History Screen */
          <div style={{ maxWidth: '700px', margin: '0 auto' }}>
            <button onClick={() => setView('store')} style={{ background: '#334155', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', marginBottom: '24px' }}>← Back to Store</button>
            <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '20px' }}>Order Invoices</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map(order => (
                <div key={order._id} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '20px', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '12px', marginBottom: '10px' }}>
                    <span>Order Ref: <b>{order._id}</b></span>
                    <span>Date: {new Date(order.purchaseDate).toLocaleDateString()}</span>
                  </div>
                  <ul style={{ paddingLeft: '20px', margin: '10px 0' }}>
                    {order.books.map((b, i) => (
                      <li key={i} style={{ fontSize: '13px', margin: '4px 0' }}>{b.title} — <b style={{ color: '#38bdf8' }}>₹{b.price}</b></li>
                    ))}
                  </ul>
                  <h4 style={{ margin: '10px 0 0 0', textAlign: 'right', color: '#10b981' }}>Total Paid: ₹{order.totalPrice}</h4>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* 5. Floating Slide-Over Cart Drawer */}
      {isCartOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ width: '400px', maxWidth: '100%', backgroundColor: '#1e293b', height: '100%', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderLeft: '1px solid #334155', boxShadow: '-10px 0 25px rgba(0,0,0,0.5)' }}>
            
            {/* Drawer Header */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '16px', marginBottom: '20px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🛒 Your Shopping Cart</span>
                  <span style={{ background: '#2563eb', color: 'white', fontSize: '11px', fontWeight: '800', padding: '2px 8px', borderRadius: '10px' }}>{totalCartCount}</span>
                </h3>
                <button onClick={() => setIsCartOpen(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '20px', cursor: 'pointer', fontWeight: '800' }}>✕</button>
              </div>

              {/* Items List */}
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
                  <span style={{ fontSize: '48px', display: 'block', marginBottom: '12px' }}>🛒</span>
                  <p style={{ margin: 0, fontSize: '14px', fontWeight: '600' }}>Your cart is empty.</p>
                </div>
              ) : (
                <div style={{ maxHeight: 'calc(100vh - 250px)', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px', paddingRight: '4px' }}>
                  {cart.map(item => (
                    <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#0f172a', borderRadius: '10px', border: '1px solid #334155' }}>
                      <div style={{ maxWidth: '180px' }}>
                        <div style={{ fontSize: '13px', fontWeight: '700', color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</div>
                        <div style={{ fontSize: '13px', color: '#38bdf8', fontWeight: '800', marginTop: '4px' }}>₹{(item.discountPrice || item.price) * item.quantity}</div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#1e293b', padding: '4px', borderRadius: '8px', border: '1px solid #334155' }}>
                        <button onClick={() => updateQuantity(item._id, -1)} style={{ background: '#334155', border: 'none', color: 'white', width: '22px', height: '22px', borderRadius: '4px', cursor: 'pointer', fontWeight: '800' }}>-</button>
                        <span style={{ fontSize: '12px', fontWeight: '800', padding: '0 4px', color: 'white' }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item._id, 1)} style={{ background: '#334155', border: 'none', color: 'white', width: '22px', height: '22px', borderRadius: '4px', cursor: 'pointer', fontWeight: '800' }}>+</button>
                        <button onClick={() => removeFromCart(item._id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', marginLeft: '6px', fontSize: '13px' }}>🗑️</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div style={{ borderTop: '1px dashed #334155', paddingTop: '16px', marginTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: '800', marginBottom: '16px' }}>
                  <span>Subtotal Amount:</span>
                  <span style={{ color: '#10b981' }}>₹{calculateTotal()}</span>
                </div>

                <button 
                  onClick={() => {
                    if (!user) {
                      toast.warn("Please sign in or create an account first!");
                      setShowAuthModal(true);
                      return;
                    }
                    setShowPaymentModal(true);
                  }} 
                  style={{ width: '100%', backgroundColor: '#10b981', color: 'white', border: 'none', padding: '14px', borderRadius: '10px', fontWeight: '800', fontSize: '13px', cursor: 'pointer', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)' }}
                >
                  PROCEED TO CHECKOUT
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. Trust Footer */}
      <footer style={{ backgroundColor: '#0f172a', borderTop: '1px solid #1e293b', marginTop: '60px', padding: '40px 24px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '30px', textAlign: 'center' }}>
          <div>
            <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>📦</span>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: '800', textTransform: 'uppercase' }}>100% ORIGINAL BOOKS</h4>
            <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>Directly sourced from official publishers</p>
          </div>
          <div>
            <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>🚚</span>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: '800', textTransform: 'uppercase' }}>EXPRESS SHIPPING</h4>
            <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>Fast delivery service across 18,000+ PIN codes</p>
          </div>
          <div>
            <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>🔒</span>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: '800', textTransform: 'uppercase' }}>SECURE PAYMENTS</h4>
            <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>PCI-DSS encrypted card & UPI payment sandbox</p>
          </div>
        </div>
      </footer>

      {/* Modals: Admin Add Book */}
      {showAdminModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <form onSubmit={handleAddBook} style={{ backgroundColor: '#1e293b', padding: '32px', borderRadius: '16px', width: '380px', display: 'flex', flexDirection: 'column', gap: '14px', border: '1px solid #334155' }}>
            <h3 style={{ margin: '0 0 4px 0', color: '#10b981', fontSize: '20px', fontWeight: '800' }}>🛠️ Add New Book to Store</h3>
            <p style={{ margin: '0 0 10px 0', color: '#94a3b8', fontSize: '12px' }}>This will immediately POST to your MongoDB database.</p>
            
            <input type="text" placeholder="Book Title *" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} required style={{ padding: '10px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: 'white', fontSize: '13px' }} />
            <input type="text" placeholder="Author Name" value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} style={{ padding: '10px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: 'white', fontSize: '13px' }} />
            
            <div style={{ display: 'flex', gap: '10px' }}>
              <input type="number" placeholder="Price (₹) *" value={newBook.price} onChange={e => setNewBook({...newBook, price: e.target.value})} required style={{ flex: 1, padding: '10px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: 'white', fontSize: '13px' }} />
              <input type="number" placeholder="Original Price (₹)" value={newBook.originalPrice} onChange={e => setNewBook({...newBook, originalPrice: e.target.value})} style={{ flex: 1, padding: '10px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: 'white', fontSize: '13px' }} />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <select value={newBook.category} onChange={e => setNewBook({...newBook, category: e.target.value})} style={{ flex: 1, padding: '10px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: 'white', fontSize: '13px' }}>
                <option value="Frontend">Frontend</option>
                <option value="Backend">Backend</option>
                <option value="AI & ML">AI & ML</option>
                <option value="System Design">System Design</option>
                <option value="Bestsellers">Bestsellers</option>
              </select>

              <select value={newBook.badge} onChange={e => setNewBook({...newBook, badge: e.target.value})} style={{ flex: 1, padding: '10px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: 'white', fontSize: '13px' }}>
                <option value="NEW">NEW</option>
                <option value="BESTSELLER">BESTSELLER</option>
                <option value="HOT">HOT</option>
                <option value="POPULAR">POPULAR</option>
              </select>
            </div>

            <input type="text" placeholder="Cover Image URL (Optional)" value={newBook.imageUrl} onChange={e => setNewBook({...newBook, imageUrl: e.target.value})} style={{ padding: '10px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: 'white', fontSize: '13px' }} />

            <button type="submit" style={{ backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: '800', fontSize: '13px', cursor: 'pointer', marginTop: '6px' }}>Save to Database</button>
            <button type="button" onClick={() => setShowAdminModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px', fontWeight: '700' }}>Cancel</button>
          </form>
        </div>
      )}

      {/* Modals: Authentication (Sign In & Create Account Toggle) */}
      {showAuthModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <form onSubmit={handleAuthSubmit} style={{ backgroundColor: '#1e293b', padding: '32px', borderRadius: '16px', width: '360px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid #334155' }}>
            
            {/* Tab Toggle */}
            <div style={{ display: 'flex', borderBottom: '1px solid #334155', paddingBottom: '12px', gap: '15px' }}>
              <button 
                type="button" 
                onClick={() => setIsRegisterMode(false)} 
                style={{ background: 'none', border: 'none', color: !isRegisterMode ? '#38bdf8' : '#94a3b8', fontSize: '18px', fontWeight: '800', cursor: 'pointer' }}
              >
                Sign In
              </button>
              <button 
                type="button" 
                onClick={() => setIsRegisterMode(true)} 
                style={{ background: 'none', border: 'none', color: isRegisterMode ? '#38bdf8' : '#94a3b8', fontSize: '18px', fontWeight: '800', cursor: 'pointer' }}
              >
                Create Account
              </button>
            </div>

            {/* Username Field (Only visible when Registering) */}
            {isRegisterMode && (
              <input 
                type="text" 
                placeholder="Full Name / Username" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                required 
                style={{ padding: '12px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: 'white', fontSize: '13px' }} 
              />
            )}

            <input 
              type="email" 
              placeholder="Email Address" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
              style={{ padding: '12px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: 'white', fontSize: '13px' }} 
            />

            <input 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              style={{ padding: '12px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: 'white', fontSize: '13px' }} 
            />

            <button type="submit" style={{ backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: '800', fontSize: '13px', cursor: 'pointer' }}>
              {isRegisterMode ? 'Create Account' : 'Login Account'}
            </button>

            <button type="button" onClick={() => setShowAuthModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px', fontWeight: '700' }}>
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Modals: Payment */}
      {showPaymentModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
          <form onSubmit={processOrder} style={{ backgroundColor: '#1e293b', padding: '32px', borderRadius: '16px', width: '360px', border: '1px solid #334155' }}>
            <h3 style={{ margin: '0 0 8px 0', color: '#38bdf8', fontSize: '20px', fontWeight: '800' }}>Book Mania Checkout</h3>
            <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#94a3b8' }}>Amount Payable: <b style={{ color: '#10b981' }}>₹{calculateTotal()}</b></p>
            <input type="text" placeholder="Card Number / UPI ID" required style={{ width: '100%', padding: '12px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: 'white', fontSize: '13px', boxSizing: 'border-box', marginBottom: '16px' }} />
            <button type="submit" disabled={isProcessing} style={{ width: '100%', backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: '800', fontSize: '13px', cursor: 'pointer' }}>
              {isProcessing ? 'Processing Transaction...' : `Pay ₹${calculateTotal()}`}
            </button>
            <button type="button" onClick={() => setShowPaymentModal(false)} style={{ width: '100%', background: 'none', border: 'none', color: '#94a3b8', marginTop: '10px', cursor: 'pointer', fontSize: '12px', fontWeight: '700' }}>Cancel</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
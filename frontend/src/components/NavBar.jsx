// components/Navbar.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaCar, 
  FaShoppingCart, 
  FaUser, 
  FaBars, 
  FaTimes,
  FaSignOutAlt,
  FaListAlt,
  FaTrash
} from 'react-icons/fa';
import LoginForm from '../auth/Login';
import SignupForm from '../auth/SignUp';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/dataMappers';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const { cartItems, cartCount, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  // Check for existing login on component mount
  useEffect(() => {
    const token = localStorage.getItem('userToken');
    const userData = localStorage.getItem('userData');
    
    if (token && userData) {
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
    { name: 'Buy Car', path: '/buy' },
    { name: 'Sell Car', path: '/sell' },
    { name: 'Testimonial', path: '/testimonial' },
    { name: 'Contact', path: '/contact' },
  ];

  const handleLogin = (userData) => {
    setIsLoggedIn(true);
    setUser(userData);
    setShowLogin(false);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    navigate('/');
  };

  const handleSwitchToSignup = () => {
    setShowLogin(false);
    setShowSignup(true);
  };

  const handleSwitchToLogin = () => {
    setShowSignup(false);
    setShowLogin(true);
  };

  const displayName = user?.name || user?.fullName || '';
  const cartLabel = useMemo(() => (cartCount > 9 ? '9+' : cartCount), [cartCount]);

  const handleCartCheckout = (carId) => {
    setShowCart(false);
    navigate(`/checkout/${carId}`);
  };

  return (
    <>
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            
            {/* Logo - Left Side */}
            <Link to="/" className="flex items-center space-x-2">
              <FaCar className="text-blue-600 text-3xl" />
              <span className="font-bold text-2xl text-gray-800">Tru<span className="text-blue-600">Cars</span></span>
            </Link>

            {/* Desktop Navigation Links - Center */}
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Icons - Right Side */}
            <div className="hidden md:flex items-center space-x-6">
              {/* Cart Icon with Badge */}
              <button
                type="button"
                onClick={() => setShowCart((prev) => !prev)}
                className="relative cursor-pointer group"
              >
                <FaShoppingCart className="text-gray-700 text-xl hover:text-blue-600 transition-colors duration-200" />
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartLabel}
                </span>
              </button>
              
              {/* Auth Section */}
              {isLoggedIn ? (
                <div className="relative group">
                  <div className="flex items-center gap-2 cursor-pointer">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {displayName?.charAt(0) || 'U'}
                    </div>
                    <span className="text-gray-700 text-sm hidden lg:block">{displayName?.split(' ')[0]}</span>
                  </div>
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-800">{displayName}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                      <FaUser />
                      My Profile
                    </Link>
                    <Link
                      to="/my-orders"
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                      <FaListAlt />
                      My Orders
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 flex items-center gap-2"
                    >
                      <FaSignOutAlt />
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setShowLogin(true)}
                    className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => setShowSignup(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-700 focus:outline-none"
              >
                {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation Menu */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-100">
              <div className="flex flex-col space-y-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                ))}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCart(true);
                      setIsMenuOpen(false);
                    }}
                    className="relative cursor-pointer"
                  >
                    <FaShoppingCart className="text-gray-700 text-xl hover:text-blue-600" />
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cartLabel}
                    </span>
                  </button>
                  {isLoggedIn ? (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {displayName?.charAt(0) || 'U'}
                      </div>
                      <span className="text-gray-700 text-sm">{displayName?.split(' ')[0]}</span>
                      <button
                        onClick={handleLogout}
                        className="text-red-600 text-sm"
                      >
                        Logout
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          setShowLogin(true);
                          setIsMenuOpen(false);
                        }}
                        className="text-blue-600 font-medium"
                      >
                        Login
                      </button>
                      <button
                        onClick={() => {
                          setShowSignup(true);
                          setIsMenuOpen(false);
                        }}
                        className="bg-blue-600 text-white px-3 py-1 rounded font-medium"
                      >
                        Sign Up
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {showCart && (
        <div className="fixed inset-0 z-50 bg-black/40 px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Your Cart</h2>
                <p className="text-sm text-gray-500">{cartCount} car{cartCount === 1 ? '' : 's'} saved</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCart(false)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
              >
                <FaTimes />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <FaShoppingCart className="mx-auto mb-3 text-3xl text-gray-300" />
                <p className="text-gray-600">Your cart is empty.</p>
                <button
                  type="button"
                  onClick={() => {
                    setShowCart(false);
                    navigate('/buy');
                  }}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
                >
                  Browse Cars
                </button>
              </div>
            ) : (
              <>
                <div className="max-h-[60vh] space-y-3 overflow-y-auto px-5 py-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="rounded-xl border border-gray-200 p-3">
                      <div className="flex gap-3">
                        <img
                          src={item.image}
                          alt={`${item.brand} ${item.model}`}
                          className="h-20 w-24 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-semibold text-gray-800">
                                {item.brand} {item.model}
                              </h3>
                              <p className="text-sm text-gray-500">{item.year || 'Used'} • {item.location || 'N/A'}</p>
                              <p className="mt-1 text-sm font-semibold text-blue-600">{formatPrice(item.price)}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              className="rounded-full p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                              title="Remove from cart"
                            >
                              <FaTrash />
                            </button>
                          </div>
                          <div className="mt-3 flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowCart(false);
                                navigate(`/car/${item.id}`, { state: { car: item } });
                              }}
                              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCartCheckout(item.id)}
                              className="flex-1 rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-black"
                            >
                              Buy Now
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-sm font-medium text-red-600 hover:text-red-700"
                  >
                    Clear Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCart(false);
                      navigate('/buy');
                    }}
                    className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
                  >
                    Add More Cars
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Login Form Modal */}
      <LoginForm
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
        onSwitchToSignup={handleSwitchToSignup}
        onLogin={handleLogin}
      />

      {/* Signup Form Modal */}
      <SignupForm
        isOpen={showSignup}
        onClose={() => setShowSignup(false)}
        onSwitchToLogin={handleSwitchToLogin}
      />
    </>
  );
};

export default Navbar;

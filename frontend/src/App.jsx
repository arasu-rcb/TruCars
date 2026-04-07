import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import NavBar from './components/NavBar';
import Home from './pages/Home';
import Footer from './components/Footer';
import AboutUs from './pages/AboutUs';
import BuyCar from './pages/BuyCar';
import SellCar from './pages/SellCar';
import Testimonials from './pages/Testimonials';
import Contact from './pages/Contact';
import CarDetails from './pages/CarDetails';
import CheckoutPage from './pages/CheckoutPage';
import MyOrders from './pages/MyOrders';
import Profile from './pages/Profile';
import { CartProvider } from './context/CartContext';

function App() {
  return (
    <Router>
      <CartProvider>
        <div className="flex flex-col min-h-screen">
          <NavBar />
          
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/buy" element={<BuyCar />} />
              <Route path="/car/:id" element={<CarDetails />} />
              <Route path="/checkout/:id" element={<CheckoutPage />} />
              <Route path="/sell" element={<SellCar />} />
              <Route path="/testimonial" element={<Testimonials />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/my-orders" element={<MyOrders />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </CartProvider>
    </Router>
  );
}

export default App;

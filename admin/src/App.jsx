import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Components
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import AdminDashboard from './pages/AdminDashboard';
import ManageUsers from './pages/ManageUsers';
import ManageCars from './pages/ManageCars';
import ManageTestimonials from './pages/ManageTestimonials';
import ManageListings from './pages/ManageListings';
import ManageEnquiries from './pages/ManageEnquiries';
import ManageOrders from './pages/ManageOrders';
import ManageBrands from './pages/ManageBrands';
import ManageBuyers from './pages/ManageBuyers';
import ManageSellers from './pages/ManageSellers';
import ManageModels from './pages/ManageModels';
import AdminSettings from './pages/AdminSettings';
import AdminLogin from './pages/AdminLogin';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Route */}
        <Route path="/admin/login" element={<AdminLogin />} />
        
        {/* Protected Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/manage-users" element={<ProtectedRoute><ManageUsers /></ProtectedRoute>} />
        <Route path="/admin/manage-cars" element={<ProtectedRoute><ManageCars /></ProtectedRoute>} />
        <Route path="/admin/manage-testimonials" element={<ProtectedRoute><ManageTestimonials /></ProtectedRoute>} />
        <Route path="/admin/manage-listings" element={<ProtectedRoute><ManageListings /></ProtectedRoute>} />
        <Route path="/admin/manage-enquiries" element={<ProtectedRoute><ManageEnquiries /></ProtectedRoute>} />
        <Route path="/admin/manage-orders" element={<ProtectedRoute><ManageOrders /></ProtectedRoute>} />
        <Route path="/admin/manage-brands" element={<ProtectedRoute><ManageBrands /></ProtectedRoute>} />
        <Route path="/admin/manage-models" element={<ProtectedRoute><ManageModels /></ProtectedRoute>} />
        <Route path="/admin/manage-buyers" element={<ProtectedRoute><ManageBuyers /></ProtectedRoute>} />
        <Route path="/admin/manage-sellers" element={<ProtectedRoute><ManageSellers /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute><AdminSettings /></ProtectedRoute>} />
        
        {/* Fallback Routes */}
        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

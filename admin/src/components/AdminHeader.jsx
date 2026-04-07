// src/admin/components/AdminHeader.jsx
import React, { useState } from 'react';
import { 
  FaCar, 
  FaBars, 
  FaTimes, 
  FaTachometerAlt, 
  FaCarSide, 
  FaListAlt, 
  FaUsers, 
  FaStar, 
  FaEnvelope, 
  FaCog, 
  FaSignOutAlt,
  FaChevronDown,
  FaUserCircle,
  FaShoppingCart,
  FaTags,
  FaUserFriends,
  FaUserTie,
  FaThList
} from 'react-icons/fa';
import { NavLink, useNavigate } from 'react-router-dom';
import AdminFooter from './AdminFooter';

const AdminHeader = ({ sidebarOpen, toggleSidebar }) => {
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    sessionStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    sessionStorage.removeItem('adminData');
    localStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminEmail');
    navigate('/admin/login');
  };

  const navItems = [
    { path: '/admin/dashboard', name: 'Dashboard', icon: <FaTachometerAlt /> },
    { path: '/admin/manage-orders', name: 'Manage Orders', icon: <FaShoppingCart /> },
    { path: '/admin/manage-buyers', name: 'Buyer List', icon: <FaUserFriends /> },
    { path: '/admin/manage-sellers', name: 'Seller List', icon: <FaUserTie /> },
    { path: '/admin/manage-cars', name: 'Manage Cars', icon: <FaCarSide /> },
    { path: '/admin/manage-brands', name: 'Manage Brands', icon: <FaTags /> },
    { path: '/admin/manage-models', name: 'Manage Models', icon: <FaThList /> },
    { path: '/admin/manage-listings', name: 'Manage Listings', icon: <FaListAlt /> },
    { path: '/admin/manage-users', name: 'Manage Users', icon: <FaUsers /> },
    { path: '/admin/manage-testimonials', name: 'Testimonials', icon: <FaStar /> },
    { path: '/admin/manage-enquiries', name: 'Enquiries', icon: <FaEnvelope /> },
    { path: '/admin/settings', name: 'Settings', icon: <FaCog /> },
  ];

  const adminEmail = localStorage.getItem('adminEmail') || sessionStorage.getItem('adminEmail') || 'admin@trucars.com';
  const adminName = adminEmail.split('@')[0];

  return (
    <>
      {/* Header Bar */}
      <header className="admin-header fixed top-0 left-0 right-0 bg-white shadow-md z-30 h-16">
        <div className="flex h-full items-center justify-between px-4 sm:px-6">
          {/* Logo and Toggle Button */}
          <div className="flex items-center gap-4">
            <button
              onClick={toggleSidebar}
              className="lg:hidden text-gray-600 hover:text-gray-800 focus:outline-none"
            >
              {sidebarOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
            
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center">
                <FaCar className="text-white text-sm" />
              </div>
              <span className="font-bold text-xl text-gray-800 hidden sm:block">
                Tru<span className="text-gray-600">Cars</span>
                <span className="text-xs text-gray-500 ml-1">Admin</span>
              </span>
            </div>
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center gap-3 focus:outline-none"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-800">{adminName}</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                <FaUserCircle className="text-gray-600 text-2xl" />
              </div>
              <FaChevronDown className="text-gray-400 text-sm hidden sm:block" />
            </button>

            {/* Dropdown Menu */}
            {showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50 border border-gray-100">
                <div className="px-4 py-2 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-800">{adminName}</p>
                  <p className="text-xs text-gray-500">{adminEmail}</p>
                </div>
                <button
                  onClick={() => {
                    setShowProfileDropdown(false);
                    navigate('/admin/settings');
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <FaCog size={14} /> Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 flex items-center gap-2"
                >
                  <FaSignOutAlt size={14} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Sidebar Navigation */}
      <aside className={`admin-sidebar fixed left-0 top-16 bottom-0 bg-white shadow-lg z-20 overflow-hidden transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <nav className="flex h-full flex-col">
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition duration-200 ${
                    isActive
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
              >
                <span className="text-lg">{item.icon}</span>
                <span className="text-sm font-medium">{item.name}</span>
              </NavLink>
            ))}
            </div>
          </div>

          {/* Logout Button at Bottom */}
          <div className="border-t border-gray-100 px-4 py-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition duration-200"
            >
              <FaSignOutAlt className="text-lg" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-100">
            <AdminFooter />
          </div>
        </nav>
      </aside>
    </>
  );
};

export default AdminHeader;

// src/admin/components/AdminFooter.jsx
import React from 'react';

const AdminFooter = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white px-4 py-3">
      <div className="flex flex-col items-center gap-1 text-xs">
        <p className="text-gray-500 text-center">
          © {currentYear} Trucars
        </p>
        <p className="text-gray-400 text-center">
          Admin Panel v1.0
        </p>
      </div>
    </footer>
  );
};

export default AdminFooter;
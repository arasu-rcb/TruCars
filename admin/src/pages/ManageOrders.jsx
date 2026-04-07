// src/admin/pages/ManageOrders.jsx
import React, { useState, useEffect } from 'react';
import {
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaEye,
  FaSearch,
  FaFilter,
  FaCar,
  FaUser,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaRupeeSign,
  FaCalendarAlt,
  FaCreditCard,
  FaCheck,
  FaTimes,
  FaSpinner,
  FaArrowLeft,
  FaArrowRight,
} from 'react-icons/fa';
import { fetchOrders, updateOrderStatus } from '../../api/adminApi';

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [filters, setFilters] = useState({
    orderStatus: '',
    paymentStatus: '',
    search: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const ordersPerPage = 10;

  useEffect(() => {
    loadOrders();
  }, [currentPage, filters]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: ordersPerPage,
        ...filters,
      };

      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      const response = await fetchOrders(params);
      setOrders(response.data?.orders || []);
      setPagination(response.data?.pagination);
    } catch (apiError) {
      setError(apiError.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus, paymentStatus = null) => {
    try {
      setUpdatingStatus(orderId);
      const updateData = { orderStatus: newStatus };
      if (paymentStatus) updateData.paymentStatus = paymentStatus;

      await updateOrderStatus(orderId, updateData);

      // Update local state
      setOrders(orders.map(order =>
        order._id === orderId
          ? { ...order, ...updateData }
          : order
      ));

      // Close modal if open
      if (showOrderModal && selectedOrder._id === orderId) {
        setShowOrderModal(false);
        setSelectedOrder(null);
      }
    } catch (apiError) {
      setError(apiError.message || 'Failed to update order status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'refunded': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatPrice = (price) => {
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(1)} Cr`;
    } else if (price >= 100000) {
      return `₹${(price / 100000).toFixed(1)} L`;
    }
    return `₹${price.toLocaleString()}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredOrders = orders.filter(order => {
    const searchTerm = filters.search.toLowerCase();
    return (
      !searchTerm ||
      order.userName?.toLowerCase().includes(searchTerm) ||
      order.email?.toLowerCase().includes(searchTerm) ||
      order.phone?.includes(searchTerm) ||
      order.selectedCar?.brand?.toLowerCase().includes(searchTerm) ||
      order.selectedCar?.model?.toLowerCase().includes(searchTerm)
    );
  });

  const getUserAccountStatus = (user) => {
    if (!user) return 'N/A';
    if (user.isBlocked) return 'Blocked';
    return user.status || 'Active';
  };

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Manage Orders</h1>
              <p className="text-gray-600 mt-1">Review and manage car purchase orders</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-blue-600">{orders.length}</p>
              <p className="text-sm text-gray-500">Total Orders</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Order Status</label>
              <select
                value={filters.orderStatus}
                onChange={(e) => setFilters({ ...filters, orderStatus: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Status</label>
              <select
                value={filters.paymentStatus}
                onChange={(e) => setFilters({ ...filters, paymentStatus: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, phone, or car..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <FaTimesCircle className="text-red-500 mr-2" />
              <span className="text-red-700">{error}</span>
            </div>
          </div>
        )}

        {/* Orders Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Details</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Car</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">#{order._id.slice(-8)}</div>
                        <div className="text-sm text-gray-500">{formatDate(order.createdAt)}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="max-w-xs">
                        <div className="text-sm font-medium text-gray-900">{order.userName}</div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <FaEnvelope className="mr-1" />
                          {order.email}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <FaPhone className="mr-1" />
                          {order.phone}
                        </div>
                        <div className="text-sm text-gray-500 flex items-start">
                          <FaMapMarkerAlt className="mr-1 mt-1 flex-shrink-0" />
                          <span className="line-clamp-2">{order.address || order.user?.address || 'N/A'}</span>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {order.user ? `Account: ${getUserAccountStatus(order.user)}` : 'Guest details snapshot'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {order.selectedCar?.brand} {order.selectedCar?.model}
                        </div>
                        <div className="text-sm text-gray-500">{order.selectedCar?.year}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 flex items-center">
                        <FaRupeeSign className="mr-1" />
                        {formatPrice(order.totalAmount)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.orderStatus)}`}>
                          {order.orderStatus}
                        </span>
                        <div>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(order.paymentStatus)}`}>
                            {order.paymentStatus}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setShowOrderModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="View Details"
                        >
                          <FaEye />
                        </button>
                        {order.orderStatus === 'pending' && (
                          <>
                            <button
                              onClick={() => handleStatusUpdate(order._id, 'approved')}
                              disabled={updatingStatus === order._id}
                              className="text-green-600 hover:text-green-900 p-1 disabled:opacity-50"
                              title="Approve Order"
                            >
                              {updatingStatus === order._id ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(order._id, 'cancelled')}
                              disabled={updatingStatus === order._id}
                              className="text-red-600 hover:text-red-900 p-1 disabled:opacity-50"
                              title="Cancel Order"
                            >
                              {updatingStatus === order._id ? <FaSpinner className="animate-spin" /> : <FaTimes />}
                            </button>
                          </>
                        )}
                        {order.orderStatus === 'approved' && order.paymentStatus === 'paid' && (
                          <button
                            onClick={() => handleStatusUpdate(order._id, 'completed')}
                            disabled={updatingStatus === order._id}
                            className="text-green-600 hover:text-green-900 p-1 disabled:opacity-50"
                            title="Mark as Completed"
                          >
                            {updatingStatus === order._id ? <FaSpinner className="animate-spin" /> : <FaCheckCircle />}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && !loading && (
            <div className="text-center py-12">
              <FaCar className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No orders found</h3>
              <p className="mt-1 text-sm text-gray-500">No orders match your current filters.</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} orders
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  <FaArrowLeft className="inline mr-1" />
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === pagination.totalPages}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                  <FaArrowRight className="inline ml-1" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Order Details Modal */}
        {showOrderModal && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-800">Order Details</h2>
                  <button
                    onClick={() => {
                      setShowOrderModal(false);
                      setSelectedOrder(null);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes className="text-xl" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Customer Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <FaUser className="mr-2" />
                      Customer Information
                    </h3>
                    <div className="space-y-2">
                      <p><strong>Name:</strong> {selectedOrder.userName}</p>
                      <p><strong>Email:</strong> {selectedOrder.email}</p>
                      <p><strong>Phone:</strong> {selectedOrder.phone}</p>
                      <p><strong>Address:</strong> {selectedOrder.address}</p>
                      <p><strong>User ID:</strong> {selectedOrder.user?._id || 'N/A'}</p>
                      <p><strong>Account Status:</strong> {getUserAccountStatus(selectedOrder.user)}</p>
                      <p><strong>Registered On:</strong> {formatDate(selectedOrder.user?.createdAt)}</p>
                      <p><strong>Last Login:</strong> {formatDate(selectedOrder.user?.lastLoginAt)}</p>
                    </div>
                  </div>

                  {/* Car Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <FaCar className="mr-2" />
                      Car Details
                    </h3>
                    <div className="space-y-2">
                      <p><strong>Car:</strong> {selectedOrder.selectedCar?.brand} {selectedOrder.selectedCar?.model}</p>
                      <p><strong>Year:</strong> {selectedOrder.selectedCar?.year}</p>
                      <p><strong>Price:</strong> {formatPrice(selectedOrder.totalAmount)}</p>
                      <p><strong>Order Date:</strong> {formatDate(selectedOrder.createdAt)}</p>
                    </div>
                  </div>

                  {/* Order Status */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <FaClock className="mr-2" />
                      Order Status
                    </h3>
                    <div className="space-y-2">
                      <p><strong>Order Status:</strong>
                        <span className={`ml-2 px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedOrder.orderStatus)}`}>
                          {selectedOrder.orderStatus}
                        </span>
                      </p>
                      <p><strong>Payment Status:</strong>
                        <span className={`ml-2 px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(selectedOrder.paymentStatus)}`}>
                          {selectedOrder.paymentStatus}
                        </span>
                      </p>
                      {selectedOrder.paymentMethod && (
                        <p><strong>Payment Method:</strong> {selectedOrder.paymentMethod}</p>
                      )}
                      {selectedOrder.remarks && (
                        <p><strong>Remarks:</strong> {selectedOrder.remarks}</p>
                      )}
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <FaCreditCard className="mr-2" />
                      Delivery & Payment
                    </h3>
                    <div className="space-y-2">
                      {selectedOrder.deliveryDate && (
                        <p><strong>Preferred Delivery:</strong> {formatDate(selectedOrder.deliveryDate)}</p>
                      )}
                      {selectedOrder.specialRequests && (
                        <p><strong>Special Requests:</strong> {selectedOrder.specialRequests}</p>
                      )}
                      {selectedOrder.paymentBreakdown && (
                        <>
                          <p><strong>Base Amount:</strong> {formatPrice(selectedOrder.paymentBreakdown.baseAmount || 0)}</p>
                          <p><strong>Tax:</strong> {formatPrice(selectedOrder.paymentBreakdown.taxAmount || 0)}</p>
                          <p><strong>Delivery Charge:</strong> {formatPrice(selectedOrder.paymentBreakdown.deliveryCharge || 0)}</p>
                          <p><strong>Discount:</strong> {formatPrice(selectedOrder.paymentBreakdown.discountAmount || 0)}</p>
                          <p><strong>Total Payable:</strong> {formatPrice(selectedOrder.paymentBreakdown.totalPayable || selectedOrder.totalAmount || 0)}</p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Actions</h3>
                    <div className="space-y-2">
                      {selectedOrder.orderStatus === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(selectedOrder._id, 'approved')}
                            disabled={updatingStatus === selectedOrder._id}
                            className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center"
                          >
                            {updatingStatus === selectedOrder._id ? <FaSpinner className="animate-spin mr-2" /> : <FaCheck className="mr-2" />}
                            Approve Order
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(selectedOrder._id, 'cancelled')}
                            disabled={updatingStatus === selectedOrder._id}
                            className="w-full bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center justify-center"
                          >
                            {updatingStatus === selectedOrder._id ? <FaSpinner className="animate-spin mr-2" /> : <FaTimes className="mr-2" />}
                            Cancel Order
                          </button>
                        </>
                      )}
                      {selectedOrder.orderStatus === 'approved' && selectedOrder.paymentStatus === 'paid' && (
                        <button
                          onClick={() => handleStatusUpdate(selectedOrder._id, 'completed')}
                          disabled={updatingStatus === selectedOrder._id}
                          className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
                        >
                          {updatingStatus === selectedOrder._id ? <FaSpinner className="animate-spin mr-2" /> : <FaCheckCircle className="mr-2" />}
                          Mark as Completed
                        </button>
                      )}
                      {selectedOrder.orderStatus === 'approved' && selectedOrder.paymentStatus === 'pending' && (
                        <button
                          onClick={() => handleStatusUpdate(selectedOrder._id, 'approved', 'paid')}
                          disabled={updatingStatus === selectedOrder._id}
                          className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center"
                        >
                          {updatingStatus === selectedOrder._id ? <FaSpinner className="animate-spin mr-2" /> : <FaCreditCard className="mr-2" />}
                          Mark Payment as Paid
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageOrders;

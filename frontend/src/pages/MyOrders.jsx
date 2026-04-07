// pages/MyOrders.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaCar,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaRupeeSign,
  FaEye,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaCreditCard,
  FaUser,
  FaPhone,
  FaEnvelope,
  FaArrowLeft,
  FaSpinner,
} from 'react-icons/fa';
import { fetchMyOrders } from '../api/platformApi';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await fetchMyOrders();
      setOrders(response.data?.orders || []);
    } catch (apiError) {
      setError(apiError.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <FaClock className="text-yellow-500" />;
      case 'approved': return <FaCheckCircle className="text-blue-500" />;
      case 'completed': return <FaCheckCircle className="text-green-500" />;
      case 'cancelled': return <FaTimesCircle className="text-red-500" />;
      default: return <FaClock className="text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
              >
                <FaArrowLeft />
                Back
              </button>
              <h1 className="text-3xl font-bold text-gray-800">My Orders</h1>
              <p className="text-gray-600 mt-2">Track your car purchase orders and history</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-blue-600">{orders.length}</p>
              <p className="text-sm text-gray-500">Total Orders</p>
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

        {/* Orders List */}
        {orders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <FaCar className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h3>
            <p className="text-gray-500 mb-6">You haven't placed any orders yet. Start browsing cars to make your first purchase!</p>
            <button
              onClick={() => navigate('/buy')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
            >
              Browse Cars
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order._id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                {/* Order Header */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(order.orderStatus)}
                        <span className="text-lg font-semibold text-gray-800">
                          Order #{order._id.slice(-8)}
                        </span>
                      </div>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Ordered on</p>
                      <p className="text-sm font-medium text-gray-800">{formatDate(order.createdAt)}</p>
                    </div>
                  </div>
                </div>

                {/* Order Content */}
                <div className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Car Details */}
                    <div className="lg:col-span-2">
                      <div className="flex gap-4">
                        <div className="w-24 h-24 bg-gray-200 rounded-lg flex items-center justify-center">
                          <FaCar className="text-2xl text-gray-400" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-800 mb-2">
                            {order.selectedCar?.brand} {order.selectedCar?.model}
                          </h3>
                          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <FaCalendarAlt />
                              <span>Year: {order.selectedCar?.year || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <FaRupeeSign />
                              <span>Price: {formatPrice(order.totalAmount)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Order Status & Actions */}
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-2">Payment Status</p>
                        <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getPaymentStatusColor(order.paymentStatus)}`}>
                          {order.paymentStatus}
                        </span>
                      </div>

                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                      >
                        <FaEye />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Order Details Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">Order Details</h2>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FaTimesCircle className="text-xl" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Order Information */}
                  <div className="space-y-6">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <FaCar className="mr-2" />
                        Car Details
                      </h3>
                      <div className="space-y-2">
                        <p><strong>Car:</strong> {selectedOrder.selectedCar?.brand} {selectedOrder.selectedCar?.model}</p>
                        <p><strong>Year:</strong> {selectedOrder.selectedCar?.year || 'N/A'}</p>
                        <p><strong>Price:</strong> {formatPrice(selectedOrder.totalAmount)}</p>
                        <p><strong>Order ID:</strong> #{selectedOrder._id.slice(-8)}</p>
                        <p><strong>Order Date:</strong> {formatDate(selectedOrder.createdAt)}</p>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <FaCreditCard className="mr-2" />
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
                        {selectedOrder.remarks && (
                          <p><strong>Remarks:</strong> {selectedOrder.remarks}</p>
                        )}
                        {selectedOrder.paymentMethod && (
                          <p><strong>Payment Method:</strong> {selectedOrder.paymentMethod}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Customer Information */}
                  <div className="space-y-6">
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
                        {selectedOrder.deliveryDate && (
                          <p><strong>Preferred Delivery:</strong> {formatDate(selectedOrder.deliveryDate)}</p>
                        )}
                      </div>
                    </div>

                    {selectedOrder.paymentBreakdown && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                          <FaRupeeSign className="mr-2" />
                          Payment Summary
                        </h3>
                        <div className="space-y-2">
                          <p><strong>Base Amount:</strong> {formatPrice(selectedOrder.paymentBreakdown.baseAmount || 0)}</p>
                          <p><strong>Tax:</strong> {formatPrice(selectedOrder.paymentBreakdown.taxAmount || 0)}</p>
                          <p><strong>Delivery Charge:</strong> {formatPrice(selectedOrder.paymentBreakdown.deliveryCharge || 0)}</p>
                          <p><strong>Discount:</strong> {formatPrice(selectedOrder.paymentBreakdown.discountAmount || 0)}</p>
                          <p><strong>Total Payable:</strong> {formatPrice(selectedOrder.paymentBreakdown.totalPayable || selectedOrder.totalAmount || 0)}</p>
                        </div>
                      </div>
                    )}

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Order Timeline</h3>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <div>
                            <p className="text-sm font-medium">Order Placed</p>
                            <p className="text-xs text-gray-500">{formatDate(selectedOrder.createdAt)}</p>
                          </div>
                        </div>
                        {selectedOrder.orderStatus !== 'pending' && (
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${
                              selectedOrder.orderStatus === 'approved' || selectedOrder.orderStatus === 'completed'
                                ? 'bg-blue-500' : 'bg-gray-300'
                            }`}></div>
                            <div>
                              <p className="text-sm font-medium">Order Approved</p>
                              <p className="text-xs text-gray-500">Processing by admin</p>
                            </div>
                          </div>
                        )}
                        {selectedOrder.orderStatus === 'completed' && selectedOrder.completedAt && (
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <div>
                              <p className="text-sm font-medium">Order Completed</p>
                              <p className="text-xs text-gray-500">{formatDate(selectedOrder.completedAt)}</p>
                            </div>
                          </div>
                        )}
                      </div>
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

export default MyOrders;

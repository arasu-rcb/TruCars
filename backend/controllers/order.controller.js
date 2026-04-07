const Car = require('../models/Car');
const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/apiResponse');
const { getPagination, buildPaginationMeta } = require('../services/query.service');
const { notifyAdmins } = require('../services/notification.service');
const { createAdminLog } = require('../services/admin-log.service');

const normalizePaymentBreakdown = (paymentBreakdown = {}) => ({
  baseAmount: Number(paymentBreakdown.baseAmount || 0),
  taxAmount: Number(paymentBreakdown.taxAmount || 0),
  deliveryCharge: Number(paymentBreakdown.deliveryCharge || 0),
  discountAmount: Number(paymentBreakdown.discountAmount || 0),
  totalPayable: Number(paymentBreakdown.totalPayable || 0),
});

const normalizePaymentStatus = (paymentStatus) => {
  if (!paymentStatus) return 'pending';
  if (paymentStatus === 'completed') return 'paid';
  return paymentStatus;
};

const createOrder = async (req, res) => {
  const carId = req.body.selectedCarId || req.body.selectedCar;

  if (!carId) {
    throw new ApiError(422, 'selectedCarId is required');
  }

  const car = await Car.findOne({ _id: carId, isDeleted: false });

  if (!car) {
    throw new ApiError(404, 'Selected car not found');
  }

  const paymentBreakdown = normalizePaymentBreakdown(req.body.paymentBreakdown);
  const paymentStatus = normalizePaymentStatus(req.body.paymentStatus);
  const fullAddress =
    req.body.address ||
    [req.body.streetAddress, req.body.city, req.body.pincode].filter(Boolean).join(', ');

  const order = await Order.create({
    selectedCar: car._id,
    user: req.user._id,
    userName: req.body.userName || req.user.name,
    email: req.body.email || req.user.email,
    phone: req.body.phone || req.user.phone,
    address: fullAddress || req.user.address,
    deliveryAddress: {
      street: req.body.streetAddress || req.body.address || req.user.address,
      city: req.body.city,
      pincode: req.body.pincode,
    },
    deliveryDate: req.body.deliveryDate,
    specialRequests: req.body.specialRequests,
    paymentStatus,
    paymentMethod: req.body.paymentMethod || 'placeholder',
    paymentBreakdown,
    bookingStatus: req.body.bookingStatus || 'pending',
    orderStatus: req.body.orderStatus || 'pending',
    totalAmount: req.body.totalAmount ?? paymentBreakdown.totalPayable ?? car.price,
    remarks: req.body.remarks || req.body.specialRequests,
  });

  await notifyAdmins({
    type: 'order',
    title: 'New order placed',
    message: `${order.userName} placed an order for ${car.brand} ${car.model}`,
    referenceModel: 'Order',
    referenceId: order._id,
  });

  return sendResponse(res, 201, 'Order placed successfully', { order });
};

const listMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id, isDeleted: false })
    .populate('selectedCar')
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Orders fetched successfully', { orders });
};

const listOrders = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { isDeleted: false };

  if (req.query.orderStatus) filter.orderStatus = req.query.orderStatus;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('selectedCar')
      .populate('user', 'name email phone address status isBlocked createdAt lastLoginAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  return sendResponse(res, 200, 'Orders fetched successfully', {
    orders,
    pagination: buildPaginationMeta({ page, limit, total }),
  });
};

const updateOrderStatus = async (req, res) => {
  const updates = {
    orderStatus: req.body.orderStatus,
    approvedBy: req.user._id,
  };

  if (req.body.bookingStatus) updates.bookingStatus = req.body.bookingStatus;
  else if (req.body.orderStatus) updates.bookingStatus = req.body.orderStatus;
  if (req.body.paymentStatus) updates.paymentStatus = req.body.paymentStatus;
  if (req.body.remarks !== undefined) updates.remarks = req.body.remarks;

  if (req.body.orderStatus === 'completed') {
    updates.completedAt = new Date();
  }

  if (req.body.orderStatus === 'cancelled') {
    updates.bookingStatus = 'cancelled';
  }

  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    updates,
    { new: true },
  ).populate('selectedCar');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (req.body.orderStatus === 'completed') {
    await Car.findByIdAndUpdate(order.selectedCar._id, {
      isSold: true,
      availability: 'sold',
      stockStatus: 'sold_out',
    });
  }

  await createAdminLog({
    adminId: req.user._id,
    action: 'order_status_updated',
    entityType: 'Order',
    entityId: order._id,
    metadata: updates,
  });

  return sendResponse(res, 200, 'Order status updated successfully', { order });
};

module.exports = {
  createOrder,
  listMyOrders,
  listOrders,
  updateOrderStatus,
};

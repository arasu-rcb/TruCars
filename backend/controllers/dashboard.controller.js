const User = require('../models/User');
const Car = require('../models/Car');
const Order = require('../models/Order');
const SellRequest = require('../models/SellRequest');
const Review = require('../models/Review');
const ContactEnquiry = require('../models/ContactEnquiry');
const sendResponse = require('../utils/apiResponse');

const getDashboardStats = async (req, res) => {
  const [
    totalUsers,
    totalCars,
    activeListings,
    totalTestimonials,
    pendingEnquiries,
    monthlySales,
    revenue,
  ] = await Promise.all([
    User.countDocuments({ role: 'user', isDeleted: false }),
    Car.countDocuments({ isDeleted: false }),
    Car.countDocuments({ isDeleted: false, availability: { $ne: 'sold' } }),
    Review.countDocuments({ isDeleted: false }),
    ContactEnquiry.countDocuments({ status: 'pending', isDeleted: false }),
    Order.countDocuments({ 
      isDeleted: false, 
      orderStatus: 'completed',
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
    }),
    Order.aggregate([
      { $match: { isDeleted: false, orderStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
  ]);

  // Get recent cars
  const recentCars = await Car.find({ isDeleted: false })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('brand model year price images createdAt');

  // Get recent activities (simplified version)
  const recentActivities = [
    { id: 1, action: 'Dashboard loaded', user: 'Admin', time: 'Just now', status: 'success' },
  ];

  return sendResponse(res, 200, 'Dashboard stats fetched successfully', {
    totalUsers,
    totalCars,
    activeListings,
    totalTestimonials,
    pendingEnquiries,
    monthlySales,
    revenue: revenue[0]?.total || 0,
    recentCars: recentCars.map(car => ({
      id: car._id,
      brand: car.brand,
      model: car.model,
      year: car.year,
      price: car.price,
      views: 0, // Placeholder
      status: car.availability === 'available' ? 'active' : 'inactive'
    })),
    recentActivities,
  });
};

module.exports = {
  getDashboardStats,
};

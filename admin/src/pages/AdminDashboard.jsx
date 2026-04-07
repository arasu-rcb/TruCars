import React, { useState, useEffect } from 'react';
import { 
  FaCar, 
  FaUsers, 
  FaStar, 
  FaEnvelope, 
  FaMoneyBillWave, 
  FaChartLine, 
  FaEye, 
  FaEyeSlash,
  FaArrowUp,
  FaArrowDown,
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaClock
} from 'react-icons/fa';
import { MdVerified, MdSpeed } from 'react-icons/md';
import { fetchDashboardStats } from '../../api/adminApi';
const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalCars: 0,
    activeListings: 0,
    totalUsers: 0,
    totalTestimonials: 0,
    pendingEnquiries: 0,
    monthlySales: 0,
    revenue: 0,
    trends: {}
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recentActivities, setRecentActivities] = useState([]);
  const [recentCars, setRecentCars] = useState([]);
  const [chartData] = useState({
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    sales: [12, 19, 15, 25, 22, 30],
    views: [45, 52, 38, 48, 55, 62]
  });

  // Fetch real dashboard data
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const response = await fetchDashboardStats();
        const dashboardData = response.data || {};

        setStats({
          totalCars: dashboardData.totalCars || 0,
          activeListings: dashboardData.activeListings || 0,
          totalUsers: dashboardData.totalUsers || 0,
          totalTestimonials: dashboardData.totalTestimonials || 0,
          pendingEnquiries: dashboardData.pendingEnquiries || 0,
          monthlySales: dashboardData.monthlySales || 0,
          revenue: dashboardData.revenue || 0,
          trends: dashboardData.trends || {}
        });

        // Set recent activities and cars from API data if available
        setRecentActivities(dashboardData.recentActivities || []);
        setRecentCars(dashboardData.recentCars || []);
      } catch (error) {
        setError(error.message || 'Failed to load dashboard data');
        console.error('Dashboard data fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const formatPrice = (price) => {
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(1)} Cr`;
    } else if (price >= 100000) {
      return `₹${(price / 100000).toFixed(1)} L`;
    }
    return `₹${price.toLocaleString()}`;
  };

  const StatCard = ({ title, value, icon, color, trend, trendValue }) => (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-gray-500 text-sm mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
          {trend && trendValue && (
            <div className="flex items-center gap-1 mt-2">
              {trend === 'up' ? (
                <FaArrowUp className="text-green-500 text-xs" />
              ) : (
                <FaArrowDown className="text-red-500 text-xs" />
              )}
              <span className={`text-xs ${trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                {trendValue} from last month
              </span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading dashboard data...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center">
            <FaTimesCircle className="text-red-500 text-xl mr-3" />
            <div>
              <h3 className="text-red-800 font-semibold">Error Loading Dashboard</h3>
              <p className="text-red-600 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content - Only show when not loading and no error */}
      {!loading && !error && (
        <>
          {/* Page Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
              <p className="text-gray-500 mt-1">Welcome back, Admin!</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <FaCalendarAlt />
              <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard 
            title="Total Cars" 
            value={stats.totalCars} 
            icon={<FaCar className="text-white text-xl" />}
            color="bg-blue-500"
            trend={stats.trends.totalCars?.direction}
            trendValue={stats.trends.totalCars?.label}
          />
          <StatCard 
            title="Active Listings" 
            value={stats.activeListings} 
            icon={<MdVerified className="text-white text-xl" />}
            color="bg-green-500"
            trend={stats.trends.activeListings?.direction}
            trendValue={stats.trends.activeListings?.label}
          />
          <StatCard 
            title="Total Users" 
            value={stats.totalUsers} 
            icon={<FaUsers className="text-white text-xl" />}
            color="bg-purple-500"
            trend={stats.trends.totalUsers?.direction}
            trendValue={stats.trends.totalUsers?.label}
          />
          <StatCard 
            title="Testimonials" 
            value={stats.totalTestimonials} 
            icon={<FaStar className="text-white text-xl" />}
            color="bg-yellow-500"
          />
          <StatCard 
            title="Pending Enquiries" 
            value={stats.pendingEnquiries} 
            icon={<FaEnvelope className="text-white text-xl" />}
            color="bg-orange-500"
            trend={stats.trends.pendingEnquiries?.direction}
            trendValue={stats.trends.pendingEnquiries?.label}
          />
          <StatCard 
            title="Monthly Sales" 
            value={stats.monthlySales} 
            icon={<FaMoneyBillWave className="text-white text-xl" />}
            color="bg-teal-500"
            trend={stats.trends.monthlySales?.direction}
            trendValue={stats.trends.monthlySales?.label}
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Chart */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-800">Monthly Sales</h3>
              <FaChartLine className="text-gray-400" />
            </div>
            <div className="h-64 flex items-end gap-2">
              {chartData.sales.map((sale, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full bg-blue-500 rounded-t-lg transition-all duration-500 hover:bg-blue-600"
                    style={{ height: `${(sale / 40) * 100}%`, maxHeight: '200px', minHeight: '20px' }}
                  >
                    <div className="text-center text-white text-xs font-semibold py-1">
                      {sale}
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{chartData.labels[index]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Revenue Chart */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-800">Revenue Overview</h3>
              <FaMoneyBillWave className="text-gray-400" />
            </div>
            <div className="h-64 flex items-end gap-2">
              {chartData.sales.map((sale, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full bg-green-500 rounded-t-lg transition-all duration-500 hover:bg-green-600"
                    style={{ height: `${(sale / 40) * 100}%`, maxHeight: '200px', minHeight: '20px' }}
                  >
                    <div className="text-center text-white text-xs font-semibold py-1">
                      ₹{sale}L
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{chartData.labels[index]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activities & Cars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activities */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="font-bold text-gray-800">Recent Activities</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="px-6 py-3 hover:bg-gray-50 transition">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      activity.status === 'success' ? 'bg-green-100' :
                      activity.status === 'pending' ? 'bg-yellow-100' : 'bg-blue-100'
                    }`}>
                      {activity.status === 'success' && <FaCheckCircle className="text-green-500 text-sm" />}
                      {activity.status === 'pending' && <FaClock className="text-yellow-500 text-sm" />}
                      {activity.status === 'unread' && <FaEnvelope className="text-blue-500 text-sm" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-800">
                        <span className="font-semibold">{activity.action}</span>
                        {activity.car && <span> - {activity.car}</span>}
                        {activity.user && <span> by {activity.user}</span>}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Cars */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="font-bold text-gray-800">Recently Added Cars</h3>
              <button className="text-sm text-blue-600 hover:text-blue-700">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Car</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Year</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Views</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentCars.map((car) => (
                    <tr key={car.id} className="hover:bg-gray-50">
                      <td className="px-6 py-3">
                        <div>
                          <p className="text-sm font-medium text-gray-800">{car.brand} {car.model}</p>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-600">{car.year}</td>
                      <td className="px-6 py-3 text-sm font-semibold text-gray-800">{formatPrice(car.price)}</td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <FaEye className="text-gray-400 text-xs" />
                          {car.views}
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          car.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {car.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;

import React, { useEffect, useMemo, useState } from 'react';
import { FaEnvelope, FaMapMarkerAlt, FaPhone, FaSearch, FaShoppingCart, FaUser } from 'react-icons/fa';
import { fetchOrders } from '../../api/adminApi';

const formatDate = (value) => {
  if (!value) return 'N/A';
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getUserAccountStatus = (user) => {
  if (!user) return 'Guest / Snapshot';
  if (user.isBlocked) return 'Blocked';
  return user.status || 'Active';
};

const ManageBuyers = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await fetchOrders({ limit: 200 });
        setOrders(response.data?.orders || []);
      } catch (error) {
        setMessage(error.message || 'Failed to load buyers');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const buyers = useMemo(() => {
    const buyerMap = new Map();

    orders.forEach((order) => {
      const key = order.user?._id || order.email || order.phone || order._id;
      const currentEntry = buyerMap.get(key);

      if (!currentEntry) {
        buyerMap.set(key, {
          key,
          name: order.userName || order.user?.name || 'N/A',
          email: order.email || order.user?.email || 'N/A',
          phone: order.phone || order.user?.phone || 'N/A',
          address: order.address || order.user?.address || 'N/A',
          accountStatus: getUserAccountStatus(order.user),
          registeredAt: order.user?.createdAt || null,
          lastLoginAt: order.user?.lastLoginAt || null,
          ordersCount: 1,
          totalSpent: Number(order.totalAmount || 0),
          latestOrderDate: order.createdAt,
          latestOrderStatus: order.orderStatus,
          latestPaymentStatus: order.paymentStatus,
          latestCar: [order.selectedCar?.brand, order.selectedCar?.model].filter(Boolean).join(' ') || 'N/A',
        });
        return;
      }

      currentEntry.ordersCount += 1;
      currentEntry.totalSpent += Number(order.totalAmount || 0);

      if (new Date(order.createdAt) > new Date(currentEntry.latestOrderDate)) {
        currentEntry.latestOrderDate = order.createdAt;
        currentEntry.latestOrderStatus = order.orderStatus;
        currentEntry.latestPaymentStatus = order.paymentStatus;
        currentEntry.latestCar = [order.selectedCar?.brand, order.selectedCar?.model].filter(Boolean).join(' ') || 'N/A';
      }
    });

    return Array.from(buyerMap.values()).sort((a, b) => new Date(b.latestOrderDate) - new Date(a.latestOrderDate));
  }, [orders]);

  const filteredBuyers = useMemo(
    () =>
      buyers.filter((buyer) =>
        [buyer.name, buyer.email, buyer.phone, buyer.address, buyer.latestCar]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [buyers, search],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Buyer List</h1>
        <p className="text-gray-500">Separate buyer view to review customer details and purchase activity quickly.</p>
      </div>

      {message ? <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">{message}</div> : null}

      <div className="rounded-2xl bg-white p-4 shadow-md">
        <div className="relative mb-4">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search buyers"
            className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4"
          />
        </div>

        {loading ? (
          <div className="p-6 text-center">Loading buyers...</div>
        ) : (
          <div className="space-y-4">
            {filteredBuyers.map((buyer) => (
              <div key={buyer.key} className="rounded-xl border border-gray-200 p-4">
                <div className="grid gap-4 lg:grid-cols-[1.4fr,1fr,1fr]">
                  <div>
                    <div className="flex items-center gap-2 text-gray-800">
                      <FaUser className="text-gray-500" />
                      <h3 className="font-semibold">{buyer.name}</h3>
                    </div>
                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                      <p className="flex items-center gap-2"><FaEnvelope className="text-gray-400" /> {buyer.email}</p>
                      <p className="flex items-center gap-2"><FaPhone className="text-gray-400" /> {buyer.phone}</p>
                      <p className="flex items-start gap-2"><FaMapMarkerAlt className="mt-1 text-gray-400" /> <span>{buyer.address}</span></p>
                    </div>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
                    <h4 className="font-semibold text-gray-800">Account</h4>
                    <div className="mt-2 space-y-1">
                      <p><span className="font-medium text-gray-700">Status:</span> {buyer.accountStatus}</p>
                      <p><span className="font-medium text-gray-700">Registered:</span> {formatDate(buyer.registeredAt)}</p>
                      <p><span className="font-medium text-gray-700">Last Login:</span> {formatDate(buyer.lastLoginAt)}</p>
                    </div>
                  </div>

                  <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-900">
                    <h4 className="font-semibold text-blue-900">Purchase Summary</h4>
                    <div className="mt-2 space-y-1">
                      <p><span className="font-medium">Orders:</span> {buyer.ordersCount}</p>
                      <p><span className="font-medium">Total Spent:</span> ₹{buyer.totalSpent.toLocaleString('en-IN')}</p>
                      <p><span className="font-medium">Latest Car:</span> {buyer.latestCar}</p>
                      <p><span className="font-medium">Latest Order:</span> {buyer.latestOrderStatus || 'N/A'} / {buyer.latestPaymentStatus || 'N/A'}</p>
                      <p><span className="font-medium">Last Purchase:</span> {formatDate(buyer.latestOrderDate)}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {!filteredBuyers.length ? (
              <div className="py-10 text-center text-gray-500">
                <FaShoppingCart className="mx-auto mb-3 text-3xl text-gray-300" />
                No buyers found.
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageBuyers;

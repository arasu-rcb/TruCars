import React, { useEffect, useMemo, useState } from 'react';
import { FaCarSide, FaEnvelope, FaMapMarkerAlt, FaPhone, FaSearch, FaUser } from 'react-icons/fa';
import { fetchListings } from '../../api/adminApi';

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
  if (!user) return 'N/A';
  if (user.isBlocked) return 'Blocked';
  return user.status || 'Active';
};

const ManageSellers = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadListings = async () => {
      try {
        const response = await fetchListings({ limit: 200 });
        setListings(response.data?.listings || []);
      } catch (error) {
        setMessage(error.message || 'Failed to load sellers');
      } finally {
        setLoading(false);
      }
    };

    loadListings();
  }, []);

  const sellers = useMemo(() => {
    const sellerMap = new Map();

    listings.forEach((listing) => {
      const key = listing.user?._id || listing.sellerDetails?.email || listing.sellerDetails?.phone || listing._id;
      const currentEntry = sellerMap.get(key);

      if (!currentEntry) {
        sellerMap.set(key, {
          key,
          name: listing.sellerDetails?.name || listing.user?.name || 'N/A',
          email: listing.sellerDetails?.email || listing.user?.email || 'N/A',
          phone: listing.sellerDetails?.phone || listing.user?.phone || 'N/A',
          address: listing.sellerDetails?.address || listing.user?.address || 'N/A',
          accountStatus: getUserAccountStatus(listing.user),
          registeredAt: listing.user?.createdAt || null,
          lastLoginAt: listing.user?.lastLoginAt || null,
          listingsCount: 1,
          approvedCount: listing.status === 'approved' ? 1 : 0,
          latestListingDate: listing.createdAt,
          latestStatus: listing.status,
          latestCar: [listing.brand, listing.model].filter(Boolean).join(' ') || 'N/A',
        });
        return;
      }

      currentEntry.listingsCount += 1;
      if (listing.status === 'approved') {
        currentEntry.approvedCount += 1;
      }

      if (new Date(listing.createdAt) > new Date(currentEntry.latestListingDate)) {
        currentEntry.latestListingDate = listing.createdAt;
        currentEntry.latestStatus = listing.status;
        currentEntry.latestCar = [listing.brand, listing.model].filter(Boolean).join(' ') || 'N/A';
      }
    });

    return Array.from(sellerMap.values()).sort((a, b) => new Date(b.latestListingDate) - new Date(a.latestListingDate));
  }, [listings]);

  const filteredSellers = useMemo(
    () =>
      sellers.filter((seller) =>
        [seller.name, seller.email, seller.phone, seller.address, seller.latestCar]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [sellers, search],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Seller List</h1>
        <p className="text-gray-500">Separate seller view to review submitted cars and seller account details quickly.</p>
      </div>

      {message ? <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">{message}</div> : null}

      <div className="rounded-2xl bg-white p-4 shadow-md">
        <div className="relative mb-4">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sellers"
            className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4"
          />
        </div>

        {loading ? (
          <div className="p-6 text-center">Loading sellers...</div>
        ) : (
          <div className="space-y-4">
            {filteredSellers.map((seller) => (
              <div key={seller.key} className="rounded-xl border border-gray-200 p-4">
                <div className="grid gap-4 lg:grid-cols-[1.4fr,1fr,1fr]">
                  <div>
                    <div className="flex items-center gap-2 text-gray-800">
                      <FaUser className="text-gray-500" />
                      <h3 className="font-semibold">{seller.name}</h3>
                    </div>
                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                      <p className="flex items-center gap-2"><FaEnvelope className="text-gray-400" /> {seller.email}</p>
                      <p className="flex items-center gap-2"><FaPhone className="text-gray-400" /> {seller.phone}</p>
                      <p className="flex items-start gap-2"><FaMapMarkerAlt className="mt-1 text-gray-400" /> <span>{seller.address}</span></p>
                    </div>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
                    <h4 className="font-semibold text-gray-800">Account</h4>
                    <div className="mt-2 space-y-1">
                      <p><span className="font-medium text-gray-700">Status:</span> {seller.accountStatus}</p>
                      <p><span className="font-medium text-gray-700">Registered:</span> {formatDate(seller.registeredAt)}</p>
                      <p><span className="font-medium text-gray-700">Last Login:</span> {formatDate(seller.lastLoginAt)}</p>
                    </div>
                  </div>

                  <div className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-900">
                    <h4 className="font-semibold text-emerald-900">Selling Summary</h4>
                    <div className="mt-2 space-y-1">
                      <p><span className="font-medium">Requests:</span> {seller.listingsCount}</p>
                      <p><span className="font-medium">Approved:</span> {seller.approvedCount}</p>
                      <p><span className="font-medium">Latest Car:</span> {seller.latestCar}</p>
                      <p><span className="font-medium">Latest Status:</span> {seller.latestStatus || 'N/A'}</p>
                      <p><span className="font-medium">Last Submission:</span> {formatDate(seller.latestListingDate)}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {!filteredSellers.length ? (
              <div className="py-10 text-center text-gray-500">
                <FaCarSide className="mx-auto mb-3 text-3xl text-gray-300" />
                No sellers found.
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageSellers;

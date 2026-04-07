import React, { useEffect, useMemo, useState } from 'react';
import { FaCheckCircle, FaClock, FaSearch, FaTimesCircle, FaTrash } from 'react-icons/fa';
import { deleteListing, fetchListings, updateListingStatus } from '../../api/adminApi';

const ManageListings = () => {
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');

  const loadListings = async () => {
    try {
      const response = await fetchListings({ limit: 100 });
      setListings(response.data?.listings || []);
    } catch (error) {
      setMessage(error.message || 'Failed to load sell requests');
    }
  };

  useEffect(() => {
    loadListings();
  }, []);

  const filteredListings = useMemo(
    () =>
      listings.filter((listing) => {
        const haystack = `${listing.brand} ${listing.model} ${listing.sellerDetails?.name || ''} ${listing.sellerDetails?.email || ''} ${listing.sellerDetails?.phone || ''} ${listing.user?.name || ''} ${listing.user?.email || ''} ${listing.user?.phone || ''}`.toLowerCase();
        return haystack.includes(search.toLowerCase()) && (!status || listing.status === status);
      }),
    [listings, search, status],
  );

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

  const handleStatus = async (listingId, nextStatus) => {
    try {
      await updateListingStatus(listingId, { status: nextStatus });
      await loadListings();
    } catch (error) {
      setMessage(error.message || 'Failed to update listing status');
    }
  };

  const handleDelete = async (listingId) => {
    try {
      await deleteListing(listingId);
      await loadListings();
    } catch (error) {
      setMessage(error.message || 'Failed to delete listing');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Manage Sell Requests</h1>
        <p className="text-gray-500">Approving a listing automatically moves it into the buy-cars inventory.</p>
      </div>

      {message ? <div className="bg-red-50 text-red-600 border border-red-200 rounded-xl p-4">{message}</div> : null}

      <div className="bg-white rounded-2xl shadow-md p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by seller or car" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg" />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-4 py-3 border border-gray-300 rounded-lg">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="space-y-4">
          {filteredListings.map((listing) => (
            <div key={listing._id} className="border border-gray-200 rounded-xl p-4">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{listing.brand} {listing.model} {listing.year ? `(${listing.year})` : ''}</h3>
                  <p className="text-sm text-gray-500">{listing.location}</p>
                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <div className="rounded-lg bg-gray-50 p-4">
                      <h4 className="text-sm font-semibold text-gray-800">Seller Details</h4>
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        <p><span className="font-medium text-gray-700">Name:</span> {listing.sellerDetails?.name || listing.user?.name || 'N/A'}</p>
                        <p><span className="font-medium text-gray-700">Email:</span> {listing.sellerDetails?.email || listing.user?.email || 'N/A'}</p>
                        <p><span className="font-medium text-gray-700">Phone:</span> {listing.sellerDetails?.phone || listing.user?.phone || 'N/A'}</p>
                        <p><span className="font-medium text-gray-700">Address:</span> {listing.sellerDetails?.address || listing.user?.address || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-4">
                      <h4 className="text-sm font-semibold text-gray-800">User Account</h4>
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        <p><span className="font-medium text-gray-700">User ID:</span> {listing.user?._id || 'N/A'}</p>
                        <p><span className="font-medium text-gray-700">Status:</span> {listing.user ? (listing.user.isBlocked ? 'Blocked' : listing.user.status || 'Active') : 'N/A'}</p>
                        <p><span className="font-medium text-gray-700">Registered:</span> {formatDate(listing.user?.createdAt)}</p>
                        <p><span className="font-medium text-gray-700">Last Login:</span> {formatDate(listing.user?.lastLoginAt)}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm text-gray-600 sm:grid-cols-2 lg:grid-cols-4">
                    <p><span className="font-medium text-gray-700">Fuel:</span> {listing.fuelType || 'N/A'}</p>
                    <p><span className="font-medium text-gray-700">Transmission:</span> {listing.transmission || 'N/A'}</p>
                    <p><span className="font-medium text-gray-700">Kilometers:</span> {listing.kilometersDriven ? `${Number(listing.kilometersDriven).toLocaleString('en-IN')} km` : 'N/A'}</p>
                    <p><span className="font-medium text-gray-700">Price:</span> {listing.price ? `₹${Number(listing.price).toLocaleString('en-IN')}` : 'N/A'}</p>
                  </div>
                  {listing.description ? (
                    <p className="mt-3 text-sm text-gray-600"><span className="font-medium text-gray-700">Description:</span> {listing.description}</p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs ${listing.status === 'approved' ? 'bg-green-100 text-green-700' : listing.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{listing.status}</span>
                  <button onClick={() => handleStatus(listing._id, 'pending')} className="px-3 py-2 rounded-lg bg-gray-100 text-gray-700"><FaClock /></button>
                  <button onClick={() => handleStatus(listing._id, 'approved')} className="px-3 py-2 rounded-lg bg-green-50 text-green-600"><FaCheckCircle /></button>
                  <button onClick={() => handleStatus(listing._id, 'rejected')} className="px-3 py-2 rounded-lg bg-yellow-50 text-yellow-600"><FaTimesCircle /></button>
                  <button onClick={() => handleDelete(listing._id)} className="px-3 py-2 rounded-lg bg-red-50 text-red-600"><FaTrash /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ManageListings;

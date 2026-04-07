import React, { useEffect, useMemo, useState } from 'react';
import { FaCheckCircle, FaSearch, FaTimesCircle, FaTrash } from 'react-icons/fa';
import { deleteTestimonial, fetchTestimonials, updateTestimonialStatus } from '../../api/adminApi';

const ManageTestimonials = () => {
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');

  const loadReviews = async () => {
    try {
      const response = await fetchTestimonials();
      setReviews(response.data?.testimonials || []);
    } catch (error) {
      setMessage(error.message || 'Failed to load testimonials');
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const filteredReviews = useMemo(
    () =>
      reviews.filter((review) => {
        const matchesSearch = `${review.userName || review.name} ${review.comment || review.message || ''}`.toLowerCase().includes(search.toLowerCase());
        const derivedStatus = review.status || (review.isApproved ? 'approved' : 'pending');
        const matchesStatus = !status || derivedStatus === status;
        return matchesSearch && matchesStatus;
      }),
    [reviews, search, status],
  );

  const handleStatus = async (reviewId, nextStatus) => {
    try {
      await updateTestimonialStatus(reviewId, { status: nextStatus });
      await loadReviews();
    } catch (error) {
      setMessage(error.message || 'Failed to update testimonial');
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      await deleteTestimonial(reviewId);
      await loadReviews();
    } catch (error) {
      setMessage(error.message || 'Failed to delete testimonial');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Manage Testimonials</h1>
        <p className="text-gray-500">Approving a review makes it visible in the user panel.</p>
      </div>

      {message ? <div className="bg-red-50 text-red-600 border border-red-200 rounded-xl p-4">{message}</div> : null}

      <div className="bg-white rounded-2xl shadow-md p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reviews" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg" />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-4 py-3 border border-gray-300 rounded-lg">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="space-y-4">
          {filteredReviews.map((review) => {
            const reviewStatus = review.status || (review.isApproved ? 'approved' : 'pending');
            return (
              <div key={review._id} className="border border-gray-200 rounded-xl p-4">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-800">{review.userName || review.name}</h3>
                    <p className="text-sm text-gray-500">Rating: {review.rating}/5</p>
                    <p className="mt-2 text-gray-700">{review.comment || review.message}</p>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs ${reviewStatus === 'approved' ? 'bg-green-100 text-green-700' : reviewStatus === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{reviewStatus}</span>
                    <button onClick={() => handleStatus(review._id, 'approved')} className="px-3 py-2 rounded-lg bg-green-50 text-green-600"><FaCheckCircle /></button>
                    <button onClick={() => handleStatus(review._id, 'rejected')} className="px-3 py-2 rounded-lg bg-yellow-50 text-yellow-600"><FaTimesCircle /></button>
                    <button onClick={() => handleDelete(review._id)} className="px-3 py-2 rounded-lg bg-red-50 text-red-600"><FaTrash /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ManageTestimonials;

import React, { useEffect, useMemo, useState } from 'react';
import { FaCheckCircle, FaReply, FaSearch, FaTrash } from 'react-icons/fa';
import { deleteEnquiry, fetchEnquiries, replyToEnquiry, updateEnquiryStatus } from '../../api/adminApi';

const ManageEnquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [message, setMessage] = useState('');

  const loadEnquiries = async () => {
    try {
      const response = await fetchEnquiries({ limit: 100 });
      setEnquiries(response.data?.enquiries || []);
    } catch (error) {
      setMessage(error.message || 'Failed to load enquiries');
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const filteredEnquiries = useMemo(
    () =>
      enquiries.filter((enquiry) => {
        const haystack = `${enquiry.name} ${enquiry.email} ${enquiry.subject}`.toLowerCase();
        return haystack.includes(search.toLowerCase()) && (!status || enquiry.status === status);
      }),
    [enquiries, search, status],
  );

  const handleReply = async (enquiryId) => {
    const responseNotes = replyDrafts[enquiryId];
    if (!responseNotes) return;

    try {
      await replyToEnquiry(enquiryId, { responseNotes, status: 'completed' });
      await loadEnquiries();
    } catch (error) {
      setMessage(error.message || 'Failed to send reply');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Manage Enquiries</h1>
        <p className="text-gray-500">Completed enquiries stay in the database but leave the active queue.</p>
      </div>

      {message ? <div className="bg-red-50 text-red-600 border border-red-200 rounded-xl p-4">{message}</div> : null}

      <div className="bg-white rounded-2xl shadow-md p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search enquiries" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg" />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-4 py-3 border border-gray-300 rounded-lg">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="space-y-4">
          {filteredEnquiries.map((enquiry) => (
            <div key={enquiry._id} className="border border-gray-200 rounded-xl p-4 space-y-3">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{enquiry.subject}</h3>
                  <p className="text-sm text-gray-500">{enquiry.name} • {enquiry.email} • {enquiry.phone}</p>
                  <p className="mt-2 text-gray-700">{enquiry.message}</p>
                </div>
                <div className="flex gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs ${enquiry.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{enquiry.status}</span>
                  <button onClick={() => updateEnquiryStatus(enquiry._id, { status: 'completed' }).then(loadEnquiries)} className="px-3 py-2 rounded-lg bg-green-50 text-green-600"><FaCheckCircle /></button>
                  <button onClick={() => deleteEnquiry(enquiry._id).then(loadEnquiries)} className="px-3 py-2 rounded-lg bg-red-50 text-red-600"><FaTrash /></button>
                </div>
              </div>
              <div className="flex flex-col md:flex-row gap-3">
                <input value={replyDrafts[enquiry._id] || ''} onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [enquiry._id]: e.target.value }))} placeholder="Response notes / reply email" className="flex-1 px-4 py-3 border border-gray-300 rounded-lg" />
                <button onClick={() => handleReply(enquiry._id)} className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg">
                  <FaReply /> Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ManageEnquiries;

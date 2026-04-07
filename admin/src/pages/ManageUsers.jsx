import React, { useEffect, useMemo, useState } from 'react';
import { FaBan, FaSearch, FaTrash } from 'react-icons/fa';
import { blockUser, deleteUser, fetchUsers, updateUser } from '../../api/adminApi';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');

  const loadUsers = async () => {
    try {
      const response = await fetchUsers({ limit: 100 });
      setUsers(response.data?.users || []);
    } catch (error) {
      setMessage(error.message || 'Failed to load users');
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        const haystack = `${user.name} ${user.email} ${user.phone || ''}`.toLowerCase();
        const derivedStatus = user.isBlocked ? 'blocked' : user.status;
        return haystack.includes(search.toLowerCase()) && (!status || derivedStatus === status);
      }),
    [users, search, status],
  );

  const handleToggleBlock = async (user) => {
    try {
      await blockUser(user.id || user._id, { isBlocked: !user.isBlocked });
      await loadUsers();
    } catch (error) {
      setMessage(error.message || 'Failed to update user status');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Manage Users</h1>
        <p className="text-gray-500">User updates here affect login access and profile data in the user panel.</p>
      </div>

      {message ? <div className="bg-red-50 text-red-600 border border-red-200 rounded-xl p-4">{message}</div> : null}

      <div className="bg-white rounded-2xl shadow-md p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg" />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-4 py-3 border border-gray-300 rounded-lg">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-3">User</th>
                <th className="py-3">Status</th>
                <th className="py-3">Cars</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id || user._id} className="border-b last:border-0">
                  <td className="py-3">
                    <div className="font-medium text-gray-800">{user.name}</div>
                    <div className="text-gray-500">{user.email}</div>
                    <div className="text-gray-500">{user.phone || 'No phone'}</div>
                  </td>
                  <td className="py-3">
                    <span className={`px-3 py-1 rounded-full text-xs ${user.isBlocked ? 'bg-red-100 text-red-700' : user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {user.isBlocked ? 'blocked' : user.status}
                    </span>
                  </td>
                  <td className="py-3">{user.carsBought || 0} bought / {user.carsSold || 0} sold</td>
                  <td className="py-3 flex gap-2">
                    <button onClick={() => handleToggleBlock(user)} className="px-3 py-2 rounded-lg bg-yellow-50 text-yellow-700"><FaBan /></button>
                    <button onClick={() => deleteUser(user.id || user._id).then(loadUsers)} className="px-3 py-2 rounded-lg bg-red-50 text-red-600"><FaTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageUsers;

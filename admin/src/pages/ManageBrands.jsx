import React, { useEffect, useMemo, useState } from 'react';
import { FaEdit, FaImage, FaPlus, FaSearch, FaTrash } from 'react-icons/fa';
import { createBrand, deleteBrand, fetchBrands, updateBrand } from '../../api/adminApi';
import { getImageUrl } from '../utils/adminData';

const initialForm = {
  name: '',
  sortOrder: '0',
  isActive: true,
  logo: null,
};

const ManageBrands = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadBrands = async () => {
    try {
      const response = await fetchBrands({ activeOnly: false });
      setBrands(response.data?.brands || []);
    } catch (error) {
      setMessage(error.message || 'Failed to load brands');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const filteredBrands = useMemo(
    () => brands.filter((brand) => brand.name.toLowerCase().includes(search.toLowerCase())),
    [brands, search],
  );

  const resetForm = () => {
    setEditingBrand(null);
    setFormData(initialForm);
    setShowForm(false);
  };

  const handleChange = (event) => {
    const { name, value, type, checked, files } = event.target;

    if (type === 'file') {
      setFormData((prev) => ({ ...prev, logo: files?.[0] || null }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    if (!formData.name.trim()) {
      setMessage('Brand name is required.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: formData.name.trim(),
        sortOrder: Number(formData.sortOrder || 0),
        isActive: formData.isActive,
        logo: formData.logo,
      };

      if (editingBrand) {
        await updateBrand(editingBrand._id, payload);
      } else {
        await createBrand(payload);
      }

      resetForm();
      await loadBrands();
    } catch (error) {
      setMessage(error.message || 'Failed to save brand');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (brand) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name || '',
      sortOrder: String(brand.sortOrder || 0),
      isActive: brand.isActive !== false,
      logo: null,
    });
    setShowForm(true);
  };

  const handleDelete = async (brandId) => {
    try {
      await deleteBrand(brandId);
      await loadBrands();
    } catch (error) {
      setMessage(error.message || 'Failed to delete brand');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manage Brands</h1>
          <p className="text-gray-500">Add, update, and remove premium brands shown on the user side.</p>
        </div>
        <button
          onClick={() => {
            setMessage('');
            setEditingBrand(null);
            setFormData(initialForm);
            setShowForm((value) => !value);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-white"
        >
          <FaPlus /> Add Brand
        </button>
      </div>

      {message ? <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">{message}</div> : null}

      {showForm && (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 rounded-2xl bg-white p-6 shadow-md md:grid-cols-2">
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Brand name"
            className="rounded-lg border border-gray-300 px-4 py-3"
          />
          <input
            name="sortOrder"
            type="number"
            value={formData.sortOrder}
            onChange={handleChange}
            placeholder="Sort order"
            className="rounded-lg border border-gray-300 px-4 py-3"
          />

          <label className="md:col-span-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-gray-300 p-4 hover:bg-gray-50">
            <FaImage className="text-gray-500" />
            <span className="text-sm text-gray-600">{formData.logo ? formData.logo.name : 'Upload brand logo'}</span>
            <input type="file" accept="image/*" name="logo" onChange={handleChange} className="hidden" />
          </label>

          {editingBrand?.logo?.url && !formData.logo ? (
            <div className="md:col-span-2">
              <div className="mb-2 text-sm font-medium text-gray-700">Current Logo</div>
              <img src={getImageUrl(editingBrand.logo)} alt={editingBrand.name} className="h-24 w-32 rounded-lg border border-gray-200 object-contain p-2" />
            </div>
          ) : null}

          {formData.logo ? (
            <div className="md:col-span-2">
              <div className="mb-2 text-sm font-medium text-gray-700">New Logo</div>
              <img src={URL.createObjectURL(formData.logo)} alt={formData.logo.name} className="h-24 w-32 rounded-lg border border-gray-200 object-contain p-2" />
            </div>
          ) : null}

          <label className="flex items-center gap-2">
            <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} />
            <span>Active brand</span>
          </label>

          <div className="md:col-span-2 flex gap-3">
            <button type="submit" disabled={submitting} className="rounded-lg bg-green-600 px-4 py-2 text-white disabled:bg-gray-400">
              {submitting ? 'Saving...' : editingBrand ? 'Update Brand' : 'Create Brand'}
            </button>
            <button type="button" onClick={resetForm} className="rounded-lg border border-gray-300 px-4 py-2">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl bg-white p-4 shadow-md">
        <div className="relative mb-4">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brands"
            className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4"
          />
        </div>

        {loading ? (
          <div className="p-6 text-center">Loading brands...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-3">Brand</th>
                  <th className="py-3">Order</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBrands.map((brand) => (
                  <tr key={brand._id} className="border-b last:border-0">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={getImageUrl(brand.logo)}
                          alt={brand.name}
                          className="h-14 w-20 rounded-lg border border-gray-200 object-contain p-2"
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = 'https://via.placeholder.com/120x80?text=Brand';
                          }}
                        />
                        <div className="font-medium">{brand.name}</div>
                      </div>
                    </td>
                    <td className="py-3">{brand.sortOrder || 0}</td>
                    <td className="py-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${brand.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {brand.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(brand)} className="rounded-lg bg-blue-50 px-3 py-1 text-blue-600">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleDelete(brand._id)} className="rounded-lg bg-red-50 px-3 py-1 text-red-600">
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageBrands;

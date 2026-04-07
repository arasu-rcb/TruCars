import React, { useEffect, useMemo, useState } from 'react';
import { FaEdit, FaPlus, FaSearch, FaTrash } from 'react-icons/fa';
import { createCarModel, deleteCarModel, fetchBrands, fetchCarModels, updateCarModel } from '../../api/adminApi';

const initialForm = {
  brand: '',
  model: '',
  year: '',
  variant: '',
  fuelType: '',
  transmission: '',
  bodyType: '',
};

const fuelTypes = ['', 'Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'];
const transmissions = ['', 'Manual', 'Automatic', 'CVT', 'AMT'];
const bodyTypes = ['', 'Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Wagon', 'Truck', 'Van', 'Car'];

const ManageModels = () => {
  const [models, setModels] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingModel, setEditingModel] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [modelsResponse, brandsResponse] = await Promise.all([fetchCarModels(), fetchBrands({ activeOnly: false })]);
      setModels(modelsResponse.data?.models || []);
      setBrands((brandsResponse.data?.brands || []).map((brand) => brand.name));
    } catch (error) {
      setMessage(error.message || 'Failed to load models');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredModels = useMemo(
    () =>
      models.filter((entry) =>
        [entry.brand, entry.model, entry.variant, entry.year]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [models, search],
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setEditingModel(null);
    setFormData(initialForm);
    setShowForm(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    if (!formData.brand || !formData.model || !formData.year) {
      setMessage('Brand, model name, and year are required.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        brand: formData.brand,
        model: formData.model,
        year: Number(formData.year),
        variant: formData.variant,
        fuelType: formData.fuelType,
        transmission: formData.transmission,
        bodyType: formData.bodyType,
      };

      if (editingModel) {
        await updateCarModel(editingModel._id, payload);
      } else {
        await createCarModel(payload);
      }

      resetForm();
      await loadData();
    } catch (error) {
      setMessage(error.message || 'Failed to save model');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (entry) => {
    setEditingModel(entry);
    setFormData({
      brand: entry.brand || '',
      model: entry.model || '',
      year: String(entry.year || ''),
      variant: entry.variant || '',
      fuelType: entry.fuelType || '',
      transmission: entry.transmission || '',
      bodyType: entry.bodyType || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteCarModel(id);
      await loadData();
    } catch (error) {
      setMessage(error.message || 'Failed to delete model');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manage Models</h1>
          <p className="text-gray-500">Add or update model names by the saved brands in the site.</p>
        </div>
        <button
          onClick={() => {
            setEditingModel(null);
            setFormData(initialForm);
            setShowForm((value) => !value);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-white"
        >
          <FaPlus /> Add Model
        </button>
      </div>

      {message ? <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">{message}</div> : null}

      {showForm && (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 rounded-2xl bg-white p-6 shadow-md md:grid-cols-2">
          <select name="brand" value={formData.brand} onChange={handleChange} className="rounded-lg border border-gray-300 px-4 py-3">
            <option value="">Select Brand</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>{brand}</option>
            ))}
          </select>
          <input name="model" value={formData.model} onChange={handleChange} placeholder="Model name" className="rounded-lg border border-gray-300 px-4 py-3" />
          <input name="year" type="number" value={formData.year} onChange={handleChange} placeholder="Year" className="rounded-lg border border-gray-300 px-4 py-3" />
          <input name="variant" value={formData.variant} onChange={handleChange} placeholder="Variant (optional)" className="rounded-lg border border-gray-300 px-4 py-3" />
          <select name="fuelType" value={formData.fuelType} onChange={handleChange} className="rounded-lg border border-gray-300 px-4 py-3">
            {fuelTypes.map((option) => <option key={option || 'none-fuel'} value={option}>{option || 'Fuel Type (optional)'}</option>)}
          </select>
          <select name="transmission" value={formData.transmission} onChange={handleChange} className="rounded-lg border border-gray-300 px-4 py-3">
            {transmissions.map((option) => <option key={option || 'none-trans'} value={option}>{option || 'Transmission (optional)'}</option>)}
          </select>
          <select name="bodyType" value={formData.bodyType} onChange={handleChange} className="rounded-lg border border-gray-300 px-4 py-3">
            {bodyTypes.map((option) => <option key={option || 'none-body'} value={option}>{option || 'Body Type (optional)'}</option>)}
          </select>

          <div className="md:col-span-2 flex gap-3">
            <button type="submit" disabled={submitting} className="rounded-lg bg-green-600 px-4 py-2 text-white disabled:bg-gray-400">
              {submitting ? 'Saving...' : editingModel ? 'Update Model' : 'Create Model'}
            </button>
            <button type="button" onClick={resetForm} className="rounded-lg border border-gray-300 px-4 py-2">Cancel</button>
          </div>
        </form>
      )}

      <div className="rounded-2xl bg-white p-4 shadow-md">
        <div className="relative mb-4">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by brand, model, year, or variant" className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4" />
        </div>

        {loading ? (
          <div className="p-6 text-center">Loading models...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-3">Brand</th>
                  <th className="py-3">Model</th>
                  <th className="py-3">Year</th>
                  <th className="py-3">Variant</th>
                  <th className="py-3">Specs</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredModels.map((entry) => (
                  <tr key={entry._id} className="border-b last:border-0">
                    <td className="py-3">{entry.brand}</td>
                    <td className="py-3 font-medium">{entry.model}</td>
                    <td className="py-3">{entry.year}</td>
                    <td className="py-3">{entry.variant || 'N/A'}</td>
                    <td className="py-3 text-xs text-gray-600">
                      {[entry.fuelType, entry.transmission, entry.bodyType].filter(Boolean).join(' / ') || 'N/A'}
                    </td>
                    <td className="py-3">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(entry)} className="rounded-lg bg-blue-50 px-3 py-1 text-blue-600"><FaEdit /></button>
                        <button onClick={() => handleDelete(entry._id)} className="rounded-lg bg-red-50 px-3 py-1 text-red-600"><FaTrash /></button>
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

export default ManageModels;

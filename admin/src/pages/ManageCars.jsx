import React, { useEffect, useMemo, useState } from 'react';
import { FaEdit, FaImage, FaPlus, FaSearch, FaTrash } from 'react-icons/fa';
import { createCar, deleteCar, fetchCars, updateCar } from '../../api/adminApi';
import { getImageUrl } from '../utils/adminData';

const initialForm = {
  brand: '',
  model: '',
  year: '',
  price: '',
  mileage: '',
  fuelType: 'Petrol',
  transmission: 'Manual',
  seats: '5',
  location: '',
  description: '',
  bodyType: 'SUV',
  color: '',
  engine: '',
  ownership: '',
  registrationNumber: '',
  availability: 'available',
  stockStatus: 'in_stock',
  isFeatured: false,
  isLatest: true,
  existingImages: [],
  images: [],
};

const fuelTypes = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'];
const transmissions = ['Manual', 'Automatic', 'CVT', 'AMT'];
const bodyTypes = ['SUV', 'Car', 'Sedan', 'Hatchback', 'Coupe', 'Convertible', 'Wagon', 'Truck', 'Van'];
const availabilityOptions = ['available', 'reserved', 'sold', 'out_of_stock'];
const stockOptions = ['in_stock', 'low_stock', 'sold_out'];
const normalizeNumericValue = (value) => {
  if (value === undefined || value === null) {
    return '';
  }

  if (typeof value === 'number') {
    return String(value);
  }

  const cleaned = String(value).replace(/[^0-9.]/g, '');
  return cleaned;
};

const ManageCars = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadCars = async () => {
    try {
      const response = await fetchCars({ adminView: true, limit: 100 });
      setCars(response.data?.cars || []);
    } catch (error) {
      setMessage(error.message || 'Failed to load cars');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCars();
  }, []);

  const filteredCars = useMemo(
    () =>
      cars.filter((car) => {
        const haystack = [
          car.brand,
          car.model,
          car.location,
          car.sourceSellRequest?.sellerDetails?.name,
          car.sourceSellRequest?.sellerDetails?.email,
          car.sourceSellRequest?.sellerDetails?.phone,
          car.latestOrder?.userName,
          car.latestOrder?.email,
          car.latestOrder?.phone,
          car.latestOrder?.user?.name,
          car.latestOrder?.user?.email,
          car.latestOrder?.user?.phone,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return haystack.includes(search.toLowerCase());
      }),
    [cars, search],
  );

  const getUserAccountStatus = (user) => {
    if (!user) return 'N/A';
    if (user.isBlocked) return 'Blocked';
    return user.status || 'Active';
  };

  const resetForm = () => {
    setEditingCar(null);
    setFormData(initialForm);
    setShowForm(false);
  };

  const handleChange = (event) => {
    const { name, value, type, checked, files } = event.target;

    if (type === 'file') {
      setFormData((prev) => ({ ...prev, images: Array.from(files || []) }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const validateForm = () => {
    if (!formData.brand || !formData.model || !formData.year || !formData.price || !formData.location) {
      setMessage('Please fill brand, model, year, price, and location.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    const payload = {
      ...formData,
      year: Number(formData.year),
      price: Number(formData.price),
      mileage: Number(formData.mileage || 0),
      seats: Number(formData.seats || 5),
    };

    try {
      if (editingCar) {
        await updateCar(editingCar._id, payload);
      } else {
        await createCar(payload);
      }

      resetForm();
      await loadCars();
    } catch (error) {
      setMessage(error.message || 'Failed to save car');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (car) => {
    setEditingCar(car);
    setFormData({
      brand: car.brand || '',
      model: car.model || '',
      year: normalizeNumericValue(car.year),
      price: normalizeNumericValue(car.price),
      mileage: normalizeNumericValue(car.mileage),
      fuelType: car.fuelType || 'Petrol',
      transmission: car.transmission || 'Manual',
      seats: normalizeNumericValue(car.seats || '5'),
      location: car.location || '',
      description: car.description || '',
      bodyType: car.specifications?.bodyType || 'SUV',
      color: car.specifications?.color || '',
      engine: car.specifications?.engine || '',
      ownership: car.specifications?.ownership || '',
      registrationNumber: car.specifications?.registrationNumber || '',
      availability: car.availability || 'available',
      stockStatus: car.stockStatus || 'in_stock',
      isFeatured: Boolean(car.isFeatured),
      isLatest: car.isLatest !== false,
      existingImages: car.images || [],
      images: [],
    });
    setShowForm(true);
  };

  const handleRemoveExistingImage = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      existingImages: prev.existingImages.filter((_, index) => index !== indexToRemove),
    }));
  };

  const handleDelete = async (carId) => {
    try {
      await deleteCar(carId);
      await loadCars();
    } catch (error) {
      setMessage(error.message || 'Failed to delete car');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manage Cars</h1>
          <p className="text-gray-500">Admin changes here update the user-facing inventory.</p>
        </div>
        <button
          onClick={() => {
            setMessage('');
            setFormData(initialForm);
            setEditingCar(null);
            setShowForm((value) => !value);
          }}
          className="inline-flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg"
        >
          <FaPlus /> Add Car
        </button>
      </div>

      {message ? <div className="bg-red-50 text-red-600 border border-red-200 rounded-xl p-4">{message}</div> : null}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="brand" value={formData.brand} onChange={handleChange} placeholder="Brand" className="px-4 py-3 border border-gray-300 rounded-lg" />
          <input name="model" value={formData.model} onChange={handleChange} placeholder="Model" className="px-4 py-3 border border-gray-300 rounded-lg" />
          <input name="year" type="number" value={formData.year} onChange={handleChange} placeholder="Year" className="px-4 py-3 border border-gray-300 rounded-lg" />
          <input name="price" type="number" value={formData.price} onChange={handleChange} placeholder="Price" className="px-4 py-3 border border-gray-300 rounded-lg" />
          <input name="mileage" type="number" value={formData.mileage} onChange={handleChange} placeholder="Mileage" className="px-4 py-3 border border-gray-300 rounded-lg" />
          <input name="location" value={formData.location} onChange={handleChange} placeholder="Location" className="px-4 py-3 border border-gray-300 rounded-lg" />

          <select name="fuelType" value={formData.fuelType} onChange={handleChange} className="px-4 py-3 border border-gray-300 rounded-lg">
            {fuelTypes.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <select name="transmission" value={formData.transmission} onChange={handleChange} className="px-4 py-3 border border-gray-300 rounded-lg">
            {transmissions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <select name="bodyType" value={formData.bodyType} onChange={handleChange} className="px-4 py-3 border border-gray-300 rounded-lg">
            {bodyTypes.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <input name="color" value={formData.color} onChange={handleChange} placeholder="Color" className="px-4 py-3 border border-gray-300 rounded-lg" />
          <input name="engine" value={formData.engine} onChange={handleChange} placeholder="Engine" className="px-4 py-3 border border-gray-300 rounded-lg" />
          <input name="ownership" value={formData.ownership} onChange={handleChange} placeholder="Ownership" className="px-4 py-3 border border-gray-300 rounded-lg" />
          <input name="registrationNumber" value={formData.registrationNumber} onChange={handleChange} placeholder="Registration Number" className="px-4 py-3 border border-gray-300 rounded-lg" />
          <input name="seats" type="number" value={formData.seats} onChange={handleChange} placeholder="Seats" className="px-4 py-3 border border-gray-300 rounded-lg" />

          <select name="availability" value={formData.availability} onChange={handleChange} className="px-4 py-3 border border-gray-300 rounded-lg">
            {availabilityOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <select name="stockStatus" value={formData.stockStatus} onChange={handleChange} className="px-4 py-3 border border-gray-300 rounded-lg">
            {stockOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>

          <label className="md:col-span-2 border border-dashed border-gray-300 rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50">
            <FaImage className="text-gray-500" />
            <span className="text-sm text-gray-600">
              {editingCar
                ? formData.images.length
                  ? `${formData.images.length} new image(s) selected`
                  : 'Add more photos or replace photos if needed'
                : formData.images.length
                  ? `${formData.images.length} image(s) selected`
                  : 'Upload car images'}
            </span>
            <input type="file" multiple accept="image/*" onChange={handleChange} name="images" className="hidden" />
          </label>

          {editingCar && formData.existingImages.length > 0 && (
            <div className="md:col-span-2">
              <div className="mb-2 text-sm font-medium text-gray-700">Current Photos</div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {formData.existingImages.map((image, index) => (
                  <div key={`${image.publicId || image.url}-${index}`} className="overflow-hidden rounded-xl border border-gray-200">
                    <img src={getImageUrl(image)} alt={`Current car ${index + 1}`} className="h-28 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveExistingImage(index)}
                      className="w-full border-t border-gray-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600"
                    >
                      Remove Photo
                    </button>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-gray-500">Upload new photos to add them alongside the remaining current photos.</p>
            </div>
          )}

          {formData.images.length > 0 && (
            <div className="md:col-span-2">
              <div className="mb-2 text-sm font-medium text-gray-700">New Photos</div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {formData.images.map((file) => (
                <img key={`${file.name}-${file.size}`} src={URL.createObjectURL(file)} alt={file.name} className="w-full h-28 object-cover rounded-lg" />
              ))}
              </div>
            </div>
          )}

          <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" className="md:col-span-2 px-4 py-3 border border-gray-300 rounded-lg" rows="4" />

          <label className="flex items-center gap-2">
            <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} />
            <span>Featured Car</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isLatest" checked={formData.isLatest} onChange={handleChange} />
            <span>Latest Car</span>
          </label>

          <div className="md:col-span-2 flex gap-3">
            <button type="submit" disabled={submitting} className="bg-green-600 text-white px-4 py-2 rounded-lg disabled:bg-gray-400">
              {submitting ? 'Saving...' : editingCar ? 'Update Car' : 'Create Car'}
            </button>
            <button type="button" onClick={resetForm} className="border border-gray-300 px-4 py-2 rounded-lg">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-md p-4">
        <div className="relative mb-4">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by brand, model, seller, or buyer" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg" />
        </div>

        {loading ? (
          <div className="p-6 text-center">Loading cars...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-3">Car</th>
                  <th className="py-3">Price</th>
                  <th className="py-3">Specs</th>
                  <th className="py-3">Flags</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCars.map((car) => (
                  <tr key={car._id} className="border-b last:border-0">
                    <td className="py-3">
                      <div className="flex items-start gap-3">
                        <img
                          src={getImageUrl(car.images?.[0])}
                          alt={`${car.brand} ${car.model}`}
                          className="h-16 w-24 flex-shrink-0 rounded-lg border border-gray-200 object-cover"
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = 'https://via.placeholder.com/320x220?text=No+Image';
                          }}
                        />
                        <div>
                          <div className="font-medium">{car.brand} {car.model} {car.year ? `(${car.year})` : ''}</div>
                          <div className="text-xs text-gray-500">{car.location || 'N/A'}</div>
                          {car.sourceType === 'sell_request' && (
                            <div className="mt-1">
                              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                                Uploaded by user
                              </span>
                            </div>
                          )}
                          {car.sourceSellRequest?.sellerDetails?.name && (
                            <div className="mt-1 text-xs text-gray-500">
                              Seller: {car.sourceSellRequest.sellerDetails.name}
                              {car.sourceSellRequest.sellerDetails.email ? ` • ${car.sourceSellRequest.sellerDetails.email}` : ''}
                              {car.sourceSellRequest.sellerDetails.phone ? ` • ${car.sourceSellRequest.sellerDetails.phone}` : ''}
                            </div>
                          )}
                          {car.sourceSellRequest?.user && (
                            <div className="mt-1 text-xs text-gray-400">
                              Seller account: {car.sourceSellRequest.user.name || 'N/A'}
                              {car.sourceSellRequest.user.phone ? ` • ${car.sourceSellRequest.user.phone}` : ''}
                            </div>
                          )}
                          {car.latestOrder && (
                            <div className="mt-2 rounded-lg border border-blue-100 bg-blue-50 px-2 py-1.5 text-xs text-blue-800">
                              <div className="font-semibold uppercase tracking-[0.12em] text-[10px] text-blue-700">Buyer Info</div>
                              <div>{car.latestOrder.userName || car.latestOrder.user?.name || 'N/A'}</div>
                              <div>
                                {car.latestOrder.email || car.latestOrder.user?.email || 'N/A'}
                                {(car.latestOrder.phone || car.latestOrder.user?.phone) ? ` • ${car.latestOrder.phone || car.latestOrder.user?.phone}` : ''}
                              </div>
                              <div>
                                Order: {car.latestOrder.orderStatus || 'N/A'}
                                {car.latestOrder.paymentStatus ? ` • Payment ${car.latestOrder.paymentStatus}` : ''}
                              </div>
                              <div>Account: {getUserAccountStatus(car.latestOrder.user)}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3">₹{Number(car.price || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3">{car.fuelType} / {car.transmission} / {car.specifications?.bodyType || 'N/A'}</td>
                    <td className="py-3 text-xs">
                      {car.isFeatured ? 'Featured ' : ''}{car.isLatest ? 'Latest' : ''}
                    </td>
                    <td className="py-3 flex gap-2">
                      <button onClick={() => handleEdit(car)} className="px-3 py-1 rounded-lg bg-blue-50 text-blue-600"><FaEdit /></button>
                      <button onClick={() => handleDelete(car._id)} className="px-3 py-1 rounded-lg bg-red-50 text-red-600"><FaTrash /></button>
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

export default ManageCars;

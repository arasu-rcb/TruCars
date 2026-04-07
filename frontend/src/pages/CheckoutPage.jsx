import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaCar,
  FaCheckCircle,
  FaCreditCard,
  FaMapMarkerAlt,
  FaPhone,
  FaRupeeSign,
  FaSpinner,
  FaUser,
} from 'react-icons/fa';
import { createOrder, fetchCarById, getCurrentUser } from '../api/platformApi';
import { formatPrice, mapCarFromApi } from '../utils/dataMappers';
import { getCarImages } from '../utils/imageHelper';

const EMPTY_BREAKDOWN = {
  baseAmount: 0,
  taxAmount: 0,
  deliveryCharge: 0,
  discountAmount: 0,
  totalPayable: 0,
};

const CheckoutPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [car, setCar] = useState(location.state?.car || null);
  const [loading, setLoading] = useState(!location.state?.car);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
    deliveryDate: '',
    specialRequests: '',
    paymentMethod: 'placeholder',
  });

  useEffect(() => {
    if (car) {
      setLoading(false);
      return;
    }

    const loadCar = async () => {
      try {
        const response = await fetchCarById(id);
        setCar(mapCarFromApi(response.data?.car));
      } catch (apiError) {
        setError(apiError.message || 'Failed to load checkout details.');
      } finally {
        setLoading(false);
      }
    };

    loadCar();
  }, [car, id]);

  useEffect(() => {
    const userData = localStorage.getItem('userData');

    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setFormData((prev) => ({
          ...prev,
          fullName: parsedUser.name || prev.fullName,
          email: parsedUser.email || prev.email,
          phone: parsedUser.phone || prev.phone,
          address: parsedUser.address || prev.address,
        }));
      } catch (parseError) {
        console.error('Failed to parse saved user data', parseError);
      }
    }

    const loadCurrentUser = async () => {
      const token = localStorage.getItem('userToken') || localStorage.getItem('token');
      if (!token) return;

      try {
        const response = await getCurrentUser();
        const user = response.data?.user;
        if (!user) return;

        setFormData((prev) => ({
          ...prev,
          fullName: user.name || prev.fullName,
          email: user.email || prev.email,
          phone: user.phone || prev.phone,
          address: user.address || prev.address,
        }));
      } catch (apiError) {
        console.error('Failed to fetch current user', apiError);
      }
    };

    loadCurrentUser();
  }, []);

  const carImages = useMemo(() => getCarImages(car), [car]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const requiredFields = ['fullName', 'email', 'phone', 'address', 'city', 'pincode'];
    const missingField = requiredFields.find((field) => !formData[field]?.trim());

    if (missingField) {
      setError('Please fill in all required customer and delivery details.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await createOrder({
        selectedCarId: car.id,
        userName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: `${formData.address}, ${formData.city} - ${formData.pincode}`,
        streetAddress: formData.address,
        city: formData.city,
        pincode: formData.pincode,
        deliveryDate: formData.deliveryDate || undefined,
        specialRequests: formData.specialRequests,
        paymentMethod: formData.paymentMethod,
        paymentStatus: 'paid',
        totalAmount: 0,
        paymentBreakdown: EMPTY_BREAKDOWN,
      });

      setSuccess('Order placed successfully. It has been sent to the admin for approval.');
      setTimeout(() => {
        navigate('/my-orders');
      }, 1500);
    } catch (apiError) {
      setError(apiError.message || 'Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="mx-auto mb-4 animate-spin text-4xl text-gray-700" />
          <p className="text-gray-600">Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900">Car not found</h1>
          <p className="mt-3 text-gray-600">{error || 'We could not load this car for checkout.'}</p>
          <button
            type="button"
            onClick={() => navigate('/buy')}
            className="mt-6 rounded-lg bg-gray-900 px-5 py-3 font-semibold text-white"
          >
            Back to Buy Cars
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <FaArrowLeft />
          Back
        </button>

        {success && (
          <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-green-700">
            <div className="flex items-center gap-3">
              <FaCheckCircle className="text-lg" />
              <span>{success}</span>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-8">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">Order Details</p>
                <h1 className="mt-2 text-3xl font-bold text-gray-900">Complete your car order</h1>
                <p className="mt-3 text-gray-600">
                  The payment amounts are currently fixed at zero as a placeholder. You can update the pricing logic later.
                </p>
              </div>

              <form className="space-y-8" onSubmit={handleSubmit}>
                <div>
                  <h2 className="mb-4 text-lg font-semibold text-gray-900">Customer information</h2>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                        <FaUser />
                        Full name
                      </span>
                      <input
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                        placeholder="Enter full name"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                        <FaPhone />
                        Phone number
                      </span>
                      <input
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                        placeholder="Enter phone number"
                      />
                    </label>
                    <label className="block md:col-span-2">
                      <span className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                        <FaCreditCard />
                        Email address
                      </span>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                        placeholder="Enter email address"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <h2 className="mb-4 text-lg font-semibold text-gray-900">Delivery information</h2>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <label className="block md:col-span-2">
                      <span className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                        <FaMapMarkerAlt />
                        Street address
                      </span>
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        rows="3"
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                        placeholder="Enter delivery address"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 text-sm font-medium text-gray-700">City</span>
                      <input
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                        placeholder="Enter city"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 text-sm font-medium text-gray-700">Pincode</span>
                      <input
                        name="pincode"
                        value={formData.pincode}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                        placeholder="Enter pincode"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                        <FaCalendarAlt />
                        Preferred delivery date
                      </span>
                      <input
                        type="date"
                        name="deliveryDate"
                        value={formData.deliveryDate}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 text-sm font-medium text-gray-700">Payment mode</span>
                      <select
                        name="paymentMethod"
                        value={formData.paymentMethod}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                      >
                        <option value="placeholder">Placeholder Payment</option>
                        <option value="card">Card</option>
                        <option value="upi">UPI</option>
                        <option value="netbanking">Net Banking</option>
                        <option value="cash">Cash</option>
                      </select>
                    </label>
                    <label className="block md:col-span-2">
                      <span className="mb-2 text-sm font-medium text-gray-700">Special requests</span>
                      <textarea
                        name="specialRequests"
                        value={formData.specialRequests}
                        onChange={handleChange}
                        rows="4"
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                        placeholder="Anything the admin should know about this order"
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gray-900 px-6 py-4 text-base font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? <FaSpinner className="animate-spin" /> : <FaCheckCircle />}
                  {submitting ? 'Placing order...' : 'Pay & Place Order'}
                </button>
              </form>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
              <img
                src={carImages[0]}
                alt={`${car.brand} ${car.model}`}
                className="h-56 w-full object-cover"
              />
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {car.brand} {car.model}
                    </h2>
                    <p className="mt-2 text-sm text-gray-500">{car.year || 'Used'} model</p>
                  </div>
                  <FaCar className="mt-1 text-xl text-gray-400" />
                </div>
                <div className="mt-6 space-y-3 text-sm text-gray-600">
                  <div className="flex items-center justify-between">
                    <span>Actual car price</span>
                    <span className="font-semibold text-gray-900">{formatPrice(car.price)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Mileage</span>
                    <span className="font-semibold text-gray-900">{car.mileage}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Location</span>
                    <span className="font-semibold text-gray-900">{car.location}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900">Payment summary</h3>
              <p className="mt-2 text-sm text-gray-500">Temporary placeholder values stored with the order.</p>
              <div className="mt-6 space-y-4 text-sm text-gray-600">
                <div className="flex items-center justify-between">
                  <span>Base amount</span>
                  <span className="font-semibold text-gray-900">₹0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Tax</span>
                  <span className="font-semibold text-gray-900">₹0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Delivery charge</span>
                  <span className="font-semibold text-gray-900">₹0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Discount</span>
                  <span className="font-semibold text-gray-900">₹0</span>
                </div>
                <div className="flex items-center justify-between border-t border-gray-200 pt-4 text-base font-bold text-gray-900">
                  <span>Total payable</span>
                  <span className="flex items-center gap-1">
                    <FaRupeeSign className="text-sm" />
                    0
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;

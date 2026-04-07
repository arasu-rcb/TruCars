import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaCar,
  FaCogs,
  FaGasPump,
  FaShare,
  FaShoppingCart,
  FaShoppingBag,
  FaTachometerAlt,
  FaWhatsapp,
} from 'react-icons/fa';
import { MdElectricCar, MdLocationOn, MdVerified } from 'react-icons/md';
import { checkCarOwnership, fetchCarById } from '../api/platformApi';
import { formatPrice, mapCarFromApi } from '../utils/dataMappers';
import { getCarImages } from '../utils/imageHelper';
import { useCart } from '../context/CartContext';

const CarDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [car, setCar] = useState(location.state?.car || null);
  const [loading, setLoading] = useState(!location.state?.car);
  const [error, setError] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [cartNotice, setCartNotice] = useState('');
  const [isOwner, setIsOwner] = useState(false);
  const { addToCart, isInCart } = useCart();

  useEffect(() => {
    if (car) return;

    const loadCar = async () => {
      try {
        const response = await fetchCarById(id);
        setCar(mapCarFromApi(response.data?.car));
      } catch (apiError) {
        setError(apiError.message || 'Failed to load car details');
      } finally {
        setLoading(false);
      }
    };

    loadCar();
  }, [car, id]);

  useEffect(() => {
    const loadOwnership = async () => {
      try {
        const response = await checkCarOwnership(id);
        setIsOwner(Boolean(response?.data?.isOwner ?? response?.isOwner));
      } catch (ownershipError) {
        console.error('Ownership check failed', ownershipError);
        setIsOwner(false);
      }
    };

    loadOwnership();
  }, [id]);

  const carImages = useMemo(() => getCarImages(car), [car]);

  const features = useMemo(
    () => [
      { icon: <FaTachometerAlt />, label: 'Mileage', value: car?.mileage },
      { icon: <FaCalendarAlt />, label: 'Year', value: car?.year || 'N/A' },
      {
        icon: car?.fuelType === 'Electric' ? <MdElectricCar /> : <FaGasPump />,
        label: 'Fuel Type',
        value: car?.fuelType,
      },
      { icon: <FaCogs />, label: 'Transmission', value: car?.transmission },
      { icon: <FaCar />, label: 'Body Type', value: car?.bodyType },
      { icon: <MdLocationOn />, label: 'Location', value: car?.location },
    ],
    [car],
  );

  const specifications = useMemo(
    () => [
      { label: 'Engine', value: car?.engine || '1998 cc' },
      { label: 'Horsepower', value: car?.horsepower || '190 bhp' },
      { label: 'Torque', value: car?.torque || '320 Nm' },
      { label: 'Seating Capacity', value: car?.seatingCapacity || '5 Seater' },
      { label: 'Fuel Tank Capacity', value: car?.fuelTankCapacity || '55 Liters' },
      { label: 'Ground Clearance', value: car?.groundClearance || '180 mm' },
    ],
    [car],
  );

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % carImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + carImages.length) % carImages.length);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      window.alert('Link copied to clipboard!');
    } catch (shareError) {
      console.error('Share failed', shareError);
    }
  };

  const handleWhatsApp = () => {
    window.open(`https://wa.me/919092044223?text=I'm%20interested%20in%20${car.brand}%20${car.model}`, '_blank');
  };

  const handleAddToCart = () => {
    const added = addToCart(car);
    setCartNotice(added ? `${car.brand} ${car.model} added to cart.` : `${car.brand} ${car.model} is already in your cart.`);
    window.setTimeout(() => {
      setCartNotice('');
    }, 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading car details...</p>
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">{error || 'Car not found'}</p>
          <button onClick={() => navigate('/buy')} className="mt-4 text-blue-600 hover:text-blue-700">
            Back to Cars
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6">
          <FaArrowLeft /> Back to Cars
        </button>

        {error && (
          <div className="mb-6 bg-red-50 text-red-700 border border-red-200 rounded-xl p-4">
            {error}
          </div>
        )}

        {cartNotice && (
          <div className="mb-6 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl p-4">
            {cartNotice}
          </div>
        )}

        {isOwner && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-emerald-50 p-4">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-emerald-700">Your Listing</p>
            <p className="mt-1 text-sm text-emerald-900">
              This car was uploaded from your account, so you can easily recognize your own listing.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden relative">
              <img
                src={carImages[currentImageIndex]}
                alt={`${car.brand} ${car.model}`}
                className="w-full h-96 object-cover"
                onError={(event) => {
                  event.target.onerror = null;
                  event.target.src = 'https://via.placeholder.com/800x500?text=Image+Not+Found';
                }}
              />
              {carImages.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition"
                  >
                    ‹
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition"
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
              {carImages.map((image, index) => (
                <button
                  key={image + index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`w-24 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 transition ${
                    index === currentImageIndex ? 'border-gray-800' : 'border-gray-200'
                  }`}
                >
                  <img
                    src={image}
                    alt={`${car.model} view ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(event) => {
                      event.target.onerror = null;
                      event.target.src = 'https://via.placeholder.com/100x80?text=No+Image';
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                    {car.brand} {car.model}
                  </h1>
                  <div className="flex items-center gap-2 mt-2">
                    <MdLocationOn className="text-gray-400 text-sm" />
                    <span className="text-gray-600 text-sm">{car.location || 'Chennai'}</span>
                  </div>
                </div>
                <div className="bg-green-100 px-3 py-1 rounded-full flex items-center gap-1">
                  <MdVerified className="text-green-600" />
                  <span className="text-green-600 text-sm font-semibold">Verified</span>
                </div>
              </div>

              {isOwner && (
                <div className="mb-4 inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                  Uploaded by you
                </div>
              )}

              <div className="border-t border-gray-100 pt-4 mb-4">
                <p className="text-3xl font-bold text-gray-800">{formatPrice(car.price)}</p>
                <p className="text-sm text-green-600 mt-1">EMI from {formatPrice(car.emi)}/month*</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="text-gray-500 text-lg">{feature.icon}</div>
                    <div>
                      <p className="text-xs text-gray-500">{feature.label}</p>
                      <p className="text-sm font-semibold text-gray-800">{feature.value || 'N/A'}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mb-6">
                <h3 className="font-semibold text-gray-800 mb-2">Description</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {car.description ||
                    `This ${car.brand} ${car.model} is in excellent condition with only ${car.mileage} driven. Well-maintained with regular service records. Perfect for family or professional use.`}
                </p>
              </div>

              <div className="flex gap-3 mb-4">
                <button
                  onClick={handleAddToCart}
                  className={`px-4 rounded-lg transition flex items-center justify-center gap-2 border ${
                    isInCart(car.id)
                      ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaShoppingCart />
                </button>
                <button
                  onClick={() => navigate(`/checkout/${car.id}`, { state: { car } })}
                  className="flex-1 bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <FaShoppingBag /> Buy Now
                </button>
                <button
                  onClick={handleWhatsApp}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <FaWhatsapp /> Enquire
                </button>
                <button
                  onClick={handleShare}
                  className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  <FaShare className="text-gray-600" />
                </button>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                <h3 className="text-base font-semibold text-gray-800">Checkout Flow</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Buy now opens a dedicated order page where the customer enters delivery details,
                  payment is stored with placeholder zero values, and the request goes to admin for approval.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Specifications</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {specifications.map((spec, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">{spec.label}</p>
                <p className="font-semibold text-gray-800">{spec.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetails;

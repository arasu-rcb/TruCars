// pages/BuyCar.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FaCar,
  FaChevronLeft,
  FaChevronRight,
  FaCogs,
  FaEye,
  FaFilter,
  FaGasPump,
  FaMapMarkerAlt,
  FaShoppingCart,
  FaShoppingBag,
  FaTachometerAlt,
  FaTimes,
  FaChevronDown,
  FaChevronUp
} from 'react-icons/fa';
import { MdElectricCar, MdLocationOn } from 'react-icons/md';
import { fetchCars } from '../api/platformApi';
import { formatPrice, mapCarFromApi } from '../utils/dataMappers';
import { useCart } from '../context/CartContext';


const BuyCar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [cartNotice, setCartNotice] = useState('');
  const [expandedFilters, setExpandedFilters] = useState({
    location: true,
    brand: true,
    model: true,
    year: true,
    price: true,
    fuelType: true,
    transmission: true,
    bodyType: true,
    color: true
  });
  const { addToCart, isInCart } = useCart();
  const [filters, setFilters] = useState({
    location: '',
    brand: '',
    model: '',
    minYear: '',
    maxYear: '',
    maxMileage: 1200000,
    maxPrice: 20000000,
    bodyTypes: [],
    transmissions: [],
    fuelTypes: [],
    colors: [],
  });
  const [currentUserId, setCurrentUserId] = useState('');

  const carsPerPage = 6;

  useEffect(() => {
    const loadCars = async () => {
      try {
        const response = await fetchCars({ limit: 100 });
        const mappedCars = (response.data?.cars || []).map(mapCarFromApi);
        setCars(mappedCars);
      } catch (apiError) {
        setError(apiError.message || 'Failed to load cars');
      } finally {
        setLoading(false);
      }
    };

    loadCars();
  }, []);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('userData') || localStorage.getItem('user');
      if (!storedUser) return;

      const parsedUser = JSON.parse(storedUser);
      setCurrentUserId(parsedUser?._id || parsedUser?.id || '');
    } catch (error) {
      console.error('Failed to read current user', error);
    }
  }, []);

  useEffect(() => {
    if (!location.state) return;

    if (location.state.filterBrand) {
      setFilters((prev) => ({ ...prev, brand: location.state.filterBrand, model: '' }));
    }

    if (location.state.selectedVehicle) {
      setFilters((prev) => ({
        ...prev,
        brand: location.state.selectedVehicle.brand || '',
        model: location.state.selectedVehicle.model || '',
      }));
    }

    window.history.replaceState({}, document.title);
  }, [location.state]);

  const brands = useMemo(
    () => [...new Set(cars.map((car) => car.brand).filter(Boolean))].sort(),
    [cars],
  );
  const models = useMemo(
    () =>
      [...new Set(cars.filter((car) => !filters.brand || car.brand === filters.brand).map((car) => car.model).filter(Boolean))].sort(),
    [cars, filters.brand],
  );
  const bodyTypes = useMemo(() => [...new Set(cars.map((car) => car.bodyType).filter(Boolean))].sort(), [cars]);
  const transmissions = useMemo(() => [...new Set(cars.map((car) => car.transmission).filter(Boolean))].sort(), [cars]);
  const fuelTypes = useMemo(() => [...new Set(cars.map((car) => car.fuelType).filter(Boolean))].sort(), [cars]);
  const colors = useMemo(() => [...new Set(cars.map((car) => car.color).filter(Boolean))].sort(), [cars]);
  const years = useMemo(() => [...new Set(cars.map((car) => car.year).filter(Boolean))].sort((a, b) => b - a), [cars]);

  const filteredCars = useMemo(
    () =>
      cars.filter((car) => {
        if (filters.brand && car.brand !== filters.brand) return false;
        if (filters.model && car.model !== filters.model) return false;
        if (filters.minYear && car.year < Number(filters.minYear)) return false;
        if (filters.maxYear && car.year > Number(filters.maxYear)) return false;
        if (filters.bodyTypes.length && !filters.bodyTypes.includes(car.bodyType)) return false;
        if (filters.transmissions.length && !filters.transmissions.includes(car.transmission)) return false;
        if (filters.fuelTypes.length && !filters.fuelTypes.includes(car.fuelType)) return false;
        if (filters.colors.length && !filters.colors.includes(car.color)) return false;
        if (filters.location && !car.location?.toLowerCase().includes(filters.location.toLowerCase())) return false;
        if (car.price > filters.maxPrice) return false;
        if (car.mileageNum > filters.maxMileage) return false;
        return true;
      }),
    [cars, filters],
  );

  const totalPages = Math.max(Math.ceil(filteredCars.length / carsPerPage), 1);
  const currentCars = filteredCars.slice((currentPage - 1) * carsPerPage, currentPage * carsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const toggleListFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value) ? prev[key].filter((item) => item !== value) : [...prev[key], value],
    }));
  };

  const clearAllFilters = () =>
    setFilters({
      location: '',
      brand: '',
      model: '',
      minYear: '',
      maxYear: '',
      maxMileage: 1200000,
      maxPrice: 20000000,
      bodyTypes: [],
      transmissions: [],
      fuelTypes: [],
      colors: [],
    });

  const toggleFilter = (filterName) => {
    setExpandedFilters(prev => ({
      ...prev,
      [filterName]: !prev[filterName]
    }));
  };

  const handleAddToCart = (car) => {
    const added = addToCart(car);
    setCartNotice(added ? `${car.brand} ${car.model} added to cart.` : `${car.brand} ${car.model} is already in your cart.`);
    window.setTimeout(() => {
      setCartNotice('');
    }, 2500);
  };

  const FilterGroup = ({ title, name, children }) => (
    <div className="border-b border-gray-200 pb-4">
      <button
        onClick={() => toggleFilter(name)}
        className="w-full flex justify-between items-center py-3 text-left"
      >
        <span className="font-semibold text-gray-800">{title}</span>
        {expandedFilters[name] ? <FaChevronUp /> : <FaChevronDown />}
      </button>
      {expandedFilters[name] && <div className="mt-2">{children}</div>}
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Buy Your Dream Car</h1>
          <p className="text-gray-600 mt-1">Browse live inventory synced with the admin panel.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => setShowMobileFilters(true)}
          className="lg:hidden w-full mb-4 bg-white border border-gray-300 rounded-lg py-3 flex items-center justify-center gap-2"
        >
          <FaFilter /> Filters
        </button>

        {cartNotice && (
          <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
            {cartNotice}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className={`lg:w-80 flex-shrink-0 ${showMobileFilters ? 'fixed inset-0 z-50 bg-white overflow-y-auto' : 'hidden lg:block'}`}>
            {showMobileFilters && (
              <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center">
                <h2 className="text-xl font-bold">Filters</h2>
                <button onClick={() => setShowMobileFilters(false)} className="p-2">
                  <FaTimes />
                </button>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm p-4 space-y-4">
              <FilterGroup title="Location" name="location">
                <div className="relative">
                  <MdLocationOn className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={filters.location}
                    onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value }))}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500"
                    placeholder="Search location"
                  />
                </div>
              </FilterGroup>

              <FilterGroup title="Brand" name="brand">
                <select
                  value={filters.brand}
                  onChange={(e) => setFilters((prev) => ({ ...prev, brand: e.target.value, model: '' }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500"
                >
                  <option value="">All Brands</option>
                  {brands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </FilterGroup>

              <FilterGroup title="Model" name="model">
                <select
                  value={filters.model}
                  onChange={(e) => setFilters((prev) => ({ ...prev, model: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500"
                  disabled={!models.length}
                >
                  <option value="">All Models</option>
                  {models.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </FilterGroup>

              <FilterGroup title="Year" name="year">
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={filters.minYear}
                    onChange={(e) => setFilters((prev) => ({ ...prev, minYear: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Min Year</option>
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filters.maxYear}
                    onChange={(e) => setFilters((prev) => ({ ...prev, maxYear: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Max Year</option>
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </FilterGroup>

              <FilterGroup title="Price Range" name="price">
                <div className="space-y-2">
                  <input
                    type="range"
                    min="100000"
                    max="20000000"
                    step="100000"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>₹1,00,000</span>
                    <span>{formatPrice(filters.maxPrice)}</span>
                  </div>
                </div>
              </FilterGroup>

              <FilterGroup title="Fuel Type" name="fuelType">
                <div className="space-y-2">
                  {fuelTypes.map((type) => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={filters.fuelTypes.includes(type)} 
                        onChange={() => toggleListFilter('fuelTypes', type)} 
                        className="rounded border-gray-300"
                      />
                      <span className="text-gray-700">{type}</span>
                    </label>
                  ))}
                </div>
              </FilterGroup>

              <FilterGroup title="Transmission" name="transmission">
                <div className="space-y-2">
                  {transmissions.map((type) => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={filters.transmissions.includes(type)} 
                        onChange={() => toggleListFilter('transmissions', type)} 
                        className="rounded border-gray-300"
                      />
                      <span className="text-gray-700">{type}</span>
                    </label>
                  ))}
                </div>
              </FilterGroup>

              <FilterGroup title="Body Type" name="bodyType">
                <div className="space-y-2">
                  {bodyTypes.map((type) => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={filters.bodyTypes.includes(type)} 
                        onChange={() => toggleListFilter('bodyTypes', type)} 
                        className="rounded border-gray-300"
                      />
                      <span className="text-gray-700">{type}</span>
                    </label>
                  ))}
                </div>
              </FilterGroup>

              <FilterGroup title="Color" name="color">
                <div className="grid grid-cols-2 gap-2">
                  {colors.map((color) => (
                    <label key={color} className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={filters.colors.includes(color)} 
                        onChange={() => toggleListFilter('colors', color)} 
                        className="rounded border-gray-300"
                      />
                      <span className="text-gray-700 text-sm">{color}</span>
                    </label>
                  ))}
                </div>
              </FilterGroup>
            </div>
          </aside>

          {/* Results Section */}
          <section className="flex-1">
            <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <p className="text-gray-600">Found {filteredCars.length} cars</p>
              <button onClick={clearAllFilters} className="text-sm text-gray-600 hover:text-gray-800 underline">
                Clear All Filters
              </button>
            </div>

            {loading && (
              <div className="bg-white rounded-xl p-10 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading cars...</p>
              </div>
            )}
            
            {error && (
              <div className="bg-red-50 text-red-600 rounded-xl p-4 mb-4 border border-red-200">
                {error}
              </div>
            )}

            {!loading && !error && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {currentCars.map((car) => (
                  <article key={car.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative h-48 overflow-hidden">
                      <img 
                        src={car.image} 
                        alt={`${car.brand} ${car.model}`} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/400x250?text=Image+Not+Found';
                        }}
                      />
                      <span className="absolute top-3 right-3 bg-gray-800 text-white px-2 py-1 rounded-lg text-xs font-semibold">
                        {car.year || 'Used'}
                      </span>
                      {currentUserId && car.ownerUserId === currentUserId && (
                        <div className="absolute left-3 top-3 rounded-full border border-emerald-200 bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur">
                          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                            Uploaded by you
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex justify-between items-start mb-2 gap-3">
                        <h3 className="text-xl font-bold text-gray-800">{car.brand} {car.model}</h3>
                        <div className="flex items-center gap-1 text-gray-500 text-sm">
                          <FaMapMarkerAlt size={12} />
                          <span className="truncate max-w-[120px]">{car.location || 'Chennai'}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <FaTachometerAlt className="text-gray-500" />
                          <span>{car.mileage || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          {car.fuelType === 'Electric' ? <MdElectricCar className="text-gray-500" /> : <FaGasPump className="text-gray-500" />}
                          <span>{car.fuelType || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <FaCogs className="text-gray-500" />
                          <span>{car.transmission || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <FaCar className="text-gray-500" />
                          <span>{car.bodyType || 'N/A'}</span>
                        </div>
                      </div>

                      <div className="border-t border-gray-100 pt-3 mb-3">
                        <p className="text-2xl font-bold text-gray-800">{formatPrice(car.price)}</p>
                        <p className="text-sm text-green-600">EMI from {formatPrice(car.emi)}/month*</p>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <button
                          onClick={() => handleAddToCart(car)}
                          className={`w-full rounded-lg border py-2 transition flex items-center justify-center gap-2 ${
                            isInCart(car.id)
                              ? 'border-blue-200 bg-blue-50 text-blue-700'
                              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                          title={isInCart(car.id) ? 'Already in cart' : 'Add to cart'}
                        >
                          <FaShoppingCart />
                          Cart
                        </button>
                        <button
                          onClick={() => navigate(`/car/${car.id}`, { state: { car } })}
                          className="w-full border border-gray-300 hover:bg-gray-50 text-gray-800 font-semibold py-2 rounded-lg transition flex items-center justify-center gap-2"
                        >
                          <FaEye />
                          Details
                        </button>
                        <button
                          onClick={() => navigate(`/checkout/${car.id}`, { state: { car } })}
                          className="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-2 rounded-lg transition flex items-center justify-center gap-2"
                        >
                          <FaShoppingBag />
                          Buy Now
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {!loading && !currentCars.length && !error && (
              <div className="text-center py-12 bg-white rounded-xl">
                <p className="text-gray-500 text-lg">No cars found matching your filters.</p>
                <button onClick={clearAllFilters} className="mt-4 text-gray-600 hover:text-gray-800 underline">
                  Clear All Filters
                </button>
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button 
                  onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))} 
                  disabled={currentPage === 1} 
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaChevronLeft />
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      page === currentPage 
                        ? 'bg-gray-800 text-white' 
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button 
                  onClick={() => setCurrentPage((page) => Math.min(page + 1, totalPages))} 
                  disabled={currentPage === totalPages} 
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaChevronRight />
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default BuyCar;

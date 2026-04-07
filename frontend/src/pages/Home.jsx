// pages/HomePage.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import heroBg from '../assets/home-bg.jpg';
import car1 from '../assets/img-1.webp';
import car2 from '../assets/img-2.webp';

import {
  FaSearch,
  FaGasPump,
  FaCogs,
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaTachometerAlt,
  FaRupeeSign,
  FaCheckCircle,
  FaFileInvoice,
  FaMoneyBillWave,
  FaHandshake,
  FaCar,
  FaUsers,
  FaStar,
  FaQuoteLeft
} from 'react-icons/fa';

import { MdElectricCar, MdVerified, MdSpeed } from 'react-icons/md';
import { GiMechanicGarage, GiReceiveMoney } from 'react-icons/gi';
import { fetchApprovedReviews, fetchBrands, fetchCars } from '../api/platformApi';
import { formatPrice, mapCarFromApi, mapReviewFromApi } from '../utils/dataMappers';
import { getImageUrl } from '../utils/imageHelper';

const HomePage = () => {
  const navigate = useNavigate();
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [liveVehicles, setLiveVehicles] = useState([]);
  const [searchInventory, setSearchInventory] = useState([]);
  const [liveTestimonials, setLiveTestimonials] = useState([]);
  const [premiumBrands, setPremiumBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isBrandsCarouselPaused, setIsBrandsCarouselPaused] = useState(false);
  const [statsInView, setStatsInView] = useState(false);
  const [statsReplayToken, setStatsReplayToken] = useState(0);
  const [animatedStats, setAnimatedStats] = useState({
    happyCustomers: 0,
    fastCarSales: 0,
    verifiedCars: 0,
    trustTransparency: 0,
  });

  const brandsContainerRef = useRef(null);
  const vehiclesContainerRef = useRef(null);
  const isBrandsCarouselPausedRef = useRef(false);
  const statsSectionRef = useRef(null);

  const loopingBrandLogos = premiumBrands;
  const trustStats = [
    {
      key: 'happyCustomers',
      target: 98,
      colorClasses: 'from-blue-50 to-blue-100 text-blue-600',
      icon: <FaUsers className="text-blue-500 text-xs sm:text-sm" />,
      label: 'Happy Customers',
    },
    {
      key: 'fastCarSales',
      target: 95,
      colorClasses: 'from-green-50 to-green-100 text-green-600',
      icon: <MdSpeed className="text-green-500 text-xs sm:text-sm" />,
      label: 'Fast Car Sales',
    },
    {
      key: 'verifiedCars',
      target: 100,
      colorClasses: 'from-purple-50 to-purple-100 text-purple-600',
      icon: <MdVerified className="text-purple-500 text-xs sm:text-sm" />,
      label: 'Verified Cars',
    },
    {
      key: 'trustTransparency',
      target: 99,
      colorClasses: 'from-orange-50 to-orange-100 text-orange-600',
      icon: <FaHandshake className="text-orange-500 text-xs sm:text-sm" />,
      label: 'Trust & Transparency',
    },
  ];

  const availableBrands = useMemo(
    () => [...new Set(searchInventory.map((car) => car.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [searchInventory],
  );

  const availableModels = useMemo(
    () =>
      [...new Set(
        searchInventory
          .filter((car) => !selectedBrand || car.brand === selectedBrand)
          .map((car) => car.model)
          .filter(Boolean),
      )].sort((a, b) => a.localeCompare(b)),
    [searchInventory, selectedBrand],
  );

  const priceRanges = useMemo(() => {
    if (!searchInventory.length) {
      return [{ label: 'Any Price', value: '' }];
    }

    const prices = searchInventory
      .map((car) => Number(car.price || 0))
      .filter((price) => Number.isFinite(price) && price >= 0);

    if (!prices.length) {
      return [{ label: 'Any Price', value: '' }];
    }

    const step = 500000;
    const maxPrice = Math.max(...prices);
    const ranges = [{ label: 'Any Price', value: '' }];

    for (let start = 0; start <= maxPrice; start += step) {
      const end = start + step;
      const hasCarsInRange = prices.some((price) =>
        start === 0 ? price <= end : price > start && price <= end,
      );

      if (!hasCarsInRange) continue;

      if (start === 0) {
        ranges.push({ label: `Under ${formatPrice(end)}`, value: `0-${end}`, min: 0, max: end });
      } else {
        ranges.push({
          label: `${formatPrice(start)} - ${formatPrice(end)}`,
          value: `${start}-${end}`,
          min: start,
          max: end,
        });
      }
    }

    if (maxPrice > step) {
      const lastStart = Math.floor(maxPrice / step) * step;
      ranges.push({
        label: `Above ${formatPrice(lastStart)}`,
        value: `${lastStart}+`,
        min: lastStart,
        max: Infinity,
      });
    }

    return ranges;
  }, [searchInventory]);

  const scrollContainer = (ref, direction, amount) => {
    if (ref.current) {
      ref.current.scrollLeft += direction === 'left' ? -amount : amount;
    }
  };

  const pauseBrandsCarousel = () => setIsBrandsCarouselPaused(true);
  const resumeBrandsCarousel = () => setIsBrandsCarouselPaused(false);
  const replayStatsAnimation = () => {
    if (statsInView) {
      setStatsReplayToken((current) => current + 1);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    try {
      const params = {};
      if (selectedBrand) params.brand = selectedBrand;
      if (selectedModel) params.model = selectedModel;
      if (selectedPriceRange) {
        const selectedRange = priceRanges.find(range => range.value === selectedPriceRange);
        if (selectedRange && selectedRange.value !== '') {
          params.minPrice = selectedRange.min;
          params.maxPrice = selectedRange.max;
        }
      }
      
      const response = await fetchCars({ ...params, limit: 20 });
      const mappedCars = (response.data?.cars || []).map(mapCarFromApi).map((car) => ({
        ...car,
        gearType: car.transmission,
        priceDisplay: formatPrice(car.price),
        image: car.image,
      }));
      
      setSearchResults(mappedCars);
      
      const vehiclesSection = document.getElementById('vehicles-section');
      if (vehiclesSection) {
        vehiclesSection.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    }
  };

  const handleBuyNow = (vehicle) => {
    navigate('/buy', { state: { selectedVehicle: vehicle } });
  };

  const handleBrandClick = (brandName) => {
    navigate('/buy', { state: { filterBrand: brandName } });
  };

  const handleViewAllBrands = () => {
    navigate('/buy');
  };

  // Display vehicles (either search results or live vehicles from API)
  const displayVehicles = searchResults !== null ? searchResults : liveVehicles;

  useEffect(() => {
    const loadHomeData = async () => {
      setLoading(true);
      try {
        const [carsResponse, inventoryResponse, reviewsResponse, brandsResponse] = await Promise.all([
          fetchCars({ limit: 15 }),
          fetchCars({ limit: 200 }),
          fetchApprovedReviews(),
          fetchBrands(),
        ]);

        const mappedCars = (carsResponse.data?.cars || []).map(mapCarFromApi).map((car) => ({
          ...car,
          gearType: car.transmission,
          priceDisplay: formatPrice(car.price),
          image: car.image,
        }));
        const mappedInventory = (inventoryResponse.data?.cars || []).map(mapCarFromApi);
        
        const mappedReviews = (reviewsResponse.data?.testimonials || []).map(mapReviewFromApi).slice(0, 3);
        const mappedBrands = (brandsResponse.data?.brands || []).map((brand) => ({
          id: brand._id,
          name: brand.name,
          logo: getImageUrl(brand.logo),
        }));

        setLiveVehicles(mappedCars);
        setSearchInventory(mappedInventory);
        setPremiumBrands(mappedBrands);
        
        if (mappedReviews.length) setLiveTestimonials(mappedReviews);
      } catch (error) {
        console.error('Failed to load live home data', error);
        setLiveVehicles([]);
        setSearchInventory([]);
        setPremiumBrands([]);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  useEffect(() => {
    if (selectedBrand && !availableBrands.includes(selectedBrand)) {
      setSelectedBrand('');
      setSelectedModel('');
    }
  }, [availableBrands, selectedBrand]);

  useEffect(() => {
    if (selectedModel && !availableModels.includes(selectedModel)) {
      setSelectedModel('');
    }
  }, [availableModels, selectedModel]);

  useEffect(() => {
    if (selectedPriceRange && !priceRanges.some((range) => range.value === selectedPriceRange)) {
      setSelectedPriceRange('');
    }
  }, [priceRanges, selectedPriceRange]);

  useEffect(() => {
    isBrandsCarouselPausedRef.current = isBrandsCarouselPaused;
  }, [isBrandsCarouselPaused]);

  useEffect(() => {
    const section = statsSectionRef.current;
    if (!section) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!statsInView) return undefined;

    const startTime = performance.now();
    const animationDuration = 2400;

    const animateStats = (currentTime) => {
      const progress = Math.min((currentTime - startTime) / animationDuration, 1);

      setAnimatedStats({
        happyCustomers: Math.round(98 * progress),
        fastCarSales: Math.round(95 * progress),
        verifiedCars: Math.round(100 * progress),
        trustTransparency: Math.round(99 * progress),
      });

      if (progress < 1) {
        window.requestAnimationFrame(animateStats);
      }
    };

    const animationFrameId = window.requestAnimationFrame(animateStats);

    return () => window.cancelAnimationFrame(animationFrameId);
  }, [statsInView, statsReplayToken]);

  useEffect(() => {
    const container = brandsContainerRef.current;
    if (!container || !loopingBrandLogos.length) return undefined;

    let animationFrameId;
    let lastFrameTime = 0;
    const pixelsPerSecond = 72;

    const animate = (timestamp) => {
      if (!lastFrameTime) {
        lastFrameTime = timestamp;
      }

      const elapsed = timestamp - lastFrameTime;
      lastFrameTime = timestamp;

      if (!isBrandsCarouselPausedRef.current) {
        container.scrollLeft += (pixelsPerSecond * elapsed) / 1000;

        const maxScrollLeft = container.scrollWidth - container.clientWidth;
        if (container.scrollLeft >= maxScrollLeft) {
          container.scrollLeft = 0;
        }
      }

      animationFrameId = window.requestAnimationFrame(animate);
    };

    animationFrameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [loopingBrandLogos.length]);

  return (
    <div className="bg-gray-50">
      {/* HERO SECTION */}
      <section
        className="relative min-h-screen bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${heroBg})`,
        }}
      >
        <div className="absolute inset-0 bg-black/40"></div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 md:pt-32 text-center">
          <h3 className="text-blue-300 text-base sm:text-lg md:text-xl font-semibold mb-3">
            Buy and Sell Certified Used Cars in Chennai
          </h3>

          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 sm:mb-8">
            Find the Car You Love. <span className='text-blue-200'>Sell the Car You Own.</span>
          </h1>

          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-4 sm:p-6 max-w-6xl mx-auto">
            <form
              onSubmit={handleSearch}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <div className="text-left">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Brand
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => {
                    setSelectedBrand(e.target.value);
                    setSelectedModel('');
                  }}
                  className="w-full px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm sm:text-base"
                >
                  <option value="">All Brands</option>
                  {availableBrands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </div>

              <div className="text-left">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Model
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={!selectedBrand}
                  className="w-full px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  <option value="">All Models</option>
                  {availableModels.map((model) => (
                    <option key={model} value={model}>{model}</option>
                  ))}
                </select>
              </div>

              <div className="text-left">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Range
                </label>
                <select
                  value={selectedPriceRange}
                  onChange={(e) => setSelectedPriceRange(e.target.value)}
                  className="w-full px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm sm:text-base"
                >
                  {priceRanges.map((range) => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 sm:py-3 px-6 rounded-lg transition duration-300 flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <FaSearch className="text-sm sm:text-base" />
                  Search Cars
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* PREMIUM BRANDS */}
      <section className="py-12 sm:py-16 bg-white text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">
            Explore Our Premium Brands
          </h2>
          <p className="text-gray-600 mb-8 sm:mb-10 text-sm sm:text-base">
            Discover the finest automotive brands
          </p>

          <div className="relative max-w-7xl mx-auto">
            <div
              ref={brandsContainerRef}
              className="flex gap-4 sm:gap-6 overflow-x-auto scroll-smooth pb-4 hide-scrollbar px-4"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              onMouseEnter={pauseBrandsCarousel}
              onMouseLeave={resumeBrandsCarousel}
              onTouchStart={pauseBrandsCarousel}
              onFocus={pauseBrandsCarousel}
              onBlur={resumeBrandsCarousel}
            >
              {loopingBrandLogos.map((brand, index) => (
                <div
                  key={`${brand.id}-${index}`}
                  onClick={() => handleBrandClick(brand.name)}
                  className="flex-shrink-0 w-28 sm:w-32 md:w-36 h-24 sm:h-28 bg-gray-100 rounded-lg flex flex-col items-center justify-center shadow-md hover:shadow-lg transition-shadow cursor-pointer p-2"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      handleBrandClick(brand.name);
                    }
                  }}
                >
                  <img 
                    src={brand.logo} 
                    alt={brand.name} 
                    className="max-h-10 sm:max-h-12 w-auto object-contain"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = `https://via.placeholder.com/120x80?text=${brand.name}`;
                    }}
                  />
                  <span className="mt-2 text-xs sm:text-sm font-medium text-gray-700 text-center">{brand.name}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-6">
            <button 
              onClick={handleViewAllBrands}
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              View All Brands →
            </button>
          </div>
        </div>
      </section>

      {/* VEHICLES SECTION */}
      <section id="vehicles-section" className="py-12 sm:py-16 bg-gray-50 text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">Explore Vehicles</h2>
          <p className="text-gray-600 mb-8 sm:mb-10 text-sm sm:text-base">
            {searchResults !== null ? `Found ${displayVehicles.length} cars matching your criteria` : 'Discover our curated selection of premium vehicles'}
          </p>

          {loading && !searchResults && (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          )}

          <div className="relative max-w-7xl mx-auto">
            <button
              onClick={() => scrollContainer(vehiclesContainerRef, 'left', 400)}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 sm:p-3 hover:bg-gray-100 transition-colors hidden sm:block"
            >
              <FaChevronLeft className="text-gray-600 text-sm sm:text-xl" />
            </button>

            <div
              ref={vehiclesContainerRef}
              className="flex gap-4 sm:gap-6 overflow-x-auto scroll-smooth pb-4 hide-scrollbar px-4 sm:px-8"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {displayVehicles.map((vehicle) => (
                <div
                  key={vehicle.id}
                  className="flex-shrink-0 w-72 sm:w-80 bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
                >
                  <div className="relative">
                    <img
                      src={vehicle.image}
                      alt={vehicle.model}
                      className="w-full h-40 sm:h-48 object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://via.placeholder.com/400x250?text=${vehicle.brand}+${vehicle.model}`;
                      }}
                    />
                    <span className="absolute top-2 sm:top-3 right-2 sm:right-3 bg-blue-600 text-white px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-semibold">
                      {vehicle.year}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 text-left">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                      {vehicle.brand} {vehicle.model}
                    </h3>

                    <div className="grid grid-cols-2 gap-2 sm:gap-3 my-3 sm:my-4 text-xs sm:text-sm text-gray-600">
                      <div className="flex items-center gap-1 sm:gap-2">
                        <FaTachometerAlt className="text-blue-500 text-xs sm:text-sm" />
                        <span>{vehicle.mileage}</span>
                      </div>

                      <div className="flex items-center gap-1 sm:gap-2">
                        {vehicle.fuelType === 'Electric' ? (
                          <MdElectricCar className="text-blue-500 text-xs sm:text-sm" />
                        ) : (
                          <FaGasPump className="text-blue-500 text-xs sm:text-sm" />
                        )}
                        <span>{vehicle.fuelType}</span>
                      </div>

                      <div className="flex items-center gap-1 sm:gap-2">
                        <FaCogs className="text-blue-500 text-xs sm:text-sm" />
                        <span>{vehicle.gearType || vehicle.transmission}</span>
                      </div>

                      <div className="flex items-center gap-1 sm:gap-2">
                        <FaCalendarAlt className="text-blue-500 text-xs sm:text-sm" />
                        <span>{vehicle.year}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2 sm:pt-3 border-t border-gray-200">
                      <div>
                        <p className="text-lg sm:text-2xl font-bold text-blue-600">
                          {vehicle.priceDisplay || formatPrice(vehicle.price)}
                        </p>
                      </div>

                      <button 
                        onClick={() => handleBuyNow(vehicle)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg transition duration-300 text-sm sm:text-base"
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => scrollContainer(vehiclesContainerRef, 'right', 400)}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 sm:p-3 hover:bg-gray-100 transition-colors hidden sm:block"
            >
              <FaChevronRight className="text-gray-600 text-sm sm:text-xl" />
            </button>
          </div>
          
          <div className="mt-8">
            <button 
              onClick={() => navigate('/buy')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition duration-300"
            >
              View All Cars →
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4: Trusted Partner & Why Choose Us */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center mb-12 lg:mb-20">
            <div className="order-1">
              <img 
                src={car1}
                alt="Trusted Partner"
                className="rounded-2xl shadow-2xl w-full h-auto object-cover"
              />
            </div>
            <div className="order-2">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 sm:mb-6">
                Your Trusted Partner for Buying and Selling Used Cars in Chennai
              </h2>
              <p className="text-gray-600 text-sm sm:text-base md:text-lg mb-3 sm:mb-4">
                At Trucars, we make your car journey smooth, transparent, and worry-free. Whether you're looking to buy your dream car or sell your current one, we bring you the best deals with complete trust and reliability.
              </p>
              <p className="text-gray-600 text-sm sm:text-base md:text-lg">
                Every car we sell is certified, inspected, and verified for performance and safety, ensuring that you drive home with confidence.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center mb-12 lg:mb-16">
            <div className="order-2 lg:order-1">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 sm:mb-6">
                Why Choose Trucars
              </h2>
              <p className="text-gray-600 text-sm sm:text-base md:text-lg mb-4 sm:mb-6">
                At Trucars, we bring trust and transparency to every deal. From expert inspections to instant payments, we make sure your car buying or selling experience is smooth, secure, and completely stress-free.
              </p>
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <FaCheckCircle className="text-green-500 text-xl sm:text-2xl flex-shrink-0" />
                  <span className="text-gray-700 text-sm sm:text-base md:text-lg">Certified Pre-Owned Cars</span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <FaMoneyBillWave className="text-blue-500 text-xl sm:text-2xl flex-shrink-0" />
                  <span className="text-gray-700 text-sm sm:text-base md:text-lg">Instant Car Valuation</span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <FaFileInvoice className="text-purple-500 text-xl sm:text-2xl flex-shrink-0" />
                  <span className="text-gray-700 text-sm sm:text-base md:text-lg">Hassle-Free Documentation</span>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <img 
                src={car2}
                alt="Why Choose Trucars"
                className="rounded-2xl shadow-2xl w-full h-auto object-cover"
              />
            </div>
          </div>

          <div ref={statsSectionRef} className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mt-8 sm:mt-12">
            {trustStats.map((stat) => (
              <div
                key={stat.key}
                className={`text-center p-3 sm:p-4 md:p-6 bg-gradient-to-br rounded-xl sm:rounded-2xl ${stat.colorClasses.split(' ').slice(0, 2).join(' ')}`}
                onMouseEnter={replayStatsAnimation}
                onFocus={replayStatsAnimation}
              >
                <div className={`text-2xl sm:text-3xl md:text-4xl font-bold mb-1 sm:mb-2 ${stat.colorClasses.split(' ')[2]}`}>
                  {animatedStats[stat.key]}%
                </div>
                <div className="flex items-center justify-center gap-1">
                  {stat.icon}
                  <span className="text-gray-700 text-xs sm:text-sm">{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: How Trucars Works */}
      <section className="py-12 sm:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-3 sm:mb-4">
              How Trucars Works
            </h2>
            <p className="text-gray-600 text-sm sm:text-base md:text-lg max-w-2xl mx-auto px-4">
              Simple, transparent, and hassle-free process to buy or sell your car
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3 sm:mb-4 mx-auto">
                <FaMoneyBillWave className="text-blue-600 text-xl sm:text-2xl" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2 sm:mb-3 text-center">
                Get Instant Valuation
              </h3>
              <p className="text-gray-600 text-xs sm:text-sm text-center">
                Enter your car details online or visit our showroom for a free inspection. Our experts give you a real-time market price with no hidden deductions.
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-full flex items-center justify-center mb-3 sm:mb-4 mx-auto">
                <GiMechanicGarage className="text-green-600 text-xl sm:text-2xl" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2 sm:mb-3 text-center">
                Vehicle Inspection & Verification
              </h3>
              <p className="text-gray-600 text-xs sm:text-sm text-center">
                Each car goes through a comprehensive quality check to ensure performance, condition, and authenticity — giving you complete peace of mind.
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-purple-100 rounded-full flex items-center justify-center mb-3 sm:mb-4 mx-auto">
                <GiReceiveMoney className="text-purple-600 text-xl sm:text-2xl" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2 sm:mb-3 text-center">
                Best Deal & Instant Offer
              </h3>
              <p className="text-gray-600 text-xs sm:text-sm text-center">
                Once the inspection is complete, you'll receive the best possible offer — fair, fast, and based on true market value.
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-orange-100 rounded-full flex items-center justify-center mb-3 sm:mb-4 mx-auto">
                <FaFileInvoice className="text-orange-600 text-xl sm:text-2xl" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2 sm:mb-3 text-center">
                Quick Payment & Easy Paperwork
              </h3>
              <p className="text-gray-600 text-xs sm:text-sm text-center">
                Say goodbye to long waits! Get paid instantly, and let our team handle all the RC transfers and documentation for a seamless experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: What Our Customers Say */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-3 sm:mb-4">
              What Our Customers Say
            </h2>
            <p className="text-gray-600 text-sm sm:text-base md:text-lg max-w-2xl mx-auto px-4">
              Real stories from our happy customers who trusted Trucars
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {(liveTestimonials.length ? liveTestimonials : [
              { id: 1, name: 'Rahul Sharma', rating: 5, text: 'Amazing experience with Trucars! The team was professional and helped me find the perfect car within my budget.', car: 'Toyota Fortuner' },
              { id: 2, name: 'Priya Patel', rating: 5, text: 'Sold my car within 2 days! Got the best price in the market and the documentation was effortless.', car: 'Honda City' },
              { id: 3, name: 'Arun Kumar', rating: 5, text: 'Excellent service! The car was thoroughly inspected and certified. Will definitely recommend Trucars.', car: 'BMW 3 Series' },
            ]).map((testimonial) => (
              <div key={testimonial.id} className="bg-gray-50 rounded-xl p-4 sm:p-6 shadow-md hover:shadow-lg transition-shadow duration-300">
                <FaQuoteLeft className="text-blue-400 text-2xl sm:text-3xl mb-3 sm:mb-4" />
                <p className="text-gray-700 text-sm sm:text-base mb-4 sm:mb-6 leading-relaxed">"{testimonial.text}"</p>
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-base sm:text-lg">
                    {testimonial.name?.[0] || 'T'}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-sm sm:text-base">{testimonial.name}</h4>
                    <div className="flex items-center gap-0.5 sm:gap-1">
                      {Array.from({ length: 5 }, (_, i) => <FaStar key={i} className={i < testimonial.rating ? 'text-yellow-400 text-xs sm:text-sm' : 'text-gray-300 text-xs sm:text-sm'} />)}
                    </div>
                    <p className="text-xs sm:text-sm text-gray-500">{testimonial.car}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default HomePage;

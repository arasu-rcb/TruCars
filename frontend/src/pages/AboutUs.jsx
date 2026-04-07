// pages/AboutUs.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaCheckCircle, 
  FaCar, 
  FaUsers, 
  FaChartLine, 
  FaClock, 
  FaChevronLeft, 
  FaChevronRight,
  FaStar,
  FaQuoteLeft,
  FaHandshake,
  FaShieldAlt,
  FaMoneyBillWave,
  FaRocket
} from 'react-icons/fa';
import { MdVerified, MdSpeed } from 'react-icons/md';

// Import reference images
import ref1 from '../assets/ref/ref-1.jpg';
import ref2 from '../assets/ref/ref-2.jpg';
import ref3 from '../assets/ref/ref-3.jpg';
import ref4 from '../assets/ref/ref-4.jpg';
import ref5 from '../assets/ref/ref-5.jpg';
import { fetchApprovedReviews, fetchBrands } from '../api/platformApi';
import { mapReviewFromApi } from '../utils/dataMappers';
import { getImageUrl } from '../utils/imageHelper';

const AboutUs = () => {
  const navigate = useNavigate();
  const brandsContainerRef = useRef(null);
  const testimonialsContainerRef = useRef(null);
  const statsSectionRef = useRef(null);
  const [liveTestimonials, setLiveTestimonials] = useState([]);
  const [premiumBrands, setPremiumBrands] = useState([]);
  const [statsInView, setStatsInView] = useState(false);
  const [statsReplayToken, setStatsReplayToken] = useState(0);
  const [animatedStats, setAnimatedStats] = useState({
    carsSold: 0,
    happyCustomers: 0,
    verifiedListings: 0,
    yearsExperience: 0,
  });

  // Reference images array for 8 Years in Business section - Masonry/Grid pattern
  const referenceImages = [
    {
      id: 1,
      src: ref1,
      alt: 'Trucars Showroom - Car Display',
      className: 'md:row-span-2 md:col-span-2',
    },
    {
      id: 2,
      src: ref2,
      alt: 'Trucars Showroom - Customer Service',
      className: 'md:row-span-1 md:col-span-1',
    },
    {
      id: 3,
      src: ref3,
      alt: 'Trucars Showroom - Car Collection',
      className: 'md:row-span-1 md:col-span-1',
    },
    {
      id: 4,
      src: ref4,
      alt: 'Trucars Showroom - Team',
      className: 'md:row-span-1 md:col-span-1',
    },
    {
      id: 5,
      src: ref5,
      alt: 'Trucars Showroom - Showroom View',
      className: 'md:row-span-1 md:col-span-1',
    },
  ];

  // Fallback testimonials
  const fallbackTestimonials = [
    {
      id: 1,
      name: 'Rahul Sharma',
      location: 'Pallavaram, Chennai',
      rating: 5,
      text: 'Great experience buying my first car from Trucars. The team was very helpful and the process was smooth. Highly recommended!',
      car: 'Toyota Fortuner'
    },
    {
      id: 2,
      name: 'Priya Patel',
      location: 'Tambaram, Chennai',
      rating: 5,
      text: 'Excellent service! Got a great deal on my Honda City. The staff was professional and transparent throughout.',
      car: 'Honda City'
    },
    {
      id: 3,
      name: 'Arun Kumar',
      location: 'Chromepet, Chennai',
      rating: 5,
      text: 'Trustworthy dealership. The car quality exceeded my expectations. Will definitely recommend Trucars to friends.',
      car: 'Hyundai Creta'
    },
    {
      id: 4,
      name: 'Sneha Reddy',
      location: 'Pallavaram, Chennai',
      rating: 5,
      text: 'Sold my car quickly and got the best price. Hassle-free documentation and instant payment. Thank you Trucars!',
      car: 'Maruti Suzuki Swift'
    },
    {
      id: 5,
      name: 'Vikram Singh',
      location: 'Chennai',
      rating: 5,
      text: 'The best used car dealer in Pallavaram! Professional team, quality cars, and honest pricing. 5 stars!',
      car: 'Mahindra Thar'
    },
    {
      id: 6,
      name: 'Meera Nair',
      location: 'Adyar, Chennai',
      rating: 5,
      text: 'Amazing experience! Found the perfect SUV within my budget. The team guided me through every step.',
      car: 'Kia Seltos'
    }
  ];

  const scrollContainer = (ref, direction, amount) => {
    if (ref.current) {
      ref.current.scrollLeft += direction === 'left' ? -amount : amount;
    }
  };
  const replayStatsAnimation = () => {
    if (statsInView) {
      setStatsReplayToken((current) => current + 1);
    }
  };

  const aboutStats = [
    { key: 'carsSold', label: 'Cars Sold', target: 250, icon: <FaCar className="text-blue-600 text-3xl sm:text-4xl mx-auto mb-2 sm:mb-3" /> },
    { key: 'happyCustomers', label: 'Happy Customers', target: 400, icon: <FaUsers className="text-blue-600 text-3xl sm:text-4xl mx-auto mb-2 sm:mb-3" /> },
    { key: 'verifiedListings', label: 'Verified Listings', target: 120, icon: <MdVerified className="text-blue-600 text-3xl sm:text-4xl mx-auto mb-2 sm:mb-3" /> },
    { key: 'yearsExperience', label: 'Years of Experience', target: 8, icon: <FaClock className="text-blue-600 text-3xl sm:text-4xl mx-auto mb-2 sm:mb-3" /> },
  ];

  useEffect(() => {
    const loadTestimonials = async () => {
      try {
        const [reviewsResponse, brandsResponse] = await Promise.all([
          fetchApprovedReviews(),
          fetchBrands(),
        ]);
        const mapped = (reviewsResponse.data?.testimonials || []).map(mapReviewFromApi).slice(0, 6);
        const mappedBrands = (brandsResponse.data?.brands || []).map((brand) => ({
          id: brand._id,
          name: brand.name,
          logo: getImageUrl(brand.logo),
        }));
        if (mapped.length) setLiveTestimonials(mapped);
        setPremiumBrands(mappedBrands);
      } catch (error) {
        console.error('Failed to load about page testimonials', error);
        setPremiumBrands([]);
      }
    };

    loadTestimonials();
  }, []);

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
        carsSold: Math.round(250 * progress),
        happyCustomers: Math.round(400 * progress),
        verifiedListings: Math.round(120 * progress),
        yearsExperience: Math.round(8 * progress),
      });

      if (progress < 1) {
        window.requestAnimationFrame(animateStats);
      }
    };

    const animationFrameId = window.requestAnimationFrame(animateStats);

    return () => window.cancelAnimationFrame(animationFrameId);
  }, [statsInView, statsReplayToken]);

  const displayTestimonials = liveTestimonials.length ? liveTestimonials : fallbackTestimonials;

  return (
    <div className="bg-gray-50">
      {/* Section 1: Hero / Introduction */}
      <section className="py-12 sm:py-16 md:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6 text-gray-800">
              Your Trusted Used Car Dealer in Pallavaram, Chennai
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 leading-relaxed">
              At Trucars Pallavaram, Chennai, we're more than just a used car dealer — we're your trusted partner in finding the perfect vehicle for your needs. Our mission is simple: to deliver quality cars at honest prices while making your car-buying journey smooth and enjoyable.
            </p>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 leading-relaxed mt-4">
              Whether you're searching for a budget-friendly hatchback or a premium sedan or SUV, our curated collection ensures there's something for every driver. Each vehicle undergoes a rigorous quality check so you can drive away with total confidence.
            </p>
            <p className="text-base sm:text-lg md:text-xl text-blue-600 leading-relaxed mt-4 font-semibold">
              At Trucars, customer satisfaction is at the heart of everything we do — because your peace of mind drives us forward.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: 8 Years in Business with Masonry Grid Images */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-3 sm:mb-4">
              8 Years in Business
            </h2>
            <p className="text-gray-600 text-base sm:text-lg">
              Trusted by thousands of customers across Chennai
            </p>
          </div>

          {/* Masonry Grid Layout - Full height and width images */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[200px] md:auto-rows-[220px]">
            {referenceImages.map((image) => (
              <div
                key={image.id}
                className={`relative overflow-hidden rounded-2xl shadow-lg group ${image.className}`}
                style={{ minHeight: '100%' }}
              >
                <img 
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/400x400?text=Image+Not+Found';
                  }}
                />
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 right-0 p-3 text-white text-xs font-medium bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {image.alt}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Stats */}
      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div ref={statsSectionRef} className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            {aboutStats.map((stat) => (
              <div
                key={stat.key}
                className="text-center p-4 sm:p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow"
                onMouseEnter={replayStatsAnimation}
                onFocus={replayStatsAnimation}
              >
                {stat.icon}
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800">{animatedStats[stat.key]}+</div>
                <div className="text-sm sm:text-base text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Why Choose Trucars (Image Left, Content Right) */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="rounded-2xl shadow-2xl overflow-hidden">
                <img 
                  src={ref1}
                  alt="Why Choose Trucars"
                  className="w-full h-auto object-cover hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?ixlib=rb-4.0.3';
                  }}
                />
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-3 sm:mb-4">
                Why Choose Trucars
              </h2>
              <p className="text-xl sm:text-2xl text-blue-600 font-semibold mb-4 sm:mb-6">
                Great Cars. Great Deals. Great Experience.
              </p>
              <p className="text-gray-600 text-base sm:text-lg mb-6 sm:mb-8">
                We're more than just a dealership — we're your car partner for life. From our wide selection to our customer-first service, Trucars delivers unbeatable value and peace of mind.
              </p>
              <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
                <div className="flex items-center gap-2 sm:gap-3">
                  <FaCheckCircle className="text-green-500 text-xl sm:text-2xl flex-shrink-0" />
                  <span className="text-gray-700 text-sm sm:text-base md:text-lg">Wide range of vehicles for every budget and lifestyle</span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <FaMoneyBillWave className="text-blue-500 text-xl sm:text-2xl flex-shrink-0" />
                  <span className="text-gray-700 text-sm sm:text-base md:text-lg">Best price guarantee with full transparency</span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <FaUsers className="text-purple-500 text-xl sm:text-2xl flex-shrink-0" />
                  <span className="text-gray-700 text-sm sm:text-base md:text-lg">Trusted by customers across Pallavaram, Chennai</span>
                </div>
              </div>
              <button 
                onClick={() => navigate('/')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg transition duration-300 text-sm sm:text-base"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Our Vision & Mission */}
      <section className="py-12 sm:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
            {/* Vision */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-xl transition-shadow group">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4 sm:mb-6 group-hover:bg-blue-200 transition-colors">
                <FaRocket className="text-blue-600 text-2xl sm:text-3xl" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3 sm:mb-4">Our Vision</h3>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                To revolutionize the car buying and selling experience by building a transparent, trusted, and technology-driven marketplace where every customer finds real value and peace of mind.
              </p>
            </div>

            {/* Mission */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-xl transition-shadow group">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 sm:mb-6 group-hover:bg-green-200 transition-colors">
                <FaHandshake className="text-green-600 text-2xl sm:text-3xl" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3 sm:mb-4">Our Mission</h3>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                To simplify the way people buy and sell cars by offering accurate pricing, expert guidance, and seamless service ensuring every customer enjoys a quick and fair experience with TruCars.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Explore Our Premium Brands */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Explore Our Premium Brands
            </h2>
            <button 
              onClick={() => navigate('/buy')}
              className="text-blue-600 hover:text-blue-700 font-semibold text-sm sm:text-base"
            >
              Show All
            </button>
          </div>

          <div className="relative">
            <button
              onClick={() => scrollContainer(brandsContainerRef, 'left', 300)}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 sm:p-3 hover:bg-gray-100 transition-colors hidden sm:block"
            >
              <FaChevronLeft className="text-gray-600 text-sm sm:text-xl" />
            </button>

            <div
              ref={brandsContainerRef}
              className="flex gap-4 sm:gap-6 overflow-x-auto scroll-smooth pb-4 hide-scrollbar px-4 sm:px-8"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {premiumBrands.map((brand) => (
                <div
                  key={brand.id}
                  onClick={() => navigate('/buy', { state: { filterBrand: brand.name } })}
                  className="flex-shrink-0 w-28 sm:w-32 md:w-36 h-24 sm:h-28 bg-gray-100 rounded-lg flex flex-col items-center justify-center shadow-md hover:shadow-lg transition-shadow cursor-pointer hover:scale-105 transform duration-300 p-2"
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

            <button
              onClick={() => scrollContainer(brandsContainerRef, 'right', 300)}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 sm:p-3 hover:bg-gray-100 transition-colors hidden sm:block"
            >
              <FaChevronRight className="text-gray-600 text-sm sm:text-xl" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 7: What Our Customers Say */}
      <section className="py-12 sm:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-3 sm:mb-4">
              What Our Customers Say
            </h2>
            <p className="text-gray-600 text-sm sm:text-base md:text-lg">
              Real stories from our happy customers who trusted Trucars
            </p>
          </div>

          <div className="relative">
            <button
              onClick={() => scrollContainer(testimonialsContainerRef, 'left', 400)}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 sm:p-3 hover:bg-gray-100 transition-colors hidden sm:block"
            >
              <FaChevronLeft className="text-gray-600 text-sm sm:text-xl" />
            </button>

            <div
              ref={testimonialsContainerRef}
              className="flex gap-4 sm:gap-6 overflow-x-auto scroll-smooth pb-4 hide-scrollbar px-4 sm:px-8"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {displayTestimonials.map((testimonial) => (
                <div
                  key={testimonial.id}
                  className="flex-shrink-0 w-72 sm:w-80 bg-white rounded-xl p-4 sm:p-6 shadow-md hover:shadow-lg transition-shadow"
                >
                  <FaQuoteLeft className="text-blue-400 text-2xl sm:text-3xl mb-3 sm:mb-4" />
                  <p className="text-gray-700 text-sm sm:text-base mb-4 leading-relaxed">
                    "{testimonial.text}"
                  </p>
                  <div className="flex items-center gap-2 mb-2">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <FaStar key={i} className="text-yellow-400 text-xs sm:text-sm" />
                    ))}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-sm sm:text-base">{testimonial.name}</h4>
                    <p className="text-xs sm:text-sm text-gray-500">{testimonial.location}</p>
                    <p className="text-xs text-blue-600 mt-1">Bought: {testimonial.car}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => scrollContainer(testimonialsContainerRef, 'right', 400)}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 sm:p-3 hover:bg-gray-100 transition-colors hidden sm:block"
            >
              <FaChevronRight className="text-gray-600 text-sm sm:text-xl" />
            </button>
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

export default AboutUs;

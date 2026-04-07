// pages/SellCar.jsx
import React, { useMemo, useState, useEffect } from 'react';
import { 
  FaCar, 
  FaCalendarAlt, 
  FaTachometerAlt, 
  FaUser, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaEnvelope,
  FaUpload,
  FaTimes,
  FaPlus,
  FaCheckCircle,
  FaArrowRight,
  FaArrowLeft,
  FaIdCard,
  FaFileAlt,
  FaRupeeSign,
  FaImage,
  FaVideo,
  FaTrash,
  FaInfoCircle
} from 'react-icons/fa';
import { MdLocationOn, MdVerified } from 'react-icons/md';
import { getImageUrl } from '../utils/imageHelper';
import { fetchDistricts, fetchModels, fetchRTO, fetchStates, fetchVariants, fetchYears } from '../../api/carsApi';
import { fetchBrands as fetchManagedBrands, submitSellRequest } from '../api/platformApi';

const SellCar = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [formData, setFormData] = useState({
    // Step 1: Brand
    brand: '',
    
    // Step 2: Year & Model
    year: '',
    model: '',
    variant: '',
    month: '',
    
    // Step 3: Registration Details
    registrationState: '',
    registrationDistrict: '',
    rtoCode: '',
    vehicleNumber: '',
    
    // Step 4: Car Condition
    kilometers: '',
    ownership: '',
    fuelType: '',
    transmission: '',
    carCondition: 'good',
    askingPrice: '',
    secondOwnerName: '',
    secondOwnerPhone: '',
    
    // Step 5: Location & Selling Date
    location: '',
    sellDate: '',
    sellMonth: '',
    sellYear: '',
    
    // Step 6: Contact Details
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    ownerAddress: '',
    ownerCity: '',
    ownerPincode: '',
    description: '',
    insuranceDetails: '',
    
    // Images & Videos
    images: {
      front: null,
      back: null,
      left: null,
      right: null,
      interior: null,
      engine: null
    },
    video: null
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [imagePreviews, setImagePreviews] = useState({});
  const [loginNotice, setLoginNotice] = useState('');
  const [brands, setBrands] = useState([]);

  // Dynamic data states
  const [years, setYears] = useState([]);
  const [models, setModels] = useState([]);
  const [variants, setVariants] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);

  // RTO Database mapping
  const rtoData = {
    'Tamil Nadu': {
      'Chennai': { code: 'TN-01', office: 'Chennai North' },
      'Chennai South': { code: 'TN-02', office: 'Chennai South' },
      'Chennai Central': { code: 'TN-03', office: 'Chennai Central' },
      'Tambaram': { code: 'TN-09', office: 'Tambaram' },
      'Chengalpattu': { code: 'TN-10', office: 'Chengalpattu' },
      'Tiruvallur': { code: 'TN-11', office: 'Tiruvallur' },
      'Kanchipuram': { code: 'TN-12', office: 'Kanchipuram' },
      'Pallavaram': { code: 'TN-18', office: 'Pallavaram' },
      'Coimbatore': { code: 'TN-37', office: 'Coimbatore North' },
      'Coimbatore South': { code: 'TN-38', office: 'Coimbatore South' },
      'Madurai': { code: 'TN-58', office: 'Madurai' },
      'Tiruchirappalli': { code: 'TN-45', office: 'Tiruchirappalli' }
    },
    'Maharashtra': {
      'Mumbai Central': { code: 'MH-01', office: 'Mumbai Central' },
      'Mumbai West': { code: 'MH-02', office: 'Mumbai West' },
      'Mumbai East': { code: 'MH-03', office: 'Mumbai East' },
      'Pune': { code: 'MH-12', office: 'Pune' },
      'Nagpur': { code: 'MH-31', office: 'Nagpur' }
    },
    'Delhi': {
      'Central Delhi': { code: 'DL-1', office: 'Central Delhi' },
      'East Delhi': { code: 'DL-2', office: 'East Delhi' },
      'New Delhi': { code: 'DL-3', office: 'New Delhi' },
      'North Delhi': { code: 'DL-4', office: 'North Delhi' },
      'South Delhi': { code: 'DL-5', office: 'South Delhi' }
    },
    'Karnataka': {
      'Bangalore Central': { code: 'KA-01', office: 'Bangalore Central' },
      'Bangalore East': { code: 'KA-02', office: 'Bangalore East' },
      'Bangalore West': { code: 'KA-03', office: 'Bangalore West' },
      'Mysore': { code: 'KA-09', office: 'Mysore' }
    },
    'Telangana': {
      'Hyderabad Central': { code: 'TS-01', office: 'Hyderabad Central' },
      'Hyderabad East': { code: 'TS-02', office: 'Hyderabad East' },
      'Hyderabad West': { code: 'TS-03', office: 'Hyderabad West' },
      'Warangal': { code: 'TS-03', office: 'Warangal' }
    }
  };

  // Car Models Database by Brand and Year
  const carModelsDatabase = {
    'Audi': {
      '2024': ['A4', 'A6', 'Q3', 'Q5', 'Q7', 'e-tron', 'Q8'],
      '2023': ['A4', 'A6', 'Q3', 'Q5', 'Q7', 'e-tron'],
      '2022': ['A4', 'A6', 'Q3', 'Q5', 'Q7'],
      '2021': ['A4', 'A6', 'Q3', 'Q5'],
      '2020': ['A4', 'A6', 'Q3', 'Q5']
    },
    'BMW': {
      '2024': ['3 Series', '5 Series', 'X3', 'X5', 'X7', 'i4', 'i7', 'M4'],
      '2023': ['3 Series', '5 Series', 'X1', 'X3', 'X5', 'i4', 'i7'],
      '2022': ['3 Series', '5 Series', 'X1', 'X3', 'X5', '7 Series'],
      '2021': ['3 Series', '5 Series', 'X1', 'X3', 'X5'],
      '2020': ['3 Series', '5 Series', 'X1', 'X3']
    },
    'Mercedes': {
      '2024': ['C-Class', 'E-Class', 'GLC', 'GLE', 'S-Class', 'GLA', 'GLB'],
      '2023': ['C-Class', 'E-Class', 'GLC', 'GLE', 'S-Class', 'GLA'],
      '2022': ['C-Class', 'E-Class', 'GLC', 'GLE', 'S-Class'],
      '2021': ['C-Class', 'E-Class', 'GLC', 'GLE'],
      '2020': ['C-Class', 'E-Class', 'GLC']
    },
    'Toyota': {
      '2024': ['Camry', 'Corolla', 'Fortuner', 'Innova Crysta', 'Land Cruiser', 'Hyryder'],
      '2023': ['Camry', 'Corolla', 'Fortuner', 'Innova Crysta', 'Land Cruiser'],
      '2022': ['Camry', 'Corolla', 'Fortuner', 'Innova Crysta'],
      '2021': ['Camry', 'Corolla', 'Fortuner', 'Innova Crysta'],
      '2020': ['Camry', 'Corolla', 'Fortuner']
    },
    'Honda': {
      '2024': ['City', 'Amaze', 'Civic', 'CR-V', 'Elevate'],
      '2023': ['City', 'Amaze', 'Civic', 'CR-V', 'Elevate'],
      '2022': ['City', 'Amaze', 'Civic', 'CR-V'],
      '2021': ['City', 'Amaze', 'Civic'],
      '2020': ['City', 'Amaze', 'Civic']
    },
    'Hyundai': {
      '2024': ['Creta', 'i20', 'Verna', 'Tucson', 'Alcazar', 'Exter', 'IONIQ 5'],
      '2023': ['Creta', 'i20', 'Verna', 'Tucson', 'Alcazar', 'IONIQ 5'],
      '2022': ['Creta', 'i20', 'Verna', 'Tucson', 'Alcazar'],
      '2021': ['Creta', 'i20', 'Verna', 'Tucson'],
      '2020': ['Creta', 'i20', 'Verna']
    },
    'Mahindra': {
      '2024': ['Thar', 'XUV700', 'Scorpio N', 'XUV400', 'Bolero', 'Scorpio Classic'],
      '2023': ['Thar', 'XUV700', 'Scorpio N', 'XUV400', 'Bolero'],
      '2022': ['Thar', 'XUV700', 'Scorpio', 'Bolero'],
      '2021': ['Thar', 'XUV700', 'Scorpio'],
      '2020': ['Thar', 'XUV700']
    },
    'Tata': {
      '2024': ['Nexon', 'Harrier', 'Safari', 'Punch', 'Altroz', 'Tiago', 'Tigor'],
      '2023': ['Nexon', 'Harrier', 'Safari', 'Punch', 'Altroz', 'Tiago'],
      '2022': ['Nexon', 'Harrier', 'Safari', 'Punch', 'Altroz'],
      '2021': ['Nexon', 'Harrier', 'Safari', 'Punch'],
      '2020': ['Nexon', 'Harrier', 'Safari']
    },
    'Kia': {
      '2024': ['Seltos', 'Sonet', 'Carens', 'EV6', 'Carnival'],
      '2023': ['Seltos', 'Sonet', 'Carens', 'EV6'],
      '2022': ['Seltos', 'Sonet', 'Carens'],
      '2021': ['Seltos', 'Sonet', 'Carens'],
      '2020': ['Seltos', 'Sonet']
    },
    'Volkswagen': {
      '2024': ['Virtus', 'Taigun', 'Polo', 'Tiguan', 'ID.4'],
      '2023': ['Virtus', 'Taigun', 'Polo', 'Tiguan'],
      '2022': ['Virtus', 'Taigun', 'Polo'],
      '2021': ['Virtus', 'Taigun', 'Polo'],
      '2020': ['Virtus', 'Taigun']
    },
    'Ford': {
      '2024': ['Endeavour', 'EcoSport', 'Figo', 'Aspire', 'Mustang'],
      '2023': ['Endeavour', 'EcoSport', 'Figo', 'Aspire'],
      '2022': ['Endeavour', 'EcoSport', 'Figo', 'Aspire'],
      '2021': ['Endeavour', 'EcoSport', 'Figo'],
      '2020': ['Endeavour', 'EcoSport', 'Figo']
    },
    'MG': {
      '2024': ['Hector', 'Astor', 'ZS EV', 'Gloster', 'Comet EV'],
      '2023': ['Hector', 'Astor', 'ZS EV', 'Gloster'],
      '2022': ['Hector', 'Astor', 'ZS EV', 'Gloster'],
      '2021': ['Hector', 'Astor', 'ZS EV'],
      '2020': ['Hector', 'ZS EV']
    },
    'Nissan': {
      '2024': ['Magnite', 'Kicks', 'GT-R', 'Sunny'],
      '2023': ['Magnite', 'Kicks', 'GT-R', 'Sunny'],
      '2022': ['Magnite', 'Kicks', 'GT-R'],
      '2021': ['Magnite', 'Kicks', 'GT-R'],
      '2020': ['Magnite', 'Kicks']
    },
    'Renault': {
      '2024': ['Kiger', 'Kwid', 'Triber', 'Duster'],
      '2023': ['Kiger', 'Kwid', 'Triber', 'Duster'],
      '2022': ['Kiger', 'Kwid', 'Triber'],
      '2021': ['Kiger', 'Kwid', 'Triber'],
      '2020': ['Kwid', 'Triber']
    },
    'Skoda': {
      '2024': ['Slavia', 'Kushaq', 'Octavia', 'Superb', 'Kodiaq'],
      '2023': ['Slavia', 'Kushaq', 'Octavia', 'Superb'],
      '2022': ['Slavia', 'Kushaq', 'Octavia'],
      '2021': ['Slavia', 'Kushaq', 'Octavia'],
      '2020': ['Octavia', 'Superb']
    }
  };

  // Variants Database
  const variantsDatabase = {
    'Creta': ['E', 'EX', 'S', 'SX', 'SX(O)', 'SX+'],
    'i20': ['Era', 'Magna', 'Sportz', 'Asta', 'Asta(O)'],
    'City': ['V', 'VX', 'ZX', 'SV'],
    'Fortuner': ['2WD', '4WD', 'Legender'],
    'Thar': ['AX', 'LX', 'AX Opt', 'LX Opt'],
    'Nexon': ['XE', 'XM', 'XZ', 'XZ+', 'XZA+'],
    'Seltos': ['HTE', 'HTK', 'HTK+', 'HTX', 'GTX', 'GTX+'],
    'XUV700': ['MX', 'AX3', 'AX5', 'AX7', 'AX7 L'],
    'Scorpio': ['S3', 'S5', 'S7', 'S9', 'S11'],
    'Hector': ['Style', 'Super', 'Smart', 'Sharp'],
    '3 Series': ['320d', '330i', 'M340i'],
    'A4': ['35 TFSI', '40 TDI', '45 TFSI'],
    'Virtus': ['Comfortline', 'Highline', 'GT Line', 'GT Plus'],
    'Taigun': ['Comfortline', 'Highline', 'GT Line', 'GT Plus']
  };

  const imageCategories = [
    { key: 'front', label: 'Front View', icon: <FaCar /> },
    { key: 'back', label: 'Back View', icon: <FaCar /> },
    { key: 'left', label: 'Left Side', icon: <FaCar /> },
    { key: 'right', label: 'Right Side', icon: <FaCar /> },
    { key: 'interior', label: 'Interior', icon: <FaCar /> },
    { key: 'engine', label: 'Engine', icon: <FaCar /> }
  ];

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const ownershipTypes = ['First Owner', 'Second Owner', 'Third Owner', 'Fourth Owner+'];
  const defaultYears = Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i);
  const fuelTypeOptions = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'];
  const transmissionOptions = ['Manual', 'Automatic', 'CVT', 'AMT'];
  const carConditionOptions = [
    { value: 'excellent', label: 'Excellent' },
    { value: 'good', label: 'Good' },
    { value: 'fair', label: 'Fair' },
    { value: 'needs_work', label: 'Needs Work' },
  ];

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      setYears(defaultYears);

      try {
        const statesResponse = await fetchStates();

        setStates(statesResponse.data?.states || Object.keys(rtoData));
      } catch (error) {
        setStates(Object.keys(rtoData));
      }
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('userToken');
    const userData = localStorage.getItem('userData');

    if (!token) {
      setLoginNotice('Please log in first. Sell request submission is linked to your user account.');
      return;
    }

    setLoginNotice('');

    if (!userData) {
      return;
    }

    try {
      const user = JSON.parse(userData);
      setFormData((prev) => ({
        ...prev,
        ownerName: prev.ownerName || user.name || user.fullName || '',
        ownerEmail: prev.ownerEmail || user.email || '',
        ownerPhone: prev.ownerPhone || user.phone || '',
        ownerAddress: prev.ownerAddress || user.address || '',
      }));
    } catch (error) {
      console.error('Failed to parse stored user data', error);
    }
  }, []);

  useEffect(() => {
    const loadBrands = async () => {
      try {
        const response = await fetchManagedBrands();
        const nextBrands = (response.data?.brands || []).map((brand) => ({
          name: brand.name,
          logo: getImageUrl(brand.logo),
        }));
        setBrands(nextBrands);
      } catch (error) {
        setBrands([]);
      }
    };

    loadBrands();
  }, []);

  // Load models when year changes (after brand is selected)
  useEffect(() => {
    const loadModels = async () => {
      if (!formData.brand) {
        setModels([]);
        return;
      }

      try {
        const yearsResponse = await fetchYears(formData.brand);
        const nextYears = yearsResponse.data?.years || [];
        if (nextYears.length) {
          setYears(nextYears);
        } else {
          setYears(defaultYears);
        }

        if (formData.year) {
          const modelsResponse = await fetchModels(formData.brand, formData.year);
          const nextModels = modelsResponse.data?.models || [];
          setModels(nextModels.length ? nextModels : (carModelsDatabase[formData.brand]?.[formData.year] || []));
        }
      } catch (error) {
        setYears(defaultYears);
        if (formData.brand && formData.year) {
          setModels(carModelsDatabase[formData.brand]?.[formData.year] || []);
        }
      }
    };

    loadModels();
  }, [formData.brand, formData.year]);

  // Load variants when model changes
  useEffect(() => {
    const loadVariants = async () => {
      if (!formData.brand || !formData.year || !formData.model) {
        setVariants([]);
        return;
      }

      try {
        const variantsResponse = await fetchVariants(formData.brand, formData.year, formData.model);
        const nextVariants = variantsResponse.data?.variants || [];
        setVariants(nextVariants.length ? nextVariants : (variantsDatabase[formData.model] || []));
      } catch (error) {
        setVariants(variantsDatabase[formData.model] || []);
      }
    };

    loadVariants();
  }, [formData.model]);

  // Load districts when state changes
  useEffect(() => {
    const loadDistricts = async () => {
      if (!formData.registrationState) {
        setDistricts([]);
        return;
      }

      try {
        const districtsResponse = await fetchDistricts(formData.registrationState);
        setDistricts(districtsResponse.data?.districts || []);
      } catch (error) {
        setDistricts(Object.keys(rtoData[formData.registrationState] || {}));
      }
    };

    loadDistricts();
  }, [formData.registrationState]);

  // Auto-fill RTO code when district changes
  useEffect(() => {
    const loadRto = async () => {
      if (!formData.registrationDistrict) return;
      try {
        const rtoResponse = await fetchRTO(formData.registrationDistrict);
        const code = rtoResponse.data?.rto?.rtoCode;
        if (code) {
          setFormData((prev) => ({ ...prev, rtoCode: code }));
        }
      } catch (error) {
        const rtoInfo = rtoData[formData.registrationState]?.[formData.registrationDistrict];
        if (rtoInfo) {
          setFormData((prev) => ({ ...prev, rtoCode: rtoInfo.code }));
        }
      }
    };

    loadRto();
  }, [formData.registrationState, formData.registrationDistrict]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageUpload = (category, file) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => ({ ...prev, [category]: reader.result }));
        setFormData(prev => ({
          ...prev,
          images: { ...prev.images, [category]: file }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, video: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (category) => {
    setImagePreviews((prev) => ({ ...prev, [category]: null }));
    setFormData(prev => ({
      ...prev,
      images: { ...prev.images, [category]: null }
    }));
  };

  const removeVideo = () => {
    setFormData(prev => ({ ...prev, video: null }));
  };

  const validateStep = () => {
    const newErrors = {};
    
    switch(currentStep) {
      case 1:
        if (!formData.brand) newErrors.brand = 'Please select a brand';
        break;
      case 2:
        if (!formData.year) newErrors.year = 'Please select manufacturing year';
        if (!formData.model) newErrors.model = 'Please select a model';
        break;
      case 3:
        if (!formData.registrationState) newErrors.registrationState = 'Registration state is required';
        if (!formData.registrationDistrict) newErrors.registrationDistrict = 'Registration district is required';
        if (!formData.rtoCode) newErrors.rtoCode = 'RTO code is required';
        if (!formData.vehicleNumber) newErrors.vehicleNumber = 'Vehicle number is required';
        break;
      case 4:
        if (!formData.kilometers) newErrors.kilometers = 'Kilometers run is required';
        if (!formData.ownership) newErrors.ownership = 'Ownership type is required';
        if (!formData.fuelType) newErrors.fuelType = 'Fuel type is required';
        if (!formData.transmission) newErrors.transmission = 'Transmission is required';
        if (!formData.askingPrice) newErrors.askingPrice = 'Expected price is required';
        if (formData.ownership === 'Second Owner' && !formData.secondOwnerName) newErrors.secondOwnerName = 'Previous owner name is required';
        if (formData.ownership === 'Second Owner' && !formData.secondOwnerPhone) newErrors.secondOwnerPhone = 'Previous owner phone is required';
        break;
      case 5:
        if (!formData.location) newErrors.location = 'Location is required';
        break;
      case 6:
        if (!formData.ownerName) newErrors.ownerName = 'Owner name is required';
        if (!formData.ownerPhone) newErrors.ownerPhone = 'Phone number is required';
        if (!formData.ownerEmail) newErrors.ownerEmail = 'Email is required';
        if (!formData.ownerAddress) newErrors.ownerAddress = 'Address is required';
        if (!formData.ownerCity) newErrors.ownerCity = 'City is required';
        if (!formData.ownerPincode) newErrors.ownerPincode = 'Pincode is required';
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReviewAndSubmit = () => {
    if (validateStep()) {
      setSubmitError('');
      setShowReviewModal(true);
    }
  };

  const handleSubmit = async () => {
    const token = localStorage.getItem('userToken');
    if (!token) {
      setSubmitError('Please log in before submitting your car for sale.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const imageFiles = Object.values(formData.images).filter((value) => value instanceof File);
      const formattedAddress = [formData.ownerAddress, formData.ownerCity, formData.ownerPincode]
        .filter(Boolean)
        .join(', ');
      const rcParts = [
        formData.registrationState,
        formData.registrationDistrict,
        formData.rtoCode,
        formData.vehicleNumber,
      ].filter(Boolean);
      const previousOwnerNote =
        formData.ownership === 'Second Owner' && (formData.secondOwnerName || formData.secondOwnerPhone)
          ? ` Previous owner: ${formData.secondOwnerName || 'N/A'} (${formData.secondOwnerPhone || 'N/A'}).`
          : '';

      await submitSellRequest({
        brand: formData.brand,
        year: Number(formData.year),
        model: formData.model,
        variant: formData.variant,
        location: formData.location.trim(),
        sellerName: formData.ownerName,
        sellerPhone: formData.ownerPhone,
        sellerEmail: formData.ownerEmail,
        sellerAddress: formattedAddress,
        fuelType: formData.fuelType,
        transmission: formData.transmission,
        kilometersDriven: Number(formData.kilometers),
        rcDetails: rcParts.join(' / '),
        insuranceDetails: formData.insuranceDetails || `Ownership: ${formData.ownership}`,
        description:
          formData.description ||
          `Variant: ${formData.variant || 'N/A'}, RTO: ${formData.rtoCode || 'N/A'}, Sell date: ${formData.sellDate || 'ASAP'}.${previousOwnerNote}`,
        carCondition: formData.carCondition,
        price: Number(formData.askingPrice),
      }, imageFiles);

      setIsSubmitting(false);
      setShowReviewModal(false);
      setSubmitSuccess(true);
      setTimeout(() => {
        setSubmitSuccess(false);
        setCurrentStep(1);
        setFormData({
          brand: '', year: '', month: '', model: '', variant: '',
          registrationState: '', registrationDistrict: '', rtoCode: '', vehicleNumber: '',
          kilometers: '', ownership: '', fuelType: '', transmission: '', carCondition: 'good', askingPrice: '', secondOwnerName: '', secondOwnerPhone: '',
          location: '', sellDate: '', sellMonth: '', sellYear: '',
          ownerName: '', ownerPhone: '', ownerEmail: '', ownerAddress: '',
          ownerCity: '', ownerPincode: '', description: '', insuranceDetails: '',
          images: { front: null, back: null, left: null, right: null, interior: null, engine: null },
          video: null
        });
        setImagePreviews({});
      }, 3000);
    } catch (error) {
      setIsSubmitting(false);
      setSubmitError(error.message || 'Failed to submit listing');
    }
  };

  const StepIndicator = ({ step, title }) => (
    <div className={`flex flex-col items-center ${currentStep >= step ? 'text-gray-800' : 'text-gray-400'}`}>
      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-semibold ${
        currentStep > step ? 'bg-green-500 text-white' :
        currentStep === step ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-600'
      }`}>
        {currentStep > step ? <FaCheckCircle /> : step}
      </div>
      <span className="text-xs mt-2 text-center hidden sm:block">{title}</span>
    </div>
  );

  // Review Modal Component
  const ReviewModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Review Your Listing</h2>
          <button onClick={() => setShowReviewModal(false)} className="text-gray-400 hover:text-gray-600">
            <FaTimes size={24} />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          {submitError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {submitError}
            </div>
          )}

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><FaCar className="text-blue-500" /> Car Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Brand:</span> <span className="font-medium">{formData.brand}</span></div>
              <div><span className="text-gray-500">Model:</span> <span className="font-medium">{formData.model}</span></div>
              <div><span className="text-gray-500">Year:</span> <span className="font-medium">{formData.year}</span></div>
              <div><span className="text-gray-500">Variant:</span> <span className="font-medium">{formData.variant || 'N/A'}</span></div>
              <div><span className="text-gray-500">Kilometers:</span> <span className="font-medium">{formData.kilometers} km</span></div>
              <div><span className="text-gray-500">Ownership:</span> <span className="font-medium">{formData.ownership}</span></div>
              <div><span className="text-gray-500">Fuel:</span> <span className="font-medium">{formData.fuelType}</span></div>
              <div><span className="text-gray-500">Transmission:</span> <span className="font-medium">{formData.transmission}</span></div>
              <div><span className="text-gray-500">Condition:</span> <span className="font-medium">{formData.carCondition}</span></div>
              <div><span className="text-gray-500">Expected Price:</span> <span className="font-medium">₹{Number(formData.askingPrice || 0).toLocaleString('en-IN')}</span></div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><FaIdCard className="text-green-500" /> Registration Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">State:</span> <span className="font-medium">{formData.registrationState}</span></div>
              <div><span className="text-gray-500">District:</span> <span className="font-medium">{formData.registrationDistrict}</span></div>
              <div><span className="text-gray-500">RTO Code:</span> <span className="font-medium">{formData.rtoCode}</span></div>
              <div><span className="text-gray-500">Vehicle Number:</span> <span className="font-medium">{formData.vehicleNumber}</span></div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><MdLocationOn className="text-red-500" /> Location & Availability</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Location:</span> <span className="font-medium">{formData.location}</span></div>
              <div><span className="text-gray-500">Selling Date:</span> <span className="font-medium">{formData.sellDate ? `${formData.sellDate}/${formData.sellMonth}/${formData.sellYear}` : 'ASAP'}</span></div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><FaUser className="text-purple-500" /> Contact Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Name:</span> <span className="font-medium">{formData.ownerName}</span></div>
              <div><span className="text-gray-500">Phone:</span> <span className="font-medium">{formData.ownerPhone}</span></div>
              <div><span className="text-gray-500">Email:</span> <span className="font-medium">{formData.ownerEmail}</span></div>
              <div><span className="text-gray-500">Address:</span> <span className="font-medium">{formData.ownerAddress}, {formData.ownerCity} - {formData.ownerPincode}</span></div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><FaImage className="text-yellow-500" /> Images & Videos</h3>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(formData.images).map(([key, value]) => value && <div key={key}><img src={imagePreviews[key] || (value instanceof File ? URL.createObjectURL(value) : getImageUrl(value))} alt={key} className="w-full h-20 object-cover rounded" /><p className="text-xs text-center mt-1 capitalize">{key}</p></div>)}
              {formData.video && <div><video src={formData.video} className="w-full h-20 object-cover rounded" /><p className="text-xs text-center mt-1">Video</p></div>}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
          <button type="button" onClick={() => setShowReviewModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Edit</button>
          <button type="button" onClick={handleSubmit} disabled={isSubmitting} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-green-400">{isSubmitting ? 'Submitting...' : 'Confirm & Submit'}</button>
        </div>
      </div>
    </div>
  );

  if (submitSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-20">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"><FaCheckCircle className="text-green-500 text-4xl" /></div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Listing Submitted Successfully!</h2>
          <p className="text-gray-600 mb-6">Your car listing has been submitted. Our team will review it and get back to you within 24 hours.</p>
          <button onClick={() => window.location.reload()} className="bg-gray-800 hover:bg-gray-900 text-white font-semibold px-6 py-2 rounded-lg transition">List Another Car</button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {loginNotice && <div className="mb-6 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-xl p-4">{loginNotice}</div>}
        {submitError && <div className="mb-6 bg-red-50 border border-red-200 text-red-600 rounded-xl p-4">{submitError}</div>}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Sell Your Car</h1>
          <p className="text-gray-600">Get the best price in just 6 simple steps</p>
        </div>

        <div className="flex justify-between items-center mb-8 px-2 sm:px-4">
          <StepIndicator step={1} title="Brand" />
          <div className={`flex-1 h-0.5 mx-2 ${currentStep > 1 ? 'bg-green-500' : 'bg-gray-300'}`} />
          <StepIndicator step={2} title="Year & Model" />
          <div className={`flex-1 h-0.5 mx-2 ${currentStep > 2 ? 'bg-green-500' : 'bg-gray-300'}`} />
          <StepIndicator step={3} title="Registration" />
          <div className={`flex-1 h-0.5 mx-2 ${currentStep > 3 ? 'bg-green-500' : 'bg-gray-300'}`} />
          <StepIndicator step={4} title="Condition" />
          <div className={`flex-1 h-0.5 mx-2 ${currentStep > 4 ? 'bg-green-500' : 'bg-gray-300'}`} />
          <StepIndicator step={5} title="Location" />
          <div className={`flex-1 h-0.5 mx-2 ${currentStep > 5 ? 'bg-green-500' : 'bg-gray-300'}`} />
          <StepIndicator step={6} title="Contact & Media" />
        </div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 sm:p-8">
            {/* Step 1: Brand */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Select Your Car Brand</h2>
                <p className="text-gray-600 mb-6">Choose your car brand to get started</p>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Brand *</label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {brands.map((brand) => (
                      <button key={brand.name} type="button" onClick={() => { setFormData(prev => ({ ...prev, brand: brand.name, year: '', model: '', variant: '' })); setErrors(prev => ({ ...prev, brand: '' })); setModels([]); setVariants([]); }} className={`p-3 border-2 rounded-xl flex flex-col items-center gap-2 transition-all ${formData.brand === brand.name ? 'border-gray-800 bg-gray-50 shadow-md' : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'}`}>
                        <img src={brand.logo} alt={brand.name} className="h-12 w-auto object-contain" />
                        <span className="text-sm font-medium">{brand.name}</span>
                      </button>
                    ))}
                  </div>
                  {errors.brand && <p className="mt-2 text-sm text-red-500">{errors.brand}</p>}
                </div>
              </div>
            )}

            {/* Step 2: Year & Model */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Year & Model</h2>
                <p className="text-gray-600 mb-6">Tell us about your car's manufacturing year and model</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Manufacturing Year *</label>
                    <select name="year" value={formData.year} onChange={(e) => { const year = e.target.value; setFormData(prev => ({ ...prev, year, model: '', variant: '' })); if (formData.brand && year) { const availableModels = carModelsDatabase[formData.brand]?.[year] || []; setModels(availableModels); setVariants([]); } }} className="w-full px-4 py-3 border border-gray-300 rounded-lg">
                      <option value="">Select Year</option>
                      {years.map(year => <option key={year} value={year}>{year}</option>)}
                    </select>
                    {errors.year && <p className="mt-1 text-sm text-red-500">{errors.year}</p>}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Model *</label>
                    <select name="model" value={formData.model} onChange={(e) => { setFormData(prev => ({ ...prev, model: e.target.value, variant: '' })); if (variantsDatabase[e.target.value]) setVariants(variantsDatabase[e.target.value]); else setVariants([]); }} disabled={!formData.year || models.length === 0} className="w-full px-4 py-3 border border-gray-300 rounded-lg disabled:bg-gray-100">
                      <option value="">{!formData.year ? 'Select year first' : models.length ? 'Select Model' : 'Model not available'}</option>
                      {models.map(model => <option key={model} value={model}>{model}</option>)}
                    </select>
                    {formData.year && models.length === 0 && <p className="mt-1 text-sm text-amber-600">No models available for this brand and year.</p>}
                    {errors.model && <p className="mt-1 text-sm text-red-500">{errors.model}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Manufacturing Month (Optional)</label>
                  <select name="month" value={formData.month} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg">
                    <option value="">Select Month</option>
                    {months.map(month => <option key={month} value={month}>{month}</option>)}
                  </select>
                </div>

                {formData.model && variants.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Variant (Optional)</label>
                    <select name="variant" value={formData.variant} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg">
                      <option value="">Select Variant</option>
                      {variants.map(variant => <option key={variant} value={variant}>{variant}</option>)}
                    </select>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Registration Details */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Registration Details</h2>
                <p className="text-gray-600 mb-6">Enter your car's registration information</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Registration State *</label>
                    <select value={formData.registrationState} onChange={(e) => handleChange({ target: { name: 'registrationState', value: e.target.value } })} className="w-full px-4 py-3 border border-gray-300 rounded-lg">
                      <option value="">Select State</option>
                      {states.map(state => <option key={state} value={state}>{state}</option>)}
                    </select>
                    {errors.registrationState && <p className="mt-1 text-sm text-red-500">{errors.registrationState}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Registration District *</label>
                    <select name="registrationDistrict" value={formData.registrationDistrict} onChange={handleChange} disabled={!formData.registrationState} className="w-full px-4 py-3 border border-gray-300 rounded-lg disabled:bg-gray-100">
                      <option value="">Select District</option>
                      {districts.map(district => <option key={district} value={district}>{district}</option>)}
                    </select>
                    {errors.registrationDistrict && <p className="mt-1 text-sm text-red-500">{errors.registrationDistrict}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">RTO Code *</label>
                    <input type="text" name="rtoCode" value={formData.rtoCode} onChange={handleChange} readOnly className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50" placeholder="Auto-filled based on district" />
                    {errors.rtoCode && <p className="mt-1 text-sm text-red-500">{errors.rtoCode}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Vehicle Number *</label>
                    <input type="text" name="vehicleNumber" value={formData.vehicleNumber} onChange={handleChange} placeholder="TN 01 AB 1234" className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
                    {errors.vehicleNumber && <p className="mt-1 text-sm text-red-500">{errors.vehicleNumber}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Car Condition */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Car Condition</h2>
                <p className="text-gray-600 mb-6">Tell us about your car's condition and ownership</p>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Kilometers Run *</label>
                  <div className="relative">
                    <FaTachometerAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input type="number" name="kilometers" value={formData.kilometers} onChange={handleChange} placeholder="Enter kilometers driven" className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg" />
                  </div>
                  {errors.kilometers && <p className="mt-1 text-sm text-red-500">{errors.kilometers}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ownership *</label>
                    <select name="ownership" value={formData.ownership} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg">
                      <option value="">Select Ownership Type</option>
                      {ownershipTypes.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                    {errors.ownership && <p className="mt-1 text-sm text-red-500">{errors.ownership}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Fuel Type *</label>
                    <select name="fuelType" value={formData.fuelType} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg">
                      <option value="">Select Fuel Type</option>
                      {fuelTypeOptions.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                    {errors.fuelType && <p className="mt-1 text-sm text-red-500">{errors.fuelType}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Transmission *</label>
                    <select name="transmission" value={formData.transmission} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg">
                      <option value="">Select Transmission</option>
                      {transmissionOptions.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                    {errors.transmission && <p className="mt-1 text-sm text-red-500">{errors.transmission}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Car Condition *</label>
                    <select name="carCondition" value={formData.carCondition} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg">
                      {carConditionOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Expected Price *</label>
                    <div className="relative">
                      <FaRupeeSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input type="number" name="askingPrice" value={formData.askingPrice} onChange={handleChange} placeholder="Enter expected selling price" className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg" />
                    </div>
                    {errors.askingPrice && <p className="mt-1 text-sm text-red-500">{errors.askingPrice}</p>}
                  </div>
                </div>

                {formData.ownership === 'Second Owner' && (
                  <div className="bg-gray-50 p-4 rounded-lg space-y-4">
                    <h3 className="font-semibold text-gray-800">Previous Owner Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">Previous Owner Name *</label><input type="text" name="secondOwnerName" value={formData.secondOwnerName} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />{errors.secondOwnerName && <p className="mt-1 text-sm text-red-500">{errors.secondOwnerName}</p>}</div>
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">Previous Owner Phone *</label><input type="tel" name="secondOwnerPhone" value={formData.secondOwnerPhone} onChange={handleChange} maxLength="10" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />{errors.secondOwnerPhone && <p className="mt-1 text-sm text-red-500">{errors.secondOwnerPhone}</p>}</div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Location & Selling Date */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Location & Availability</h2>
                <p className="text-gray-600 mb-6">Where is your car located and when can you sell it?</p>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current Location *</label>
                  <div className="relative"><MdLocationOn className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" /><input type="text" name="location" value={formData.location} onChange={handleChange} placeholder="Enter your current city/location" className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg" /></div>
                  {errors.location && <p className="mt-1 text-sm text-red-500">{errors.location}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">When do you want to sell? (Optional)</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <select name="sellDate" value={formData.sellDate} onChange={handleChange} className="px-4 py-3 border border-gray-300 rounded-lg"><option value="">Date</option>{Array.from({ length: 31 }, (_, i) => i + 1).map(day => <option key={day} value={day}>{day}</option>)}</select>
                    <select name="sellMonth" value={formData.sellMonth} onChange={handleChange} className="px-4 py-3 border border-gray-300 rounded-lg"><option value="">Month</option>{months.map(month => <option key={month} value={month}>{month}</option>)}</select>
                    <select name="sellYear" value={formData.sellYear} onChange={handleChange} className="px-4 py-3 border border-gray-300 rounded-lg"><option value="">Year</option>{years.map(year => <option key={year} value={year}>{year}</option>)}</select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Additional Description</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} rows="4" placeholder="Tell us more about the car condition, service history, accessories, etc." className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Insurance Details</label>
                  <input type="text" name="insuranceDetails" value={formData.insuranceDetails} onChange={handleChange} placeholder="Insurance validity / provider / claim history" className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
                </div>
              </div>
            )}

            {/* Step 6: Contact & Media */}
            {currentStep === 6 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Contact Details & Media</h2>
                <p className="text-gray-600 mb-6">How can we reach you? Upload photos and video of your car (All optional)</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label><input type="text" name="ownerName" value={formData.ownerName} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />{errors.ownerName && <p className="mt-1 text-sm text-red-500">{errors.ownerName}</p>}</div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label><input type="tel" name="ownerPhone" value={formData.ownerPhone} onChange={handleChange} maxLength="10" className="w-full px-4 py-3 border border-gray-300 rounded-lg" />{errors.ownerPhone && <p className="mt-1 text-sm text-red-500">{errors.ownerPhone}</p>}</div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Email *</label><input type="email" name="ownerEmail" value={formData.ownerEmail} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />{errors.ownerEmail && <p className="mt-1 text-sm text-red-500">{errors.ownerEmail}</p>}</div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Address *</label><input type="text" name="ownerAddress" value={formData.ownerAddress} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />{errors.ownerAddress && <p className="mt-1 text-sm text-red-500">{errors.ownerAddress}</p>}</div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">City *</label><input type="text" name="ownerCity" value={formData.ownerCity} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />{errors.ownerCity && <p className="mt-1 text-sm text-red-500">{errors.ownerCity}</p>}</div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Pincode *</label><input type="text" name="ownerPincode" value={formData.ownerPincode} onChange={handleChange} maxLength="6" className="w-full px-4 py-3 border border-gray-300 rounded-lg" />{errors.ownerPincode && <p className="mt-1 text-sm text-red-500">{errors.ownerPincode}</p>}</div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Car Images (Optional)</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                    {imageCategories.map(cat => (
                      <div key={cat.key} className="relative">
                        <input type="file" accept="image/*" id={`img-${cat.key}`} className="hidden" onChange={(e) => handleImageUpload(cat.key, e.target.files[0])} />
                        <label htmlFor={`img-${cat.key}`} className={`block border-2 border-dashed rounded-lg p-2 text-center cursor-pointer transition ${formData.images[cat.key] ? 'border-green-400 bg-green-50' : 'border-gray-300 hover:border-gray-400'}`}>
                          {formData.images[cat.key] ? <img src={imagePreviews[cat.key] || (formData.images[cat.key] instanceof File ? URL.createObjectURL(formData.images[cat.key]) : getImageUrl(formData.images[cat.key]))} alt={cat.label} className="w-full h-20 object-cover rounded" /> : <div className="py-4"><FaImage className="mx-auto text-gray-400 text-2xl mb-1" /><span className="text-xs text-gray-500">{cat.label}</span></div>}
                        </label>
                        {formData.images[cat.key] && <button type="button" onClick={() => removeImage(cat.key)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"><FaTimes size={10} /></button>}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Car Video (Optional)</label>
                  <div className="relative">
                    <input type="file" accept="video/*" id="videoUpload" className="hidden" onChange={handleVideoUpload} />
                    <label htmlFor="videoUpload" className="block border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-gray-400 transition">
                      {formData.video ? <video src={formData.video} className="w-full h-32 object-cover rounded" controls /> : <div><FaVideo className="mx-auto text-gray-400 text-3xl mb-2" /><p className="text-sm text-gray-500">Click to upload video (MP4, MOV)</p><p className="text-xs text-gray-400">Max file size: 50MB</p></div>}
                    </label>
                    {formData.video && <button type="button" onClick={removeVideo} className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"><FaTrash size={12} /></button>}
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
              {currentStep > 1 && <button type="button" onClick={handleBack} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2"><FaArrowLeft /> Back</button>}
              {currentStep < 6 ? <button type="button" onClick={handleNext} className="px-6 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg transition flex items-center gap-2 ml-auto">Continue <FaArrowRight /></button> : <button type="button" onClick={handleReviewAndSubmit} disabled={isSubmitting} className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition flex items-center gap-2 ml-auto disabled:cursor-not-allowed disabled:bg-green-400">Review & Submit</button>}
            </div>
          </div>
        </div>
      </div>

      {showReviewModal && <ReviewModal />}
    </div>
  );
};

export default SellCar;

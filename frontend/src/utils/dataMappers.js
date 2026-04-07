import { getImageUrl } from './imageHelper';

export const formatPrice = (price = 0) => {
  if (price >= 10000000) {
    return `₹${(price / 10000000).toFixed(1)} Cr`;
  }

  if (price >= 100000) {
    return `₹${(price / 100000).toFixed(1)} L`;
  }

  return `₹${Number(price || 0).toLocaleString('en-IN')}`;
};

export const mapCarFromApi = (car) => ({
  id: car._id,
  brand: car.brand,
  model: car.model,
  year: car.year,
  mileage: car.mileage ? `${Number(car.mileage).toLocaleString('en-IN')} km` : 'N/A',
  mileageNum: Number(car.mileage || 0),
  price: Number(car.price || 0),
  emi: Math.max(Math.round(Number(car.price || 0) / 120), 0),
  fuelType: car.fuelType || 'N/A',
  transmission: car.transmission || 'N/A',
  bodyType: car.specifications?.bodyType || 'Car',
  color: car.specifications?.color || 'Unknown',
  location: car.location || 'Location unavailable',
  image: getImageUrl(car.images?.[0]),
  images: (car.images || []).map(getImageUrl),
  description: car.description || 'No description available yet.',
  seats: car.seats,
  availability: car.availability,
  stockStatus: car.stockStatus,
  sourceType: car.sourceType,
  createdBy: car.createdBy?._id || car.createdBy || null,
  ownerUserId: car.sourceSellRequest?.user || car.createdBy?._id || car.createdBy || null,
});

export const mapReviewFromApi = (review) => ({
  id: review._id,
  name: review.userName,
  location: review.location || 'Verified customer',
  rating: Number(review.rating || 0),
  date: review.createdAt,
  text: review.comment,
  car: review.car || 'TruCars Customer',
  verified: review.status === 'approved',
  image: getImageUrl(review.image),
  status: review.status,
});

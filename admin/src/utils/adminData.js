export const formatCurrency = (price) => {
  const amount = Number(price || 0);
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(1)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)} L`;
  }
  return `₹${amount.toLocaleString()}`;
};

export const getImageUrl = (image) => {
  if (!image) {
    return 'https://via.placeholder.com/400x250?text=TruCars';
  }

  if (typeof image === 'string') {
    // If it's already a full URL (Cloudinary), return as is
    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }
    // If it's a local path starting with /uploads, construct full URL
    if (image.startsWith('/uploads/')) {
      const baseUrl = import.meta.env.VITE_API_BASE?.replace('/api', '') || 'http://localhost:5001';
      return `${baseUrl}${image}`;
    }
    return image;
  }

  // Handle object format
  if (image.url) {
    // If it's already a full URL (Cloudinary), return as is
    if (image.url.startsWith('http://') || image.url.startsWith('https://')) {
      return image.url;
    }
    // If it's a local path starting with /uploads, construct full URL
    if (image.url.startsWith('/uploads/')) {
      const baseUrl = import.meta.env.VITE_API_BASE?.replace('/api', '') || 'http://localhost:5001';
      return `${baseUrl}${image.url}`;
    }
    return image.url;
  }

  return 'https://via.placeholder.com/400x250?text=TruCars';
};

export const mapCarToAdmin = (car) => ({
  ...car,
  id: car._id,
  image: getImageUrl(car.images?.[0]),
  mileage: car.mileage ? `${Number(car.mileage).toLocaleString()} km` : 'N/A',
  location: [car.location?.city, car.location?.district, car.location?.state].filter(Boolean).join(', ') || 'N/A',
  status: car.isActive ? 'active' : 'inactive',
  views: car.views || 0
});

export const mapUserToAdmin = (user) => ({
  ...user,
  id: user._id,
  registeredAt: user.createdAt,
  status: user.status || (user.isActive ? 'active' : 'inactive'),
  city: user.city || user.address || 'N/A',
  pincode: user.pincode || '',
  carsBought: user.carsBought || 0,
  carsSold: user.carsSold || 0,
  inquiries: user.inquiries || 0,
  lastLogin: user.lastLogin || null
});

export const mapListingToAdmin = (listing) => ({
  ...listing,
  id: listing._id,
  sellerName: listing.sellerName || listing.user?.name || 'N/A',
  sellerPhone: listing.sellerPhone || listing.user?.phone || 'N/A',
  sellerEmail: listing.sellerEmail || listing.user?.email || 'N/A',
  sellerAddress: listing.sellerAddress || 'N/A',
  registrationState: listing.location?.state || 'N/A',
  registrationDistrict: listing.location?.district || 'N/A',
  rtoCode: listing.location?.rtoCode || 'N/A',
  kilometers: listing.mileage ? `${Number(listing.mileage).toLocaleString()} km` : 'N/A',
  location: listing.location?.city || listing.location?.district || 'N/A',
  submittedAt: listing.createdAt,
  viewedByAdmin: true
});

export const mapTestimonialToAdmin = (testimonial) => ({
  ...testimonial,
  id: testimonial._id,
  text: testimonial.message,
  car: testimonial.car || 'TruCars',
  location: testimonial.location || 'N/A',
  status: testimonial.isApproved ? 'approved' : 'pending',
  submittedAt: testimonial.createdAt,
  approvedAt: testimonial.isApproved ? testimonial.updatedAt : null,
  views: testimonial.views || 0,
  verified: true
});

export const mapEnquiryToAdmin = (enquiry) => ({
  ...enquiry,
  id: enquiry._id,
  subject: enquiry.subject || enquiry.enquiryType || 'General Enquiry',
  enquiryType: enquiry.enquiryType || 'General Inquiry',
  carLabel: enquiry.car ? [enquiry.car.brand, enquiry.car.model, enquiry.car.year].filter(Boolean).join(' ') : 'N/A',
  replied: Boolean(enquiry.adminReply),
  readAt: enquiry.status !== 'pending' ? enquiry.updatedAt : null
});

// frontend/src/utils/imageHelper.js
const API_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE?.replace('/api', '') ||
  'http://localhost:5001';

export const getImageUrl = (image) => {
  if (!image) {
    return 'https://via.placeholder.com/400x250?text=No+Image';
  }

  const imagePath =
    typeof image === 'string'
      ? image
      : image.url || image.path || image.secure_url || image.publicId || '';

  if (!imagePath) {
    return 'https://via.placeholder.com/400x250?text=No+Image';
  }

  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  if (imagePath.startsWith('/uploads')) {
    return `${API_URL}${imagePath}`;
  }

  return `${API_URL}/uploads/${imagePath}`;
};

export const getCarImages = (car) => {
  const images = [];
  if (car?.image) images.push(getImageUrl(car.image));
  if (car?.images?.length) car.images.forEach(img => images.push(getImageUrl(img)));
  if (!images.length) images.push('https://via.placeholder.com/400x250?text=Car+Image');
  return images;
};

export default { getImageUrl, getCarImages };

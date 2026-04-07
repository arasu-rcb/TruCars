const Car = require('../models/Car');
const Order = require('../models/Order');
const SellRequest = require('../models/SellRequest');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/apiResponse');
const pick = require('../utils/pick');
const { buildFilePayload } = require('../config/cloudinary');
const { getPagination, buildPaginationMeta } = require('../services/query.service');
const { createAdminLog } = require('../services/admin-log.service');

const buildCarFilter = (query, includeAdminView = false) => {
  const filter = { isDeleted: false };

  if (!includeAdminView) {
    filter.availability = { $ne: 'out_of_stock' };
  }

  if (query.brand) filter.brand = new RegExp(query.brand, 'i');
  if (query.fuelType) filter.fuelType = query.fuelType;
  if (query.location) filter.location = new RegExp(query.location, 'i');
  if (query.featured === 'true') filter.isFeatured = true;
  if (query.latest === 'true') filter.isLatest = true;
  if (query.availability) filter.availability = query.availability;

  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  }

  return filter;
};

const parseExistingImages = (existingImages) => {
  if (!existingImages) return [];

  if (Array.isArray(existingImages)) {
    return existingImages
      .map((item) => {
        if (typeof item === 'string') {
          try {
            return JSON.parse(item);
          } catch (error) {
            return null;
          }
        }

        return item;
      })
      .filter((image) => image?.url);
  }

  if (typeof existingImages === 'string') {
    try {
      const parsed = JSON.parse(existingImages);
      return Array.isArray(parsed) ? parsed.filter((image) => image?.url) : [];
    } catch (error) {
      return [];
    }
  }

  return [];
};

const listCars = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const includeAdminView = req.user?.role === 'admin' && req.query.adminView === 'true';
  const filter = buildCarFilter(req.query, includeAdminView);
  const sort = req.query.latest === 'true' ? { createdAt: -1 } : { createdAt: -1 };

  const [cars, total] = await Promise.all([
    Car.find(filter)
      .populate('createdBy', '_id name email phone')
      .populate({
        path: 'sourceSellRequest',
        select: 'user sellerDetails',
        populate: {
          path: 'user',
          select: 'name email phone address',
        },
      })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Car.countDocuments(filter),
  ]);

  let responseCars = cars;

  if (includeAdminView && cars.length) {
    const carIds = cars.map((car) => car._id);
    const relatedOrders = await Order.find({
      selectedCar: { $in: carIds },
      isDeleted: false,
    })
      .populate('user', 'name email phone address status isBlocked createdAt lastLoginAt')
      .sort({ createdAt: -1 });

    const latestOrderByCarId = new Map();
    relatedOrders.forEach((order) => {
      const carId = order.selectedCar?.toString();
      if (carId && !latestOrderByCarId.has(carId)) {
        latestOrderByCarId.set(carId, order);
      }
    });

    responseCars = cars.map((car) => {
      const plainCar = car.toObject();
      plainCar.latestOrder = latestOrderByCarId.get(car._id.toString()) || null;
      return plainCar;
    });
  }

  return sendResponse(res, 200, 'Cars fetched successfully', {
    cars: responseCars,
    pagination: buildPaginationMeta({ page, limit, total }),
  });
};

const getCarById = async (req, res) => {
  const car = await Car.findOne({ _id: req.params.id, isDeleted: false })
    .populate('createdBy', '_id name email phone')
    .populate({
      path: 'sourceSellRequest',
      select: 'user sellerDetails',
      populate: {
        path: 'user',
        select: 'name email phone address',
      },
    });

  if (!car) {
    throw new ApiError(404, 'Car not found');
  }

  return sendResponse(res, 200, 'Car fetched successfully', { car });
};

const checkOwnership = async (req, res) => {
  const car = await Car.findOne({ _id: req.params.id, isDeleted: false }).select(
    'createdBy sourceType sourceSellRequest',
  );

  if (!car) {
    throw new ApiError(404, 'Car not found');
  }

  let ownerUserId = car.createdBy?.toString();

  if (car.sourceType === 'sell_request' && car.sourceSellRequest) {
    const sellRequest = await SellRequest.findById(car.sourceSellRequest).select('user');
    ownerUserId = sellRequest?.user?.toString() || ownerUserId;
  }

  const isOwner = ownerUserId === req.user._id.toString();

  return sendResponse(res, 200, 'Ownership checked successfully', { isOwner });
};

const createCar = async (req, res) => {
  const images = (req.files || []).map(buildFilePayload);
  const isFeatured = req.body.isFeatured === 'true' || req.body.isFeatured === true;
  const isLatest = req.body.isLatest === 'true' || req.body.isLatest === true;

  const car = await Car.create({
    ...pick(req.body, [
      'brand',
      'model',
      'year',
      'price',
      'mileage',
      'fuelType',
      'seats',
      'transmission',
      'location',
      'description',
      'availability',
      'stockStatus',
    ]),
    specifications: {
      engine: req.body.engine,
      color: req.body.color,
      bodyType: req.body.bodyType,
      ownership: req.body.ownership,
      registrationNumber: req.body.registrationNumber,
    },
    images,
    isFeatured,
    isLatest,
    sourceType: 'admin',
    createdBy: req.user._id,
    updatedBy: req.user._id,
  });

  await createAdminLog({
    adminId: req.user._id,
    action: 'car_created',
    entityType: 'Car',
    entityId: car._id,
  });

  return sendResponse(res, 201, 'Car created successfully', { car });
};

const updateCar = async (req, res) => {
  const updates = pick(req.body, [
    'brand',
    'model',
    'year',
    'price',
    'mileage',
    'fuelType',
    'seats',
    'transmission',
    'location',
    'description',
    'availability',
    'stockStatus',
  ]);

  if (req.body.isFeatured !== undefined) {
    updates.isFeatured = req.body.isFeatured === 'true' || req.body.isFeatured === true;
  }

  if (req.body.isLatest !== undefined) {
    updates.isLatest = req.body.isLatest === 'true' || req.body.isLatest === true;
  }

  if (req.files?.length) {
    const retainedImages = parseExistingImages(req.body.existingImages);
    updates.images = [...retainedImages, ...req.files.map(buildFilePayload)];
  } else if (req.body.existingImages !== undefined) {
    updates.images = parseExistingImages(req.body.existingImages);
  }

  if (
    req.body.engine ||
    req.body.color ||
    req.body.bodyType ||
    req.body.ownership ||
    req.body.registrationNumber
  ) {
    updates.specifications = {
      engine: req.body.engine,
      color: req.body.color,
      bodyType: req.body.bodyType,
      ownership: req.body.ownership,
      registrationNumber: req.body.registrationNumber,
    };
  }

  if (req.body.isSold === 'true' || req.body.isSold === true) {
    updates.isSold = true;
    updates.availability = 'sold';
    updates.stockStatus = 'sold_out';
  }

  updates.updatedBy = req.user._id;

  const car = await Car.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    updates,
    { new: true },
  );

  if (!car) {
    throw new ApiError(404, 'Car not found');
  }

  await createAdminLog({
    adminId: req.user._id,
    action: 'car_updated',
    entityType: 'Car',
    entityId: car._id,
    metadata: updates,
  });

  return sendResponse(res, 200, 'Car updated successfully', { car });
};

const deleteCar = async (req, res) => {
  const car = await Car.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );

  if (!car) {
    throw new ApiError(404, 'Car not found');
  }

  await createAdminLog({
    adminId: req.user._id,
    action: 'car_deleted',
    entityType: 'Car',
    entityId: car._id,
  });

  return sendResponse(res, 200, 'Car deleted successfully');
};

module.exports = {
  listCars,
  getCarById,
  checkOwnership,
  createCar,
  updateCar,
  deleteCar,
};

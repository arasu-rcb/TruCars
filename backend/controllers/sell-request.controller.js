const Car = require('../models/Car');
const SellRequest = require('../models/SellRequest');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/apiResponse');
const { buildFilePayload } = require('../config/cloudinary');
const { getPagination, buildPaginationMeta } = require('../services/query.service');
const { notifyAdmins } = require('../services/notification.service');
const { createAdminLog } = require('../services/admin-log.service');

const createSellRequest = async (req, res) => {
  const images = (req.files || []).map(buildFilePayload);

  const sellRequest = await SellRequest.create({
    user: req.user._id,
    sellerDetails: {
      name: req.body.sellerName || req.user.name,
      email: req.body.sellerEmail || req.user.email,
      phone: req.body.sellerPhone || req.user.phone,
      address: req.body.sellerAddress || req.user.address,
    },
    brand: req.body.brand,
    model: req.body.model,
    year: req.body.year,
    fuelType: req.body.fuelType,
    transmission: req.body.transmission,
    price: req.body.price,
    kilometersDriven: req.body.kilometersDriven || req.body.kilometers || req.body.mileage,
    location: req.body.location || req.body.sellerCity,
    description: req.body.description,
    images,
    rcDetails: req.body.rcDetails,
    insuranceDetails: req.body.insuranceDetails,
    carCondition: req.body.carCondition || 'good',
  });

  await notifyAdmins({
    type: 'sell_request',
    title: 'New sell request received',
    message: `${sellRequest.sellerDetails.name} submitted a car for approval`,
    referenceModel: 'SellRequest',
    referenceId: sellRequest._id,
  });

  return sendResponse(res, 201, 'Sell request submitted successfully', {
    listing: sellRequest,
    sellRequest,
  });
};

const listMySellRequests = async (req, res) => {
  const listings = await SellRequest.find({
    user: req.user._id,
    isDeleted: false,
  }).sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Your sell requests fetched successfully', {
    listings,
    sellRequests: listings,
  });
};

const listSellRequests = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { isDeleted: false };

  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    filter.$or = [
      { brand: { $regex: req.query.search, $options: 'i' } },
      { model: { $regex: req.query.search, $options: 'i' } },
      { 'sellerDetails.name': { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const [listings, total] = await Promise.all([
    SellRequest.find(filter)
      .populate('user', 'name email phone address status isBlocked createdAt lastLoginAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    SellRequest.countDocuments(filter),
  ]);

  return sendResponse(res, 200, 'Sell requests fetched successfully', {
    listings,
    sellRequests: listings,
    pagination: buildPaginationMeta({ page, limit, total }),
  });
};

const updateSellRequestStatus = async (req, res) => {
  const sellRequest = await SellRequest.findOne({
    _id: req.params.id,
    isDeleted: false,
  });

  if (!sellRequest) {
    throw new ApiError(404, 'Sell request not found');
  }

  sellRequest.status = req.body.status;
  sellRequest.adminRemarks = req.body.adminRemarks || req.body.remarks;
  sellRequest.reviewedBy = req.user._id;
  sellRequest.reviewedAt = new Date();

  if (req.body.status === 'approved') {
    const car = await Car.findOneAndUpdate(
      { sourceSellRequest: sellRequest._id, isDeleted: false },
      {
        brand: sellRequest.brand,
        model: sellRequest.model,
        year: sellRequest.year,
        price: sellRequest.price,
        mileage: sellRequest.kilometersDriven,
        fuelType: sellRequest.fuelType,
        transmission: sellRequest.transmission,
        location: sellRequest.location,
        description: sellRequest.description,
        images: sellRequest.images,
        availability: 'available',
        stockStatus: 'in_stock',
        sourceType: 'sell_request',
        sourceSellRequest: sellRequest._id,
        createdBy: sellRequest.user,
        updatedBy: req.user._id,
      },
      { new: true, upsert: true },
    );

    sellRequest.approvedCar = car._id;
  }

  if (req.body.status === 'rejected' && sellRequest.approvedCar) {
    await Car.findByIdAndUpdate(sellRequest.approvedCar, {
      isDeleted: true,
      deletedAt: new Date(),
    });
  }

  await sellRequest.save();

  await createAdminLog({
    adminId: req.user._id,
    action: 'sell_request_reviewed',
    entityType: 'SellRequest',
    entityId: sellRequest._id,
    metadata: { status: sellRequest.status, remarks: sellRequest.adminRemarks },
  });

  return sendResponse(res, 200, 'Sell request status updated successfully', {
    listing: sellRequest,
    sellRequest,
  });
};

const deleteSellRequest = async (req, res) => {
  const filter = { _id: req.params.id, isDeleted: false };

  if (req.user.role !== 'admin') {
    filter.user = req.user._id;
  }

  const sellRequest = await SellRequest.findOneAndUpdate(
    filter,
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );

  if (!sellRequest) {
    throw new ApiError(404, 'Sell request not found');
  }

  return sendResponse(res, 200, 'Sell request deleted successfully');
};

module.exports = {
  createSellRequest,
  listMySellRequests,
  listSellRequests,
  updateSellRequestStatus,
  deleteSellRequest,
};

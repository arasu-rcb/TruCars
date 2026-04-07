const Brand = require('../models/Brand');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/apiResponse');
const { buildFilePayload } = require('../config/cloudinary');

const slugify = (value = '') =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const listBrands = async (req, res) => {
  const filter = { isDeleted: false };

  if (req.query.activeOnly !== 'false') {
    filter.isActive = true;
  }

  const brands = await Brand.find(filter).sort({ sortOrder: 1, name: 1 });

  return sendResponse(res, 200, 'Brands fetched successfully', { brands });
};

const createBrand = async (req, res) => {
  const name = req.body.name?.trim();

  if (!name) {
    throw new ApiError(422, 'Brand name is required');
  }

  const slug = slugify(name);
  const existingBrand = await Brand.findOne({ slug, isDeleted: false });
  if (existingBrand) {
    throw new ApiError(409, 'A brand with this name already exists');
  }

  const logo = buildFilePayload(req.file);

  const brand = await Brand.create({
    name,
    slug,
    logo,
    sortOrder: Number(req.body.sortOrder || 0),
    isActive: req.body.isActive === 'false' ? false : true,
    createdBy: req.user._id,
    updatedBy: req.user._id,
  });

  return sendResponse(res, 201, 'Brand created successfully', { brand });
};

const updateBrand = async (req, res) => {
  const brand = await Brand.findOne({ _id: req.params.id, isDeleted: false });

  if (!brand) {
    throw new ApiError(404, 'Brand not found');
  }

  if (req.body.name?.trim()) {
    const nextName = req.body.name.trim();
    const nextSlug = slugify(nextName);
    const duplicateBrand = await Brand.findOne({
      _id: { $ne: brand._id },
      slug: nextSlug,
      isDeleted: false,
    });

    if (duplicateBrand) {
      throw new ApiError(409, 'A brand with this name already exists');
    }

    brand.name = nextName;
    brand.slug = nextSlug;
  }

  if (req.file) {
    brand.logo = buildFilePayload(req.file);
  }

  if (req.body.sortOrder !== undefined) {
    brand.sortOrder = Number(req.body.sortOrder || 0);
  }

  if (req.body.isActive !== undefined) {
    brand.isActive = req.body.isActive === 'true' || req.body.isActive === true;
  }

  brand.updatedBy = req.user._id;

  await brand.save();

  return sendResponse(res, 200, 'Brand updated successfully', { brand });
};

const deleteBrand = async (req, res) => {
  const brand = await Brand.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );

  if (!brand) {
    throw new ApiError(404, 'Brand not found');
  }

  return sendResponse(res, 200, 'Brand deleted successfully');
};

module.exports = {
  listBrands,
  createBrand,
  updateBrand,
  deleteBrand,
};

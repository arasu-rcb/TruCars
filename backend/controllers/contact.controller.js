const ContactEnquiry = require('../models/ContactEnquiry');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/apiResponse');
const { getPagination, buildPaginationMeta } = require('../services/query.service');
const { sendMail } = require('../services/email.service');
const { notifyAdmins } = require('../services/notification.service');
const { createAdminLog } = require('../services/admin-log.service');

const createEnquiry = async (req, res) => {
  const enquiry = await ContactEnquiry.create({
    user: req.user?._id || null,
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    message: req.body.message,
    subject: req.body.subject,
  });

  const adminMail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
  const mailResult = adminMail
    ? await sendMail({
        to: adminMail,
        subject: `New enquiry: ${enquiry.subject}`,
        html: `<p><strong>Name:</strong> ${enquiry.name}</p><p><strong>Email:</strong> ${enquiry.email}</p><p><strong>Phone:</strong> ${enquiry.phone}</p><p><strong>Message:</strong> ${enquiry.message}</p>`,
      })
    : { sent: false };

  if (mailResult.sent) {
    enquiry.mailSent = true;
    await enquiry.save();
  }

  await notifyAdmins({
    type: 'enquiry',
    title: 'New contact enquiry',
    message: `${enquiry.name} submitted a contact form`,
    referenceModel: 'ContactEnquiry',
    referenceId: enquiry._id,
  });

  return sendResponse(res, 201, 'Enquiry submitted successfully', {
    enquiry,
  });
};

const listMyEnquiries = async (req, res) => {
  const enquiries = await ContactEnquiry.find({
    user: req.user._id,
    isDeleted: false,
  }).sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Your enquiries fetched successfully', { enquiries });
};

const listEnquiries = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { isDeleted: false };

  if (req.query.status) filter.status = req.query.status;

  const [enquiries, total] = await Promise.all([
    ContactEnquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    ContactEnquiry.countDocuments(filter),
  ]);

  return sendResponse(res, 200, 'Enquiries fetched successfully', {
    enquiries,
    pagination: buildPaginationMeta({ page, limit, total }),
  });
};

const replyToEnquiry = async (req, res) => {
  const enquiry = await ContactEnquiry.findOne({
    _id: req.params.id,
    isDeleted: false,
  });

  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found');
  }

  enquiry.responseNotes = req.body.adminReply || req.body.responseNotes;
  enquiry.status = req.body.status || 'completed';
  if (enquiry.status === 'completed') {
    enquiry.completedAt = new Date();
  }

  await enquiry.save();

  await sendMail({
    to: enquiry.email,
    subject: `Reply to your TruCars enquiry: ${enquiry.subject}`,
    html: `<p>Hello ${enquiry.name},</p><p>${enquiry.responseNotes}</p>`,
  });

  return sendResponse(res, 200, 'Enquiry reply sent successfully', { enquiry });
};

const updateEnquiryStatus = async (req, res) => {
  const enquiry = await ContactEnquiry.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    {
      status: req.body.status,
      responseNotes: req.body.responseNotes,
      completedAt: req.body.status === 'completed' ? new Date() : null,
    },
    { new: true },
  );

  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found');
  }

  await createAdminLog({
    adminId: req.user._id,
    action: 'enquiry_status_updated',
    entityType: 'ContactEnquiry',
    entityId: enquiry._id,
    metadata: { status: enquiry.status },
  });

  return sendResponse(res, 200, 'Enquiry status updated successfully', { enquiry });
};

const deleteEnquiry = async (req, res) => {
  const enquiry = await ContactEnquiry.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );

  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found');
  }

  return sendResponse(res, 200, 'Enquiry deleted successfully');
};

module.exports = {
  createEnquiry,
  listMyEnquiries,
  listEnquiries,
  replyToEnquiry,
  updateEnquiryStatus,
  deleteEnquiry,
};

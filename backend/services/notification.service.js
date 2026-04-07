const Notification = require('../models/Notification');
const User = require('../models/User');

const notifyAdmins = async ({ type, title, message, referenceModel, referenceId }) => {
  try {
    const admins = await User.find({
      role: 'admin',
      isDeleted: false,
      isBlocked: false,
    }).select('_id');

    if (!admins.length) {
      return [];
    }

    return await Notification.insertMany(
      admins.map((admin) => ({
        recipient: admin._id,
        type,
        title,
        message,
        referenceModel,
        referenceId,
      })),
    );
  } catch (error) {
    console.error('Admin notification failed:', error.message);
    return [];
  }
};

module.exports = {
  notifyAdmins,
};

const AdminLog = require('../models/AdminLog');

const createAdminLog = async ({ adminId, action, entityType, entityId, metadata }) => {
  if (!adminId) {
    return null;
  }

  try {
    return await AdminLog.create({
      admin: adminId,
      action,
      entityType,
      entityId,
      metadata,
    });
  } catch (error) {
    console.error('Admin log write failed:', error.message);
    return null;
  }
};

module.exports = {
  createAdminLog,
};

const express = require('express');

const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const carRoutes = require('./car.routes');
const orderRoutes = require('./order.routes');
const sellRequestRoutes = require('./sell-request.routes');
const reviewRoutes = require('./review.routes');
const contactRoutes = require('./contact.routes');
const adminRoutes = require('./admin.routes');
const notificationRoutes = require('./notification.routes');
const rtoRoutes = require('./rto');
const modelRoutes = require('./models');
const brandRoutes = require('./brand.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/cars', carRoutes);
router.use('/orders', orderRoutes);
router.use('/sell-requests', sellRequestRoutes);
router.use('/reviews', reviewRoutes);
router.use('/contacts', contactRoutes);
router.use('/admin', adminRoutes);
router.use('/notifications', notificationRoutes);
router.use('/brands', brandRoutes);

router.use('/listings', sellRequestRoutes);
router.use('/testimonials', reviewRoutes);
router.use('/enquiries', contactRoutes);

router.use('/rto', rtoRoutes);
router.use('/models', modelRoutes);

module.exports = router;

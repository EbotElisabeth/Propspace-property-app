const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createProperty,
  getProperties,
  getMyProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
} = require('../controllers/propertyController');

// Order matters: '/mine' must come before '/:id' to avoid being parsed as an id param
router.get('/mine', protect, getMyProperties);

router.route('/').get(getProperties).post(protect, createProperty);

router
  .route('/:id')
  .get(getPropertyById)
  .put(protect, updateProperty)
  .delete(protect, deleteProperty);

module.exports = router;

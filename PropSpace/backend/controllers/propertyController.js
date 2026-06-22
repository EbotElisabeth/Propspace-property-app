const Property = require('../models/Property');

const PROPERTY_TYPES = ['Apartment', 'House', 'Studio'];

const validatePropertyPayload = (body, { partial = false } = {}) => {
  const errors = [];
  const { title, description, price, city, country, propertyType, images } = body;

  if (!partial || title !== undefined) {
    if (!title || !title.trim()) errors.push('Title is required');
  }
  if (!partial || description !== undefined) {
    if (!description || !description.trim()) errors.push('Description is required');
  }
  if (!partial || price !== undefined) {
    if (price === undefined || price === null || isNaN(price) || Number(price) < 0) {
      errors.push('Price must be a non-negative number');
    }
  }
  if (!partial || city !== undefined) {
    if (!city || !city.trim()) errors.push('City is required');
  }
  if (!partial || country !== undefined) {
    if (!country || !country.trim()) errors.push('Country is required');
  }
  if (!partial || propertyType !== undefined) {
    if (!PROPERTY_TYPES.includes(propertyType)) {
      errors.push(`Property type must be one of: ${PROPERTY_TYPES.join(', ')}`);
    }
  }
  if (images !== undefined && !Array.isArray(images)) {
    errors.push('Images must be an array of URLs');
  }

  return errors;
};

// POST /api/properties (protected)
const createProperty = async (req, res, next) => {
  try {
    const errors = validatePropertyPayload(req.body);
    if (errors.length) return res.status(400).json({ message: 'Invalid payload', errors });

    const { title, description, price, city, country, propertyType, images } = req.body;

    const property = await Property.create({
      title,
      description,
      price,
      city,
      country,
      propertyType,
      images: images || [],
      owner: req.user._id,
    });

    res.status(201).json({ property });
  } catch (err) {
    next(err);
  }
};

// GET /api/properties (public feed, with search/filter by city + price range)
const getProperties = async (req, res, next) => {
  try {
    const { city, minPrice, maxPrice, propertyType, page = 1, limit = 12 } = req.query;

    const filter = {};
    if (city) filter.city = { $regex: city, $options: 'i' };
    if (propertyType && PROPERTY_TYPES.includes(propertyType)) filter.propertyType = propertyType;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .populate('owner', 'username avatarUrl')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Property.countDocuments(filter),
    ]);

    res.status(200).json({
      properties,
      pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) || 1 },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/properties/mine (protected, private feed)
const getMyProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ properties });
  } catch (err) {
    next(err);
  }
};

// GET /api/properties/:id (public)
const getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate(
      'owner',
      'username avatarUrl'
    );
    if (!property) return res.status(404).json({ message: 'Property not found' });
    res.status(200).json({ property });
  } catch (err) {
    next(err);
  }
};

// PUT /api/properties/:id (protected, owner-only)
const updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    // Strict server-side ownership check - never trust the client
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: you do not own this listing' });
    }

    const errors = validatePropertyPayload(req.body, { partial: true });
    if (errors.length) return res.status(400).json({ message: 'Invalid payload', errors });

    const allowedFields = [
      'title',
      'description',
      'price',
      'city',
      'country',
      'propertyType',
      'images',
    ];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) property[field] = req.body[field];
    });

    await property.save();
    res.status(200).json({ property });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/properties/:id (protected, owner-only)
const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: you do not own this listing' });
    }

    await property.deleteOne();
    res.status(200).json({ message: 'Property deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createProperty,
  getProperties,
  getMyProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
};

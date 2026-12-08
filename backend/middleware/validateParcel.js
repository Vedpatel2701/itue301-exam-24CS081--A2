// middleware/validateParcel.js
// Task 3: Validates POST /api/v1/parcels body before any database call

const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must be a non-empty string',
    });
  }

  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    typeof weightKg === 'boolean' ||
    Number.isNaN(Number(weightKg)) ||
    !Number.isFinite(Number(weightKg))
  ) {
    return res.status(400).json({
      success: false,
      message: 'weightKg is required and must be a valid number',
    });
  }

  if (serviceType !== undefined && !ALLOWED_SERVICE_TYPES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: `serviceType must be one of: ${ALLOWED_SERVICE_TYPES.join(', ')}`,
    });
  }

  next();
};

module.exports = validateParcel;

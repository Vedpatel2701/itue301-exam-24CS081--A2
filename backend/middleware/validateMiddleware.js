// middleware/validateMiddleware.js
// Task 3: Input validation middleware — checks required fields before hitting the route handler

// Validate registration input
const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || name.trim().length < 2) {
    return res.status(400).json({ message: 'Name must be at least 2 characters' });
  }

  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please provide a valid email address' });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  next();
};

// Validate login input
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  next();
};

// Validate parcel booking input
const validateParcel = (req, res, next) => {
  const { sender, receiver, weight } = req.body;

  if (!sender || !sender.name || !sender.address || !sender.phone) {
    return res.status(400).json({ message: 'Sender name, address, and phone are required' });
  }

  if (!receiver || !receiver.name || !receiver.address || !receiver.phone) {
    return res.status(400).json({ message: 'Receiver name, address, and phone are required' });
  }

  if (weight === undefined || weight === null || isNaN(Number(weight))) {
    return res.status(400).json({ message: 'Weight is required and must be a number' });
  }

  if (Number(weight) < 0.1 || Number(weight) > 100) {
    return res.status(400).json({ message: 'Weight must be between 0.1 kg and 100 kg' });
  }

  next();
};

// Validate status update input
const validateStatusUpdate = (req, res, next) => {
  const { status } = req.body;
  const allowed = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

  if (!status) {
    return res.status(400).json({ message: 'Status is required' });
  }

  if (!allowed.includes(status)) {
    return res.status(400).json({
      message: `Invalid status. Must be one of: ${allowed.join(', ')}`,
    });
  }

  next();
};

module.exports = { validateRegister, validateLogin, validateParcel, validateStatusUpdate };

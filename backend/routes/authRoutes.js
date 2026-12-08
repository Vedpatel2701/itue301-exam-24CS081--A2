// routes/authRoutes.js
// Task 3: POST /api/v1/auth/register and POST /api/v1/auth/login

const express = require('express');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

const signToken = (customer) => {
  return jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
};

const formatCustomerResponse = (customer) => ({
  id: customer._id,
  name: customer.name,
  email: customer.email,
  phone: customer.phone,
  role: customer.role,
});

// POST /api/v1/auth/register (Public)
// Registers a customer; ignores any role sent by client so role is always 'customer'
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const customer = await Customer.create({
      name,
      email,
      password,
      phone,
      role: 'customer',
    });

    const token = signToken(customer);

    return res.status(201).json({
      success: true,
      token,
      customer: formatCustomerResponse(customer),
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/v1/auth/login (Public)
// Verifies password and issues JWT containing id and role (1h expiry)
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const customer = await Customer.findOne({
      email: String(email).toLowerCase().trim(),
    }).select('+password');

    if (!customer || !(await customer.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = signToken(customer);

    return res.status(200).json({
      success: true,
      token,
      customer: formatCustomerResponse(customer),
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

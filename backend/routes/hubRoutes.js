// routes/hubRoutes.js
// Task 3 & Task 5: GET /api/v1/hubs (cached 60s with X-Cache header) and PATCH /api/v1/hubs/:id (invalidates cache)

const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

const HUBS_CACHE_KEY = 'hubs:all';
const hubCache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

// GET /api/v1/hubs (Public, cached for 60s)
router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/v1/hubs/:id (Agent only)
// Toggles isOperational flag and invalidates the hubs cache
router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

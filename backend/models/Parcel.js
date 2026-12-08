// models/Parcel.js
// Task 4: Parcel Mongoose schema with references, validation, compound index, and charge rule

const mongoose = require('mongoose');

/**
 * Server-side parcel charge rule:
 * charge = 50 + 20 * weightKg; multiply by 1.5 for express; round to nearest rupee.
 */
function calculateParcelCharge(weightKg, serviceType = 'standard') {
  const base = 50 + 20 * Number(weightKg);
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(total);
}

/**
 * Generate a unique tracking ID: SP + timestamp + 4 random digits.
 */
function generateTrackingId() {
  const timestamp = Date.now();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${timestamp}${randomDigits}`;
}

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: [true, 'Tracking ID is required'],
      unique: true,
      trim: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required'],
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: [true, 'Origin hub ID is required'],
    },
    destinationCity: {
      type: String,
      required: [true, 'Destination city is required'],
      trim: true,
    },
    weightKg: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [0.1, 'Weight must be at least 0.1 kg'],
      max: [30, 'Weight cannot exceed 30 kg'],
    },
    serviceType: {
      type: String,
      enum: {
        values: ['standard', 'express'],
        message: 'Service type must be standard or express',
      },
      default: 'standard',
    },
    charge: {
      type: Number,
      required: [true, 'Charge is required'],
      min: [0, 'Charge cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
        message: 'Invalid parcel status',
      },
      default: 'booked',
    },
  },
  { timestamps: true }
);

// Ensure trackingId is populated before Mongoose validation runs
parcelSchema.pre('validate', function () {
  if (!this.trackingId) {
    this.trackingId = generateTrackingId();
  }
});

// Task 4: Compound index on customerId (asc) + createdAt (desc)
parcelSchema.index({ customerId: 1, createdAt: -1 });

parcelSchema.statics.calculateCharge = calculateParcelCharge;
parcelSchema.statics.generateTrackingId = generateTrackingId;

module.exports = mongoose.model('Parcel', parcelSchema);

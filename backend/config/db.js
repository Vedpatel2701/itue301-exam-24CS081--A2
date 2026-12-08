// config/db.js
// Connects to MongoDB using MONGO_URI from .env
// Compatible with both MongoDB Atlas (SRV URI) and local MongoDB

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1); // Exit process on failure
  }
};

module.exports = connectDB;

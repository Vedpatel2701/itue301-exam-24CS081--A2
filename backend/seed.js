// seed.js
// Task 4: Seed at least 3 hubs (including one with isOperational: false) and a default agent account

require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const hubsData = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat Express Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Vadodara North Hub', city: 'Vadodara', pincode: '390001', isOperational: false },
  { name: 'Rajkot Regional Hub', city: 'Rajkot', pincode: '360001', isOperational: true },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    for (const hub of hubsData) {
      await Hub.findOneAndUpdate(
        { name: hub.name },
        { $setOnInsert: hub },
        { upsert: true, new: true, runValidators: true }
      );
    }
    const hubCount = await Hub.countDocuments();
    console.log(`Hubs ready in DB: ${hubCount}`);

    // Ensure at least one agent exists for agent-role testing (Task 3 hint)
    const agentEmail = 'agent@swiftparcel.com';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: agentEmail,
        password: 'password123',
        phone: '9876543210',
        role: 'agent',
      });
      console.log(`Seeded agent account: ${agentEmail} / password123`);
    } else {
      console.log(`Agent account already exists: ${agentEmail}`);
    }

    await mongoose.disconnect();
    console.log('Seeding complete');
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
}

seed();

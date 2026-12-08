// listeners/notificationListener.js
// Task 5: Listens for 'parcel-booked' and simulates a 2-second async SMS notification

const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start [${new Date().toISOString()}] Sending SMS for ${trackingId} -> ${destinationCity} (${email || 'customer'})`
    );

    await delay(2000);

    console.log(
      `[NOTIFY] done  [${new Date().toISOString()}] SMS delivered for ${trackingId} (${email || 'customer'})`
    );
  } catch (error) {
    console.error(`[NOTIFY] error [${new Date().toISOString()}]: ${error.message}`);
  }
});

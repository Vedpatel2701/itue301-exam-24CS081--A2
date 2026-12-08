// events/parcelEvents.js
// Task 5: Custom class extending Node.js EventEmitter; exports a single shared instance

const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;

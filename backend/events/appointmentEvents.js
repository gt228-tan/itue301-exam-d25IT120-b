const EventEmitter = require('events');

/**
 * Custom EventEmitter for appointment lifecycle events.
 */
class AppointmentEvents extends EventEmitter {}

module.exports = new AppointmentEvents();

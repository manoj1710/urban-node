const { rtdb } = require('../firebase');

const EventService = {
  /**
   * Push a structured event to Firebase Realtime Database
   * @param {string} topic - e.g. 'batch_created', 'route_confirmed'
   * @param {Object} data - The payload
   */
  async emit(topic, data) {
    try {
      const eventRef = rtdb.ref(`events/${topic}`);
      const newEventRef = eventRef.push();
      
      const eventPayload = {
        ...data,
        timestamp: new Date().toISOString(),
        eventId: newEventRef.key
      };

      await newEventRef.set(eventPayload);
      console.log(`📡 Event emitted: ${topic}`, eventPayload.eventId);
      return eventPayload;
    } catch (error) {
      console.error(`Event Service Error: Failed to emit to ${topic}`, error.message);
      // We don't throw here to avoid blocking the main flow if logging feels secondary
    }
  }
};

module.exports = EventService;

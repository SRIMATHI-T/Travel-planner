const inMemoryAvailability = new Map();

function availabilityKey(hotelId, checkIn, checkOut) {
  return `${hotelId}|${new Date(checkIn).toISOString().slice(0,10)}|${new Date(checkOut).toISOString().slice(0,10)}`;
}

// Clear stale availability data (older than 24 hours)
function clearStaleAvailability() {
  const now = new Date();
  const keysToDelete = [];
  
  for (const [key, value] of inMemoryAvailability.entries()) {
    if (typeof value === 'object' && value.timestamp) {
      const age = now - new Date(value.timestamp);
      if (age > 24 * 60 * 60 * 1000) { // 24 hours
        keysToDelete.push(key);
      }
    }
  }
  
  keysToDelete.forEach(key => inMemoryAvailability.delete(key));
  console.log(`Cleared ${keysToDelete.length} stale availability entries`);
}

// Clear all availability data (for development/debugging)
function clearAllAvailability() {
  const size = inMemoryAvailability.size;
  inMemoryAvailability.clear();
  console.log(`Cleared all ${size} availability entries`);
  return size;
}

// Log current availability state for debugging
function logAvailabilityState() {
  console.log('Current availability state:', Object.fromEntries(inMemoryAvailability));
}

// Initialize cleanup interval
setInterval(clearStaleAvailability, 60 * 60 * 1000); // Run every hour

module.exports = { 
  inMemoryAvailability, 
  availabilityKey, 
  clearStaleAvailability,
  clearAllAvailability,
  logAvailabilityState
};
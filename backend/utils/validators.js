function isValidFutureDate(d) {
  const date = new Date(d);
  if (isNaN(date.getTime())) return false;
  const today = new Date();
  today.setHours(0,0,0,0);
  return date.getTime() >= today.getTime();
}

function calculateNights(checkIn, checkOut) {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  const ms = outDate.getTime() - inDate.getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

module.exports = { isValidFutureDate, calculateNights };
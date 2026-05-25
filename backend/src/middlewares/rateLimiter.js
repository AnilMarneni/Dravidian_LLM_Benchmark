/**
 * Custom memory-based rate limiting middleware for API protection
 */
const rateLimiter = (limit = 100, windowMs = 15 * 60 * 1000) => {
  const ipRequests = new Map();

  // Periodic cleanup of expired IPs to prevent memory leaks
  setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of ipRequests.entries()) {
      const validTimestamps = timestamps.filter(time => now - time < windowMs);
      if (validTimestamps.length === 0) {
        ipRequests.delete(ip);
      } else {
        ipRequests.set(ip, validTimestamps);
      }
    }
  }, 10 * 60 * 1000).unref(); // Use unref() so the interval doesn't keep the process alive

  return (req, res, next) => {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip;
    const now = Date.now();

    if (!ipRequests.has(ip)) {
      ipRequests.set(ip, []);
    }

    const timestamps = ipRequests.get(ip).filter(time => now - time < windowMs);
    timestamps.push(now);
    ipRequests.set(ip, timestamps);

    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', limit);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, limit - timestamps.length));

    if (timestamps.length > limit) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests from this client IP address. Please try again later.'
      });
    }
    next();
  };
};

module.exports = rateLimiter;

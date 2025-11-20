const LoginEvent = require('../models/LoginEvent');

// usage: loginEventLogger('user' | 'admin', provider?)
module.exports = function loginEventLogger(role = 'user', provider = 'password') {
  return function (req, res, next) {
    const start = Date.now();
    const ua = req.headers['user-agent'];
    const ip = req.ip || req.connection?.remoteAddress;

    res.on('finish', async () => {
      try {
        // Log only successful logins (2xx)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const email = req.body?.email;
          let userId;
          if (role === 'user' && res.locals?.userId) {
            userId = res.locals.userId;
          }
          await LoginEvent.create({ userId, role, email, provider, success: true, ip, userAgent: ua });
        }
      } catch (e) {
        // swallow errors; analytics must never break login
      }
    });

    next();
  };
};

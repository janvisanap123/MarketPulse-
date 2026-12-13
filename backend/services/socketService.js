const { Server } = require('socket.io');
const { env } = require('../config/env');
const User = require('../models/User');
const { TOKEN_COOKIE_NAME, verifyAccessToken } = require('../utils/tokenUtils');

let ioInstance = null;

const parseCookieHeader = (cookieHeader = '') => {
  const cookies = {};
  if (!cookieHeader) {
    return cookies;
  }

  cookieHeader.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      const key = pair.slice(0, idx).trim();
      const val = pair.slice(idx + 1).trim();
      cookies[key] = decodeURIComponent(val);
    }
  });

  return cookies;
};

const extractSocketToken = (socket) => {
  if (socket.handshake.auth?.token) {
    return String(socket.handshake.auth.token).replace(/^Bearer\s+/i, '').trim();
  }

  const authHeader = socket.handshake.headers?.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  const cookies = parseCookieHeader(socket.handshake.headers?.cookie || '');
  return cookies[TOKEN_COOKIE_NAME] || null;
};

const initSocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.clientOrigins,
      credentials: true,
    },
  });

  ioInstance.use(async (socket, next) => {
    try {
      const token = extractSocketToken(socket);
      if (!token) {
        return next(new Error('Unauthorized: Authentication token required.'));
      }

      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.sub);

      if (!user || !user.isActive || (user.tokenVersion || 0) !== (decoded.tokenVersion || 0)) {
        return next(new Error('Unauthorized: Invalid or revoked session.'));
      }

      socket.user = {
        id: String(user._id),
        role: user.role,
        name: user.name,
      };
      return next();
    } catch (_err) {
      return next(new Error('Unauthorized: Invalid or expired token.'));
    }
  });

  ioInstance.on('connection', (socket) => {
    const userRoom = `user:${socket.user.id}`;
    const roleRoom = `role:${socket.user.role}`;

    socket.join(userRoom);
    socket.join(roleRoom);

    socket.emit('socket:connected', {
      userId: socket.user.id,
      role: socket.user.role,
    });
  });

  return ioInstance;
};

const getIO = () => ioInstance;

const emitToUser = (userId, eventName, payload) => {
  if (!ioInstance || !userId) {
    return;
  }
  ioInstance.to(`user:${String(userId)}`).emit(eventName, payload);
};

const emitToRole = (role, eventName, payload) => {
  if (!ioInstance || !role) {
    return;
  }
  ioInstance.to(`role:${role}`).emit(eventName, payload);
};

module.exports = {
  initSocket,
  getIO,
  emitToUser,
  emitToRole,
  extractSocketToken,
};

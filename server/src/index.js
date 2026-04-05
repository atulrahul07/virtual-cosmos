require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors({ origin: '*' }));
app.use(express.json());

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/virtual-cosmos';
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// Session Schema
const sessionSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  username: { type: String, required: true },
  avatarColor: { type: String, required: true },
  avatarEmoji: { type: String, required: true },
  position: {
    x: { type: Number, default: 400 },
    y: { type: Number, default: 300 },
  },
  lastSeen: { type: Date, default: Date.now },
});

const Session = mongoose.model('Session', sessionSchema);

// In-memory state for real-time (faster than DB queries)
const onlineUsers = new Map(); // socketId -> user data

const AVATAR_COLORS = [
  '#6C63FF', '#FF6584', '#43E97B', '#F7971E',
  '#4FACFE', '#FA709A', '#A18CD1', '#FCCB90',
  '#A1C4FD', '#FD746C', '#96FBC4', '#F6D365',
];

const AVATAR_EMOJIS = ['🚀', '⭐', '🌙', '☄️', '🪐', '🌌', '💫', '🛸', '🔭', '🌠', '🪐', '✨'];

const PROXIMITY_RADIUS = 150;

function getDistance(pos1, pos2) {
  return Math.sqrt(Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2));
}

function getProximityPairs(users) {
  const usersArr = Array.from(users.values());
  const pairs = new Set();
  for (let i = 0; i < usersArr.length; i++) {
    for (let j = i + 1; j < usersArr.length; j++) {
      const dist = getDistance(usersArr[i].position, usersArr[j].position);
      if (dist < PROXIMITY_RADIUS) {
        const pairKey = [usersArr[i].userId, usersArr[j].userId].sort().join('::');
        pairs.add(pairKey);
      }
    }
  }
  return pairs;
}

// Track active proximity connections
const activeConnections = new Set();

function checkProximityChanges() {
  const newPairs = getProximityPairs(onlineUsers);

  // New connections
  for (const pair of newPairs) {
    if (!activeConnections.has(pair)) {
      activeConnections.add(pair);
      const [userId1, userId2] = pair.split('::');
      // Find sockets for these users
      let socket1, socket2, user1, user2;
      for (const [socketId, userData] of onlineUsers) {
        if (userData.userId === userId1) { socket1 = socketId; user1 = userData; }
        if (userData.userId === userId2) { socket2 = socketId; user2 = userData; }
      }
      if (socket1 && socket2) {
        io.to(socket1).emit('proximity:connect', { user: user2, roomId: pair });
        io.to(socket2).emit('proximity:connect', { user: user1, roomId: pair });
      }
    }
  }

  // Disconnected pairs
  for (const pair of activeConnections) {
    if (!newPairs.has(pair)) {
      activeConnections.delete(pair);
      const [userId1, userId2] = pair.split('::');
      let socket1, socket2, user1, user2;
      for (const [socketId, userData] of onlineUsers) {
        if (userData.userId === userId1) { socket1 = socketId; user1 = userData; }
        if (userData.userId === userId2) { socket2 = socketId; user2 = userData; }
      }
      if (socket1 && socket2) {
        io.to(socket1).emit('proximity:disconnect', { userId: userId2, roomId: pair });
        io.to(socket2).emit('proximity:disconnect', { userId: userId1, roomId: pair });
      }
    }
  }
}

// REST endpoints
app.get('/health', (req, res) => {
  res.json({ status: 'ok', users: onlineUsers.size });
});

app.get('/users', (req, res) => {
  res.json({ users: Array.from(onlineUsers.values()) });
});

// Socket.IO
io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  socket.on('user:join', async ({ username }) => {
    const userId = uuidv4();
    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const avatarEmoji = AVATAR_EMOJIS[Math.floor(Math.random() * AVATAR_EMOJIS.length)];
    const position = {
      x: 100 + Math.random() * 700,
      y: 100 + Math.random() * 400,
    };

    const userData = {
      userId,
      socketId: socket.id,
      username,
      avatarColor,
      avatarEmoji,
      position,
    };

    onlineUsers.set(socket.id, userData);

    // Persist to MongoDB
    try {
      await Session.findOneAndUpdate(
        { userId },
        { userId, username, avatarColor, avatarEmoji, position, lastSeen: new Date() },
        { upsert: true, new: true }
      );
    } catch (err) {
      console.error('DB error:', err.message);
    }

    // Send user their own data
    socket.emit('user:joined', { ...userData, proximityRadius: PROXIMITY_RADIUS });

    // Broadcast all current users to the new user
    const otherUsers = Array.from(onlineUsers.values()).filter(u => u.socketId !== socket.id);
    socket.emit('users:current', otherUsers);

    // Broadcast new user to everyone else
    socket.broadcast.emit('user:new', userData);

    console.log(`👤 User joined: ${username} (${userId})`);
  });

  socket.on('user:move', ({ position }) => {
    const user = onlineUsers.get(socket.id);
    if (!user) return;

    user.position = position;
    onlineUsers.set(socket.id, user);

    // Broadcast position to others
    socket.broadcast.emit('user:moved', {
      userId: user.userId,
      position,
    });

    // Check proximity changes
    checkProximityChanges();
  });

  socket.on('chat:message', ({ roomId, message }) => {
    const user = onlineUsers.get(socket.id);
    if (!user) return;

    const [userId1, userId2] = roomId.split('::');
    const targetUserId = userId1 === user.userId ? userId2 : userId1;

    let targetSocket;
    for (const [socketId, userData] of onlineUsers) {
      if (userData.userId === targetUserId) {
        targetSocket = socketId;
        break;
      }
    }

    const msgData = {
      roomId,
      message,
      senderId: user.userId,
      senderName: user.username,
      senderColor: user.avatarColor,
      senderEmoji: user.avatarEmoji,
      timestamp: new Date().toISOString(),
    };

    if (targetSocket) {
      io.to(targetSocket).emit('chat:message', msgData);
    }
    // Echo back to sender
    socket.emit('chat:message', { ...msgData, isSelf: true });
  });

  socket.on('disconnect', () => {
    const user = onlineUsers.get(socket.id);
    if (user) {
      onlineUsers.delete(socket.id);

      // Clean up proximity connections
      for (const pair of activeConnections) {
        if (pair.includes(user.userId)) {
          activeConnections.delete(pair);
          const [userId1, userId2] = pair.split('::');
          const targetUserId = userId1 === user.userId ? userId2 : userId1;
          let targetSocket;
          for (const [socketId, userData] of onlineUsers) {
            if (userData.userId === targetUserId) { targetSocket = socketId; break; }
          }
          if (targetSocket) {
            io.to(targetSocket).emit('proximity:disconnect', { userId: user.userId, roomId: pair });
          }
        }
      }

      socket.broadcast.emit('user:left', { userId: user.userId });
      console.log(`👋 User left: ${user.username}`);
    }
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`🚀 Cosmos Server running on port ${PORT}`);
});
// Keep server awake on Render free tier
const SELF_URL = process.env.RENDER_EXTERNAL_URL;
if (SELF_URL) {
  setInterval(async () => {
    try {
      await fetch(`${SELF_URL}/health`);
      console.log('🏓 Keep-alive ping');
    } catch (e) {}
  }, 14 * 60 * 1000);
}
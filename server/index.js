require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true },
});

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/messages', require('./routes/messages'));
app.get('/', (req, res) => res.send('Chatify Server Running'));

// Track online users: socketId -> { userId, username }
const onlineUsers = new Map();
// Track rooms: userId -> Set of roomNames
const userRooms = new Map();

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return next(new Error('User not found'));
    socket.user = user;
    next();
  } catch {
    next(new Error('Authentication error'));
  }
});

io.on('connection', async (socket) => {
  const user = socket.user;
  onlineUsers.set(socket.id, { userId: user._id.toString(), username: user.username });
  await User.findByIdAndUpdate(user._id, { isOnline: true });
  io.emit('user_online', { userId: user._id.toString(), username: user.username });
  io.emit('online_users', Array.from(onlineUsers.values()));

  // Join a chat room
  socket.on('join_room', async ({ room }) => {
    socket.join(room);
    if (!userRooms.has(socket.id)) userRooms.set(socket.id, new Set());
    userRooms.get(socket.id).add(room);
    socket.to(room).emit('user_joined', { username: user.username, room });
  });

  // Send room message
  socket.on('send_message', async ({ room, text, fileUrl, fileType, fileName }) => {
    try {
      const msg = await Message.create({
        sender: user._id, room, text: text || '', isPrivate: false,
        fileUrl: fileUrl || '', fileType: fileType || '', fileName: fileName || '',
      });
      const populated = await msg.populate('sender', 'username avatar');
      io.to(room).emit('receive_message', populated);
    } catch (err) {
      socket.emit('error', err.message);
    }
  });

  // Send private message
  socket.on('send_private_message', async ({ receiverId, text, fileUrl, fileType, fileName }) => {
    try {
      const msg = await Message.create({
        sender: user._id, receiver: receiverId, isPrivate: true,
        text: text || '', fileUrl: fileUrl || '', fileType: fileType || '', fileName: fileName || '',
      });
      const populated = await msg.populate('sender', 'username avatar');
      // Find receiver's socket
      for (const [sid, u] of onlineUsers) {
        if (u.userId === receiverId) {
          io.to(sid).emit('receive_private_message', populated);
          break;
        }
      }
      socket.emit('receive_private_message', populated);
    } catch (err) {
      socket.emit('error', err.message);
    }
  });

  // Typing indicators
  socket.on('typing', ({ room, isPrivate, receiverId }) => {
    if (isPrivate) {
      for (const [sid, u] of onlineUsers) {
        if (u.userId === receiverId) {
          io.to(sid).emit('user_typing', { username: user.username, isPrivate: true });
          break;
        }
      }
    } else {
      socket.to(room).emit('user_typing', { username: user.username, room });
    }
  });

  socket.on('stop_typing', ({ room, isPrivate, receiverId }) => {
    if (isPrivate) {
      for (const [sid, u] of onlineUsers) {
        if (u.userId === receiverId) {
          io.to(sid).emit('user_stop_typing', { username: user.username });
          break;
        }
      }
    } else {
      socket.to(room).emit('user_stop_typing', { username: user.username, room });
    }
  });

  socket.on('disconnect', async () => {
    onlineUsers.delete(socket.id);
    userRooms.delete(socket.id);
    await User.findByIdAndUpdate(user._id, { isOnline: false, lastSeen: new Date() });
    io.emit('user_offline', { userId: user._id.toString() });
    io.emit('online_users', Array.from(onlineUsers.values()));
  });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    server.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch((err) => console.error('MongoDB connection failed:', err.message));

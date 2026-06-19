# Chatify — Real-Time Chat Application

A full-stack real-time chat app with authentication, private messaging, room-based chat, message history, and file/image sharing.

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | React.js + Tailwind CSS           |
| Backend  | Node.js + Express.js              |
| Realtime | Socket.IO (WebSockets)            |
| Database | MongoDB + Mongoose                |
| Auth     | JWT + bcryptjs                    |
| Files    | Multer (local disk storage)       |

## Features

- ✅ User registration & login (JWT auth)
- ✅ Room-based group chat (general, tech, random, gaming, music)
- ✅ Private 1-on-1 messaging
- ✅ Message history (stored in MongoDB)
- ✅ File & image sharing (up to 10MB)
- ✅ Real-time typing indicators
- ✅ Online/offline user status
- ✅ Responsive dark UI

---

## Prerequisites

Before running, install:

1. **Node.js** (v16 or higher) — https://nodejs.org
2. **MongoDB Community Server** — https://www.mongodb.com/try/download/community
   - Install and start MongoDB service (it runs on port 27017 by default)
   - On Windows: MongoDB usually starts automatically after install

---

## Quick Start (Windows)

### Step 1 — Start MongoDB
Make sure MongoDB is running. You can verify by opening Command Prompt and typing:
```
mongosh
```
If it connects, MongoDB is running. Press Ctrl+C to exit mongosh.

### Step 2 — Start the Backend Server
Double-click `start-server.bat`
OR open Command Prompt in the project folder and run:
```
cd server
npm install
node index.js
```
You should see:
```
MongoDB connected
Server running on port 5000
```

### Step 3 — Start the React Frontend
Open a **new** Command Prompt window and run:
```
cd client
npm install
npm start
```
The browser will open at **http://localhost:3000**

---

## Project Structure

```
chatify/
├── server/
│   ├── models/
│   │   ├── User.js          # User schema (auth)
│   │   └── Message.js       # Message schema
│   ├── routes/
│   │   ├── auth.js          # Register, login, get users
│   │   └── messages.js      # Message history, file upload
│   ├── middleware/
│   │   └── auth.js          # JWT protection middleware
│   ├── uploads/             # Uploaded files stored here
│   ├── .env                 # Environment variables
│   └── index.js             # Main server + Socket.IO
│
├── client/
│   └── src/
│       ├── context/
│       │   ├── AuthContext.js   # Auth state + API calls
│       │   └── SocketContext.js # Socket.IO connection
│       ├── pages/
│       │   ├── LoginPage.js
│       │   ├── RegisterPage.js
│       │   └── ChatPage.js
│       └── components/
│           ├── Sidebar.js       # Rooms + users list
│           ├── ChatWindow.js    # Message thread
│           ├── MessageBubble.js # Individual message
│           ├── MessageInput.js  # Text + file input
│           └── Avatar.js        # User avatar
│
├── start-server.bat   # Windows: start backend
└── start-client.bat   # Windows: start frontend
```

---

## Environment Variables (server/.env)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/chatify
JWT_SECRET=chatify_super_secret_key_2024
CLIENT_URL=http://localhost:3000
```

You can change `JWT_SECRET` to any random string for security.

---

## Common Issues

**MongoDB not connecting?**
- Open Services (Win+R → services.msc) and make sure "MongoDB" service is Running
- Or start it manually: `net start MongoDB` in admin Command Prompt

**Port already in use?**
- Change `PORT=5001` in `server/.env` and update the proxy in `client/package.json`

**npm install fails?**
- Make sure Node.js is installed: `node --version`
- Try deleting `node_modules` folder and running `npm install` again

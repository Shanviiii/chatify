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


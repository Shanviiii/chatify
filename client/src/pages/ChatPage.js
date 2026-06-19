import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';

export default function ChatPage() {
  const [users, setUsers] = useState([]);
  const [activeChat, setActiveChat] = useState(null);

  useEffect(() => {
    axios.get(`${API}/api/auth/users`)
      .then(({ data }) => setUsers(data))
      .catch(() => {});
  }, []);

  const handleSelectRoom = (room) => setActiveChat({ type: 'room', id: room });
  const handleSelectUser = (u) => setActiveChat({ type: 'user', id: u._id, user: u });

  return (
    <div className="flex h-screen overflow-hidden bg-dark">
      <Sidebar
        users={users}
        activeChat={activeChat}
        onSelectRoom={handleSelectRoom}
        onSelectUser={handleSelectUser}
      />
      <ChatWindow activeChat={activeChat} />
    </div>
  );
}

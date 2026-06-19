import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Avatar from './Avatar';
import { FiLogOut, FiHash, FiSearch, FiMessageCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ROOMS = ['general', 'tech', 'random', 'gaming', 'music'];

export default function Sidebar({ users, activeChat, onSelectRoom, onSelectUser }) {
  const { user, logout } = useAuth();
  const { onlineUsers } = useSocket();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('rooms'); // 'rooms' | 'users'

  const isOnline = (userId) => onlineUsers.some((u) => u.userId === userId?.toString());

  const filteredUsers = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  const filteredRooms = ROOMS.filter((r) => r.includes(search.toLowerCase()));

  const handleLogout = () => { logout(); toast.success('Logged out'); };

  return (
    <div className="w-72 flex-shrink-0 bg-dark-card border-r border-dark-border flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 border-b border-dark-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center">
              <FiMessageCircle size={16} />
            </div>
            <span className="font-bold text-lg text-white">Chatify</span>
          </div>
          <button onClick={handleLogout} title="Logout"
            className="text-gray-500 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-dark-input">
            <FiLogOut size={18} />
          </button>
        </div>
        {/* Current user */}
        <div className="flex items-center gap-3 p-2.5 bg-dark-input rounded-xl">
          <Avatar username={user?.username} size="sm" online />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.username}</p>
            <p className="text-xs text-green-400">Online</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 pt-3 pb-2">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
          <input
            type="text" placeholder="Search..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9 py-2 text-xs"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex mx-4 mb-2 bg-dark-input rounded-xl p-1 gap-1">
        {['rooms', 'users'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg capitalize transition-all ${
              tab === t ? 'bg-primary text-white shadow' : 'text-gray-400 hover:text-white'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {tab === 'rooms' ? (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-2">Channels</p>
            {filteredRooms.map((room) => {
              const isActive = activeChat?.type === 'room' && activeChat?.id === room;
              return (
                <button key={room} onClick={() => onSelectRoom(room)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all ${
                    isActive ? 'bg-primary/20 text-white' : 'text-gray-400 hover:bg-dark-input hover:text-white'
                  }`}>
                  <FiHash size={16} className={isActive ? 'text-primary' : ''} />
                  <span className="text-sm font-medium capitalize">{room}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-2">
              Direct Messages
            </p>
            {filteredUsers.length === 0 && (
              <p className="text-xs text-gray-500 text-center py-4">No users found</p>
            )}
            {filteredUsers.map((u) => {
              const online = isOnline(u._id);
              const isActive = activeChat?.type === 'user' && activeChat?.id === u._id;
              return (
                <button key={u._id} onClick={() => onSelectUser(u)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all ${
                    isActive ? 'bg-primary/20' : 'hover:bg-dark-input'
                  }`}>
                  <Avatar username={u.username} size="sm" online={online} />
                  <div className="flex-1 min-w-0 text-left">
                    <p className={`text-sm font-medium truncate ${isActive ? 'text-white' : 'text-gray-300'}`}>
                      {u.username}
                    </p>
                    <p className={`text-xs ${online ? 'text-green-400' : 'text-gray-500'}`}>
                      {online ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

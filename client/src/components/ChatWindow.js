import React, { useEffect, useRef, useState, useCallback } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import Avatar from './Avatar';
import { FiHash, FiUser } from 'react-icons/fi';

export default function ChatWindow({ activeChat }) {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();
  const typingTimer = useRef();

  const isRoom = activeChat?.type === 'room';
  const isOnline = onlineUsers.some((u) => u.userId === activeChat?.user?._id?.toString());

  // Fetch history
  useEffect(() => {
    if (!activeChat) return;
    setMessages([]);
    setLoading(true);
    const url = isRoom
      ? `${API}/api/messages/room/${activeChat.id}`
      : `${API}/api/messages/private/${activeChat.id}`;
    axios.get(url)
      .then(({ data }) => setMessages(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeChat, isRoom]);

  // Join room
  useEffect(() => {
    if (!socket || !isRoom || !activeChat) return;
    socket.emit('join_room', { room: activeChat.id });
  }, [socket, activeChat, isRoom]);

  // Socket listeners
  useEffect(() => {
    if (!socket) return;

    const onRoomMsg = (msg) => {
      if (isRoom && msg.room === activeChat?.id) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    const onPrivateMsg = (msg) => {
      if (!isRoom) {
        const otherId = activeChat?.id;
        const senderId = typeof msg.sender === 'object' ? msg.sender._id : msg.sender;
        if (senderId === otherId || senderId === user._id) {
          setMessages((prev) => [...prev, msg]);
        }
      }
    };
    const onTyping = ({ username, room }) => {
      if ((isRoom && room === activeChat?.id) || !isRoom) {
        if (username !== user.username) {
          setTyping(username);
          clearTimeout(typingTimer.current);
          typingTimer.current = setTimeout(() => setTyping(''), 2000);
        }
      }
    };
    const onStopTyping = () => setTyping('');

    socket.on('receive_message', onRoomMsg);
    socket.on('receive_private_message', onPrivateMsg);
    socket.on('user_typing', onTyping);
    socket.on('user_stop_typing', onStopTyping);

    return () => {
      socket.off('receive_message', onRoomMsg);
      socket.off('receive_private_message', onPrivateMsg);
      socket.off('user_typing', onTyping);
      socket.off('user_stop_typing', onStopTyping);
    };
  }, [socket, activeChat, isRoom, user]);

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(({ text, fileUrl, fileType, fileName }) => {
    if (!socket) return;
    if (isRoom) {
      socket.emit('send_message', { room: activeChat.id, text, fileUrl, fileType, fileName });
    } else {
      socket.emit('send_private_message', { receiverId: activeChat.id, text, fileUrl, fileType, fileName });
    }
  }, [socket, isRoom, activeChat]);

  const handleTyping = useCallback(() => {
    if (!socket) return;
    if (isRoom) socket.emit('typing', { room: activeChat.id });
    else socket.emit('typing', { isPrivate: true, receiverId: activeChat.id });
  }, [socket, isRoom, activeChat]);

  const handleStopTyping = useCallback(() => {
    if (!socket) return;
    if (isRoom) socket.emit('stop_typing', { room: activeChat.id });
    else socket.emit('stop_typing', { isPrivate: true, receiverId: activeChat.id });
  }, [socket, isRoom, activeChat]);

  if (!activeChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-dark text-center p-8">
        <div>
          <div className="w-20 h-20 bg-dark-card rounded-full flex items-center justify-center mx-auto mb-4 border border-dark-border">
            <FiHash size={36} className="text-gray-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-300 mb-2">Select a chat</h3>
          <p className="text-gray-500 text-sm">Choose a room or a user from the sidebar to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-screen bg-dark overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-dark-border bg-dark-card flex-shrink-0">
        {isRoom ? (
          <>
            <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
              <FiHash size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="font-semibold text-white capitalize">{activeChat.id}</h2>
              <p className="text-xs text-gray-400">Public channel</p>
            </div>
          </>
        ) : (
          <>
            <Avatar username={activeChat.user?.username} size="md" online={isOnline} />
            <div>
              <h2 className="font-semibold text-white">{activeChat.user?.username}</h2>
              <p className={`text-xs ${isOnline ? 'text-green-400' : 'text-gray-400'}`}>
                {isOnline ? 'Online' : 'Offline'}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {loading && (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {!loading && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 bg-dark-card rounded-full flex items-center justify-center mb-3 border border-dark-border">
              {isRoom ? <FiHash size={28} className="text-gray-600" /> : <FiUser size={28} className="text-gray-600" />}
            </div>
            <p className="text-gray-400 font-medium mb-1">No messages yet</p>
            <p className="text-gray-600 text-sm">Be the first to say something!</p>
          </div>
        )}
        {messages.map((msg, i) => {
          const senderId = typeof msg.sender === 'object' ? msg.sender._id : msg.sender;
          return (
            <MessageBubble key={msg._id || i} message={msg} isOwn={senderId?.toString() === user._id?.toString()} />
          );
        })}
        {typing && (
          <div className="flex items-center gap-2 text-xs text-gray-400 mt-2 ml-1 animate-pulse">
            <span>{typing} is typing</span>
            <span className="flex gap-1">
              <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <MessageInput onSend={handleSend} onTyping={handleTyping} onStopTyping={handleStopTyping} />
    </div>
  );
}

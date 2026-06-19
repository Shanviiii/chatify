import React from 'react';
import { API } from '../context/AuthContext';
import Avatar from './Avatar';

function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function FilePreview({ fileUrl, fileType, fileName }) {
  const url = fileUrl.startsWith('http') ? fileUrl : `${API}${fileUrl}`;
  if (fileType?.startsWith('image/')) {
    return (
      <a href={url} target="_blank" rel="noreferrer">
        <img src={url} alt={fileName} className="max-w-xs rounded-xl mt-1 cursor-pointer hover:opacity-90 transition-opacity" />
      </a>
    );
  }
  return (
    <a href={url} target="_blank" rel="noreferrer"
      className="flex items-center gap-2 mt-1 bg-dark-input rounded-xl px-3 py-2 text-sm hover:bg-dark-border transition-colors">
      <span className="text-2xl">📎</span>
      <span className="text-primary truncate max-w-[180px]">{fileName || 'Download file'}</span>
    </a>
  );
}

export default function MessageBubble({ message, isOwn }) {
  const sender = message.sender;
  const username = typeof sender === 'object' ? sender.username : sender;

  return (
    <div className={`flex items-end gap-2 mb-3 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isOwn && <Avatar username={username} size="sm" />}
      <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
        {!isOwn && (
          <span className="text-xs text-gray-400 mb-1 ml-1">{username}</span>
        )}
        <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isOwn
            ? 'bg-primary text-white rounded-br-sm'
            : 'bg-dark-input text-gray-100 rounded-bl-sm'
        }`}>
          {message.text && <p className="break-words">{message.text}</p>}
          {message.fileUrl && (
            <FilePreview fileUrl={message.fileUrl} fileType={message.fileType} fileName={message.fileName} />
          )}
        </div>
        <span className="text-xs text-gray-500 mt-1 mx-1">
          {formatTime(message.createdAt)}
        </span>
      </div>
    </div>
  );
}

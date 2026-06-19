import React from 'react';

const colors = [
  'bg-purple-500','bg-blue-500','bg-green-500','bg-yellow-500',
  'bg-red-500','bg-pink-500','bg-indigo-500','bg-teal-500',
];

export default function Avatar({ username = '', size = 'md', online = false }) {
  const idx = username.charCodeAt(0) % colors.length;
  const sizeClass = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-12 h-12 text-base' : 'w-10 h-10 text-sm';
  return (
    <div className="relative flex-shrink-0">
      <div className={`${sizeClass} ${colors[idx]} rounded-full flex items-center justify-center font-bold text-white uppercase`}>
        {username.charAt(0)}
      </div>
      {online && (
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-dark-card" />
      )}
    </div>
  );
}

import React, { useState, useRef } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import { FiSend, FiPaperclip, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function MessageInput({ onSend, onTyping, onStopTyping }) {
  const [text, setText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null); // { name, url, type }
  const [filePayload, setFilePayload] = useState(null);
  const fileRef = useRef();
  const typingTimer = useRef(null);

  const handleTyping = (e) => {
    setText(e.target.value);
    onTyping?.();
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => onStopTyping?.(), 1500);
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast.error('File too large (max 10MB)');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await axios.post(`${API}/api/messages/upload`, formData);
      setFilePayload(data);
      setPreview({ name: file.name, url: data.fileUrl, type: file.type });
    } catch {
      toast.error('File upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const clearFile = () => { setPreview(null); setFilePayload(null); };

  const handleSend = () => {
    if (!text.trim() && !filePayload) return;
    onSend({ text: text.trim(), ...filePayload });
    setText('');
    clearFile();
    onStopTyping?.();
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="p-4 border-t border-dark-border bg-dark-card">
      {/* File preview */}
      {preview && (
        <div className="mb-2 flex items-center gap-2 bg-dark-input rounded-xl px-3 py-2">
          {preview.type?.startsWith('image/') ? (
            <img src={`${API}${preview.url}`} alt="" className="w-10 h-10 rounded-lg object-cover" />
          ) : <span className="text-xl">📎</span>}
          <span className="text-sm text-gray-300 truncate flex-1">{preview.name}</span>
          <button onClick={clearFile} className="text-gray-500 hover:text-white transition-colors">
            <FiX size={16} />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        {/* File button */}
        <button
          onClick={() => fileRef.current.click()}
          disabled={uploading}
          className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl bg-dark-input hover:bg-dark-border text-gray-400 hover:text-white transition-all disabled:opacity-50"
          title="Attach file"
        >
          {uploading ? (
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : <FiPaperclip size={18} />}
        </button>
        <input ref={fileRef} type="file" className="hidden" onChange={handleFile}
          accept="image/*,.pdf,.txt,.mp4,.mp3,.webm" />

        {/* Text input */}
        <textarea
          value={text}
          onChange={handleTyping}
          onKeyDown={handleKey}
          placeholder="Type a message... (Enter to send)"
          rows={1}
          className="flex-1 input-field resize-none min-h-[42px] max-h-32 py-2.5 leading-relaxed"
          style={{ height: 'auto' }}
          onInput={(e) => {
            e.target.style.height = 'auto';
            e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
          }}
        />

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!text.trim() && !filePayload}
          className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl bg-primary hover:bg-primary-dark text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
        >
          <FiSend size={18} />
        </button>
      </div>
    </div>
  );
}

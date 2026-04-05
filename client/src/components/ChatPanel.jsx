import React, { useState, useEffect, useRef } from 'react';

export default function ChatPanel({ activeChat, chatRooms, proximityConnections, myUser, onSend, onClose }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const messages = chatRooms.get(activeChat) || [];
  const connEntry = activeChat
    ? [...proximityConnections.values()].find(c => c.roomId === activeChat)
    : null;
  const otherUser = connEntry?.user;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    const msg = input.trim();
    if (!msg || !activeChat) return;
    onSend(activeChat, msg);
    setInput('');
  };

  if (!activeChat || !otherUser) return null;

  return (
    <div style={styles.panel}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={{
            ...styles.avatarDot,
            background: otherUser.avatarColor,
            boxShadow: `0 0 12px ${otherUser.avatarColor}80`,
          }}>
            {otherUser.avatarEmoji}
          </div>
          <div>
            <div style={styles.headerName}>{otherUser.username}</div>
            <div style={styles.headerStatus}>
              <span style={styles.statusDot} />
              Connected
            </div>
          </div>
        </div>
        <button style={styles.closeBtn} onClick={onClose}>✕</button>
      </div>

      {/* Messages */}
      <div style={styles.messages}>
        {messages.length === 0 && (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>💬</div>
            <p style={styles.emptyText}>You're connected!</p>
            <p style={styles.emptySubtext}>Say hello to {otherUser.username}</p>
          </div>
        )}
        {messages.map((msg, i) => {
          const isSelf = msg.isSelf || msg.senderId === myUser?.userId;
          return (
            <div key={i} style={{ ...styles.msgRow, justifyContent: isSelf ? 'flex-end' : 'flex-start' }}>
              {!isSelf && (
                <div style={{
                  ...styles.msgAvatar,
                  background: msg.senderColor,
                  boxShadow: `0 0 8px ${msg.senderColor}60`,
                }}>
                  {msg.senderEmoji}
                </div>
              )}
              <div style={{
                ...styles.msgBubble,
                ...(isSelf ? styles.msgBubbleSelf : styles.msgBubbleOther),
                borderColor: isSelf ? 'rgba(99,102,241,0.4)' : `${msg.senderColor}40`,
              }}>
                {msg.message}
                <div style={styles.msgTime}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={styles.inputArea}>
        <input
          style={styles.input}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          maxLength={200}
        />
        <button
          style={{
            ...styles.sendBtn,
            background: input.trim() ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(99,102,241,0.2)',
          }}
          onClick={handleSend}
          disabled={!input.trim()}
        >
          ↗
        </button>
      </div>
    </div>
  );
}

const styles = {
  panel: {
    position: 'fixed',
    bottom: '80px',
    right: '20px',
    width: '320px',
    height: '420px',
    background: 'rgba(10, 10, 30, 0.95)',
    border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    backdropFilter: 'blur(20px)',
    boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(99,102,241,0.1)',
    zIndex: 100,
    overflow: 'hidden',
    animation: 'slideUp 0.3s ease',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 16px',
    borderBottom: '1px solid rgba(99,102,241,0.2)',
    background: 'rgba(99,102,241,0.05)',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  avatarDot: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
  },
  headerName: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: '15px',
    fontWeight: '700',
    color: '#e2e8f0',
    letterSpacing: '0.5px',
  },
  headerStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '11px',
    color: '#10b981',
    letterSpacing: '0.5px',
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#10b981',
    boxShadow: '0 0 6px #10b981',
    display: 'inline-block',
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: 'rgba(148,163,184,0.6)',
    cursor: 'pointer',
    fontSize: '14px',
    padding: '4px 8px',
    borderRadius: '6px',
    transition: 'color 0.2s',
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    scrollbarWidth: 'thin',
    scrollbarColor: 'rgba(99,102,241,0.3) transparent',
  },
  emptyState: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '30px 20px',
    textAlign: 'center',
  },
  emptyIcon: { fontSize: '36px', marginBottom: '12px' },
  emptyText: { color: '#a5b4fc', fontSize: '14px', fontWeight: '600', marginBottom: '4px' },
  emptySubtext: { color: 'rgba(148,163,184,0.5)', fontSize: '12px' },
  msgRow: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '6px',
  },
  msgAvatar: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '13px',
    flexShrink: 0,
  },
  msgBubble: {
    maxWidth: '200px',
    padding: '8px 12px',
    borderRadius: '12px',
    border: '1px solid',
    fontSize: '13px',
    lineHeight: '1.4',
    color: '#e2e8f0',
    fontFamily: "'Rajdhani', sans-serif",
    fontWeight: '500',
    wordBreak: 'break-word',
  },
  msgBubbleSelf: {
    background: 'rgba(99,102,241,0.2)',
    borderRadius: '12px 12px 4px 12px',
  },
  msgBubbleOther: {
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '12px 12px 12px 4px',
  },
  msgTime: {
    fontSize: '10px',
    color: 'rgba(148,163,184,0.5)',
    marginTop: '3px',
    textAlign: 'right',
  },
  inputArea: {
    display: 'flex',
    gap: '8px',
    padding: '12px',
    borderTop: '1px solid rgba(99,102,241,0.2)',
    background: 'rgba(0,0,0,0.2)',
  },
  input: {
    flex: 1,
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(99,102,241,0.25)',
    borderRadius: '8px',
    padding: '10px 12px',
    color: '#e2e8f0',
    fontSize: '13px',
    fontFamily: "'Rajdhani', sans-serif",
    outline: 'none',
  },
  sendBtn: {
    width: '38px',
    height: '38px',
    borderRadius: '8px',
    border: 'none',
    color: 'white',
    fontSize: '16px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'background 0.2s',
  },
};

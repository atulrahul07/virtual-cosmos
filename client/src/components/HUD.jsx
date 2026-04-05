import React from 'react';

export default function HUD({ myUser, otherUsers, proximityConnections, activeChat, onOpenChat }) {
  const totalOnline = otherUsers.size + 1;
  const connections = proximityConnections.size;

  return (
    <>
      {/* Top bar */}
      <div style={styles.topBar}>
        <div style={styles.brand}>
          <span style={styles.brandEmoji}>🌌</span>
          <span style={styles.brandText}>VIRTUAL COSMOS</span>
        </div>

        <div style={styles.stats}>
          <div style={styles.statChip}>
            <span style={styles.statDot} />
            <span style={styles.statLabel}>{totalOnline} ONLINE</span>
          </div>
          {connections > 0 && (
            <div style={{ ...styles.statChip, borderColor: 'rgba(16,185,129,0.4)', background: 'rgba(16,185,129,0.1)' }}>
              <span style={{ ...styles.statDot, background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
              <span style={{ ...styles.statLabel, color: '#6ee7b7' }}>{connections} CONNECTED</span>
            </div>
          )}
        </div>

        <div style={styles.myInfo}>
          <div style={{
            ...styles.myAvatar,
            background: myUser?.avatarColor || '#6366f1',
            boxShadow: `0 0 12px ${myUser?.avatarColor || '#6366f1'}80`,
          }}>
            {myUser?.avatarEmoji}
          </div>
          <span style={styles.myName}>{myUser?.username}</span>
        </div>
      </div>

      {/* Controls hint */}
      <div style={styles.controlsHint}>
        <span style={styles.key}>W</span>
        <span style={styles.key}>A</span>
        <span style={styles.key}>S</span>
        <span style={styles.key}>D</span>
        <span style={styles.hintText}>or arrow keys to move</span>
      </div>

      {/* Proximity alert */}
      {connections > 0 && !activeChat && (
        <div style={styles.proximityAlert}>
          {[...proximityConnections.values()].map(conn => (
            <button
              key={conn.roomId}
              style={styles.alertBtn}
              onClick={() => onOpenChat(conn.roomId)}
            >
              <div style={{ ...styles.alertAvatar, background: conn.user.avatarColor }}>
                {conn.user.avatarEmoji}
              </div>
              <div>
                <div style={styles.alertName}>{conn.user.username}</div>
                <div style={styles.alertSub}>Click to chat →</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Connection status - bottom */}
      <div style={styles.bottomBar}>
        <div style={styles.coordInfo}>
          <span style={styles.coordLabel}>COORDS</span>
          <span style={styles.coordValue}>
            {myUser?.position ? `${Math.round(myUser.position.x)}, ${Math.round(myUser.position.y)}` : '—'}
          </span>
        </div>
        <div style={styles.proximity}>
          <span style={styles.coordLabel}>PROXIMITY RADIUS</span>
          <span style={styles.coordValue}>150px</span>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </>
  );
}

const styles = {
  topBar: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    height: '54px',
    background: 'rgba(3,7,18,0.85)',
    borderBottom: '1px solid rgba(99,102,241,0.2)',
    backdropFilter: 'blur(16px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 20px',
    zIndex: 50,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  brandEmoji: { fontSize: '20px' },
  brandText: {
    fontFamily: "'Orbitron', monospace",
    fontSize: '13px',
    fontWeight: '700',
    letterSpacing: '3px',
    background: 'linear-gradient(135deg, #a5b4fc, #818cf8)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  stats: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  statChip: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 12px',
    borderRadius: '20px',
    border: '1px solid rgba(99,102,241,0.3)',
    background: 'rgba(99,102,241,0.08)',
  },
  statDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#6366f1',
    boxShadow: '0 0 6px #6366f1',
    display: 'inline-block',
  },
  statLabel: {
    fontFamily: "'Orbitron', monospace",
    fontSize: '10px',
    letterSpacing: '1.5px',
    color: '#a5b4fc',
  },
  myInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  myAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
  },
  myName: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#e2e8f0',
    letterSpacing: '0.5px',
  },
  controlsHint: {
    position: 'fixed',
    bottom: '20px',
    left: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    zIndex: 50,
    background: 'rgba(3,7,18,0.7)',
    borderRadius: '10px',
    padding: '8px 12px',
    border: '1px solid rgba(99,102,241,0.15)',
    backdropFilter: 'blur(10px)',
  },
  key: {
    background: 'rgba(99,102,241,0.2)',
    border: '1px solid rgba(99,102,241,0.4)',
    borderRadius: '4px',
    padding: '2px 6px',
    fontSize: '11px',
    fontFamily: "'Orbitron', monospace",
    color: '#a5b4fc',
    letterSpacing: '0.5px',
  },
  hintText: {
    fontSize: '11px',
    color: 'rgba(148,163,184,0.5)',
    marginLeft: '4px',
    fontFamily: "'Rajdhani', sans-serif",
    letterSpacing: '0.5px',
  },
  proximityAlert: {
    position: 'fixed',
    bottom: '80px',
    right: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    zIndex: 60,
    animation: 'fadeIn 0.3s ease',
  },
  alertBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: 'rgba(10,10,30,0.9)',
    border: '1px solid rgba(16,185,129,0.4)',
    borderRadius: '12px',
    padding: '12px 16px',
    cursor: 'pointer',
    backdropFilter: 'blur(12px)',
    boxShadow: '0 0 20px rgba(16,185,129,0.15)',
    color: 'white',
    transition: 'transform 0.15s',
  },
  alertAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
  },
  alertName: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: '14px',
    fontWeight: '700',
    color: '#e2e8f0',
    letterSpacing: '0.5px',
  },
  alertSub: {
    fontSize: '11px',
    color: '#6ee7b7',
    letterSpacing: '0.5px',
    fontFamily: "'Rajdhani', sans-serif",
  },
  bottomBar: {
    position: 'fixed',
    bottom: 0,
    right: '20px',
    display: 'flex',
    gap: '20px',
    padding: '8px 16px',
    background: 'rgba(3,7,18,0.7)',
    borderRadius: '10px 10px 0 0',
    borderTop: '1px solid rgba(99,102,241,0.15)',
    backdropFilter: 'blur(10px)',
    zIndex: 50,
  },
  coordInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  coordLabel: {
    fontFamily: "'Orbitron', monospace",
    fontSize: '9px',
    letterSpacing: '1.5px',
    color: 'rgba(99,102,241,0.6)',
  },
  coordValue: {
    fontFamily: "'Orbitron', monospace",
    fontSize: '10px',
    color: 'rgba(165,180,252,0.7)',
    letterSpacing: '1px',
  },
  proximity: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
};

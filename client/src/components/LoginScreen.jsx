import React, { useState, useEffect } from 'react';

export default function LoginScreen({ onJoin }) {
  const [username, setUsername] = useState('');
  const [stars, setStars] = useState([]);

  useEffect(() => {
    const s = Array.from({ length: 120 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2.5 + 0.5,
      delay: Math.random() * 4,
      duration: 2 + Math.random() * 3,
    }));
    setStars(s);
  }, []);

  const handleSubmit = () => {
    const name = username.trim();
    if (name.length < 2) return;
    onJoin(name);
  };

  return (
    <div style={styles.container}>
      {/* Starfield */}
      <svg style={styles.starfield} viewBox="0 0 100 100" preserveAspectRatio="none">
        {stars.map(star => (
          <circle
            key={star.id}
            cx={star.x}
            cy={star.y}
            r={star.size * 0.15}
            fill="white"
            opacity={0.6 + Math.random() * 0.4}
          >
            <animate
              attributeName="opacity"
              values={`${0.2 + Math.random() * 0.3};1;${0.2 + Math.random() * 0.3}`}
              dur={`${star.duration}s`}
              begin={`${star.delay}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))}
      </svg>

      {/* Nebula orbs */}
      <div style={{ ...styles.orb, width: 500, height: 500, top: '-100px', left: '-100px', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)' }} />
      <div style={{ ...styles.orb, width: 400, height: 400, bottom: '-50px', right: '-50px', background: 'radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 70%)' }} />
      <div style={{ ...styles.orb, width: 300, height: 300, top: '40%', left: '60%', background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)' }} />

      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logoArea}>
          <div style={styles.logoRing}>
            <span style={styles.logoEmoji}>🌌</span>
          </div>
          <h1 style={styles.title}>VIRTUAL COSMOS</h1>
          <p style={styles.subtitle}>A proximity-based social universe</p>
        </div>

        {/* Feature pills */}
        <div style={styles.pills}>
          {['🚀 Move freely', '💬 Proximity chat', '🌐 Real-time sync'].map(t => (
            <span key={t} style={styles.pill}>{t}</span>
          ))}
        </div>

        {/* Input */}
        <div style={styles.inputGroup}>
          <label style={styles.label}>YOUR CALLSIGN</label>
          <input
            style={styles.input}
            type="text"
            placeholder="Enter username..."
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            maxLength={20}
            autoFocus
          />
        </div>

        <button
          style={{
            ...styles.button,
            ...(username.trim().length < 2 ? styles.buttonDisabled : {}),
          }}
          onClick={handleSubmit}
          disabled={username.trim().length < 2}
        >
          <span>ENTER THE COSMOS</span>
          <span style={styles.buttonArrow}>→</span>
        </button>

        <p style={styles.hint}>Use WASD or Arrow Keys to navigate</p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    position: 'fixed',
    inset: 0,
    background: 'radial-gradient(ellipse at 20% 50%, #0f0c29 0%, #030712 50%, #0d0221 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Rajdhani', sans-serif",
    overflow: 'hidden',
  },
  starfield: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  },
  orb: {
    position: 'absolute',
    borderRadius: '50%',
    pointerEvents: 'none',
    filter: 'blur(40px)',
  },
  card: {
    position: 'relative',
    zIndex: 10,
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: '24px',
    padding: '48px 52px',
    width: '440px',
    backdropFilter: 'blur(20px)',
    boxShadow: '0 0 80px rgba(99,102,241,0.15), 0 0 0 1px rgba(255,255,255,0.05) inset',
  },
  logoArea: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  logoRing: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    border: '2px solid rgba(99,102,241,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 16px',
    background: 'rgba(99,102,241,0.1)',
    boxShadow: '0 0 30px rgba(99,102,241,0.3)',
  },
  logoEmoji: { fontSize: '36px' },
  title: {
    fontFamily: "'Orbitron', monospace",
    fontSize: '24px',
    fontWeight: '900',
    letterSpacing: '4px',
    background: 'linear-gradient(135deg, #a5b4fc, #818cf8, #c084fc)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    marginBottom: '8px',
  },
  subtitle: {
    color: 'rgba(148,163,184,0.8)',
    fontSize: '14px',
    letterSpacing: '1px',
  },
  pills: {
    display: 'flex',
    gap: '8px',
    justifyContent: 'center',
    marginBottom: '32px',
    flexWrap: 'wrap',
  },
  pill: {
    background: 'rgba(99,102,241,0.1)',
    border: '1px solid rgba(99,102,241,0.25)',
    borderRadius: '20px',
    padding: '4px 12px',
    fontSize: '12px',
    color: 'rgba(196,181,253,0.9)',
    letterSpacing: '0.5px',
  },
  inputGroup: { marginBottom: '16px' },
  label: {
    display: 'block',
    fontSize: '11px',
    letterSpacing: '2px',
    color: 'rgba(99,102,241,0.8)',
    marginBottom: '8px',
    fontFamily: "'Orbitron', monospace",
  },
  input: {
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: '10px',
    padding: '14px 18px',
    color: '#e2e8f0',
    fontSize: '16px',
    fontFamily: "'Rajdhani', sans-serif",
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  },
  button: {
    width: '100%',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    border: 'none',
    borderRadius: '10px',
    padding: '16px',
    color: 'white',
    fontFamily: "'Orbitron', monospace",
    fontSize: '13px',
    fontWeight: '700',
    letterSpacing: '2px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    marginBottom: '20px',
    boxShadow: '0 4px 30px rgba(99,102,241,0.4)',
    transition: 'transform 0.15s, box-shadow 0.15s',
  },
  buttonDisabled: {
    opacity: 0.4,
    cursor: 'not-allowed',
    boxShadow: 'none',
  },
  buttonArrow: { fontSize: '18px' },
  hint: {
    textAlign: 'center',
    fontSize: '12px',
    color: 'rgba(148,163,184,0.5)',
    letterSpacing: '0.5px',
  },
};

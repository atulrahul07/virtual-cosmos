import React, { useState, useCallback, useEffect } from 'react';
import LoginScreen from './components/LoginScreen';
import CosmosCanvas from './components/CosmosCanvas';
import ChatPanel from './components/ChatPanel';
import HUD from './components/HUD';
import { useSocket } from './hooks/useSocket';

export default function App() {
  const [phase, setPhase] = useState('login'); // login | cosmos
  const {
    myUser,
    otherUsers,
    proximityConnections,
    chatRooms,
    activeChat,
    setActiveChat,
    joinCosmos,
    moveUser,
    sendMessage,
  } = useSocket();

  const handleJoin = useCallback((username) => {
    joinCosmos(username);
    setPhase('cosmos');
  }, [joinCosmos]);

  const handleMove = useCallback((pos) => {
    moveUser(pos);
  }, [moveUser]);

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#030712' }}>
      {phase === 'login' && <LoginScreen onJoin={handleJoin} />}

      {phase === 'cosmos' && myUser && (
        <>
          <CosmosCanvas
            myUser={myUser}
            otherUsers={otherUsers}
            proximityConnections={proximityConnections}
            onMove={handleMove}
          />
          <HUD
            myUser={myUser}
            otherUsers={otherUsers}
            proximityConnections={proximityConnections}
            activeChat={activeChat}
            onOpenChat={(roomId) => setActiveChat(roomId)}
          />
          {activeChat && (
            <ChatPanel
              activeChat={activeChat}
              chatRooms={chatRooms}
              proximityConnections={proximityConnections}
              myUser={myUser}
              onSend={sendMessage}
              onClose={() => setActiveChat(null)}
            />
          )}
        </>
      )}

      {phase === 'cosmos' && !myUser && (
        <div style={{
          position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: '16px', color: 'rgba(165,180,252,0.8)',
          fontFamily: "'Orbitron', monospace", fontSize: '14px', letterSpacing: '2px',
        }}>
          <div style={{ fontSize: '40px', animation: 'spin 2s linear infinite' }}>🌌</div>
          <div>ENTERING COSMOS...</div>
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </div>
      )}
    </div>
  );
}

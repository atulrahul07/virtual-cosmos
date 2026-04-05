import { useEffect, useRef, useState, useCallback } from 'react';
import socket from '../utils/socket';

export function useSocket() {
  const [connected, setConnected] = useState(false);
  const [myUser, setMyUser] = useState(null);
  const [otherUsers, setOtherUsers] = useState(new Map());
  const [proximityConnections, setProximityConnections] = useState(new Map()); // userId -> { user, roomId }
  const [chatRooms, setChatRooms] = useState(new Map()); // roomId -> messages[]
  const [activeChat, setActiveChat] = useState(null);

  useEffect(() => {
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('user:joined', (userData) => {
      setMyUser(userData);
    });

    socket.on('users:current', (users) => {
      setOtherUsers(new Map(users.map(u => [u.userId, u])));
    });

    socket.on('user:new', (user) => {
      setOtherUsers(prev => new Map(prev).set(user.userId, user));
    });

    socket.on('user:moved', ({ userId, position }) => {
      setOtherUsers(prev => {
        const next = new Map(prev);
        const user = next.get(userId);
        if (user) next.set(userId, { ...user, position });
        return next;
      });
    });

    socket.on('user:left', ({ userId }) => {
      setOtherUsers(prev => {
        const next = new Map(prev);
        next.delete(userId);
        return next;
      });
      setProximityConnections(prev => {
        const next = new Map(prev);
        next.delete(userId);
        return next;
      });
    });

    socket.on('proximity:connect', ({ user, roomId }) => {
      setProximityConnections(prev => new Map(prev).set(user.userId, { user, roomId }));
      setChatRooms(prev => {
        if (!prev.has(roomId)) return new Map(prev).set(roomId, []);
        return prev;
      });
      setActiveChat(roomId);
    });

    socket.on('proximity:disconnect', ({ userId, roomId }) => {
      setProximityConnections(prev => {
        const next = new Map(prev);
        next.delete(userId);
        return next;
      });
      setActiveChat(prev => prev === roomId ? null : prev);
    });

    socket.on('chat:message', (msgData) => {
      setChatRooms(prev => {
        const next = new Map(prev);
        const msgs = next.get(msgData.roomId) || [];
        next.set(msgData.roomId, [...msgs, msgData]);
        return next;
      });
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('user:joined');
      socket.off('users:current');
      socket.off('user:new');
      socket.off('user:moved');
      socket.off('user:left');
      socket.off('proximity:connect');
      socket.off('proximity:disconnect');
      socket.off('chat:message');
    };
  }, []);

  const joinCosmos = useCallback((username) => {
    socket.connect();
    socket.emit('user:join', { username });
  }, []);

  const moveUser = useCallback((position) => {
    socket.emit('user:move', { position });
  }, []);

  const sendMessage = useCallback((roomId, message) => {
    socket.emit('chat:message', { roomId, message });
  }, []);

  return {
    connected,
    myUser,
    otherUsers,
    proximityConnections,
    chatRooms,
    activeChat,
    setActiveChat,
    joinCosmos,
    moveUser,
    sendMessage,
  };
}

import React, { useEffect, useRef, useCallback } from 'react';
import * as PIXI from 'pixi.js';

const PROXIMITY_RADIUS = 150;
const SPEED = 4;
const WORLD_WIDTH = 2400;
const WORLD_HEIGHT = 1600;

export default function CosmosCanvas({ myUser, otherUsers, proximityConnections, onMove }) {
  const containerRef = useRef(null);
  const appRef = useRef(null);
  const spriteMapRef = useRef(new Map()); // userId -> container
  const myContainerRef = useRef(null);
  const keysRef = useRef({});
  const myPosRef = useRef({ x: myUser?.position?.x || 400, y: myUser?.position?.y || 300 });
  const viewportRef = useRef({ x: 0, y: 0 });
  const starsRef = useRef([]);
  const gridRef = useRef(null);
  const particlesRef = useRef([]);

  const emitMove = useCallback((pos) => {
    onMove(pos);
  }, [onMove]);

  useEffect(() => {
    if (!containerRef.current || !myUser) return;

    const app = new PIXI.Application({
      width: containerRef.current.offsetWidth,
      height: containerRef.current.offsetHeight,
      backgroundColor: 0x030712,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    containerRef.current.appendChild(app.view);
    appRef.current = app;

    // === WORLD CONTAINER ===
    const world = new PIXI.Container();
    app.stage.addChild(world);

    // === GRID ===
    const grid = new PIXI.Graphics();
    gridRef.current = grid;
    world.addChild(grid);

    const drawGrid = () => {
      grid.clear();
      grid.lineStyle(0.5, 0x1e2a4a, 0.4);
      const cellSize = 80;
      for (let x = 0; x <= WORLD_WIDTH; x += cellSize) {
        grid.moveTo(x, 0);
        grid.lineTo(x, WORLD_HEIGHT);
      }
      for (let y = 0; y <= WORLD_HEIGHT; y += cellSize) {
        grid.moveTo(0, y);
        grid.lineTo(WORLD_WIDTH, y);
      }
      // World border
      grid.lineStyle(1.5, 0x4f46e5, 0.6);
      grid.drawRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    };
    drawGrid();

    // === STARS ===
    const starContainer = new PIXI.Container();
    world.addChild(starContainer);
    for (let i = 0; i < 200; i++) {
      const star = new PIXI.Graphics();
      const size = Math.random() * 2 + 0.5;
      star.beginFill(0xffffff, 0.3 + Math.random() * 0.5);
      star.drawCircle(0, 0, size);
      star.endFill();
      star.x = Math.random() * WORLD_WIDTH;
      star.y = Math.random() * WORLD_HEIGHT;
      star._twinkleOffset = Math.random() * Math.PI * 2;
      star._twinkleSpeed = 0.02 + Math.random() * 0.03;
      starContainer.addChild(star);
      starsRef.current.push(star);
    }

    // === NEBULA BLOBS ===
    const nebulaContainer = new PIXI.Container();
    world.addChild(nebulaContainer);
    const nebulaColors = [0x4f46e5, 0x7c3aed, 0x0891b2, 0x059669];
    for (let i = 0; i < 6; i++) {
      const g = new PIXI.Graphics();
      const color = nebulaColors[Math.floor(Math.random() * nebulaColors.length)];
      g.beginFill(color, 0.04);
      g.drawCircle(0, 0, 150 + Math.random() * 200);
      g.endFill();
      g.x = Math.random() * WORLD_WIDTH;
      g.y = Math.random() * WORLD_HEIGHT;
      try { g.filters = [new PIXI.filters.BlurFilter(30)]; } catch(e) {}
      nebulaContainer.addChild(g);
    }

    // === PROXIMITY LAYER ===
    const proximityLayer = new PIXI.Container();
    world.addChild(proximityLayer);

    // === USER LAYER ===
    const userLayer = new PIXI.Container();
    world.addChild(userLayer);

    // === PARTICLES LAYER ===
    const particleLayer = new PIXI.Container();
    world.addChild(particleLayer);

    // Draw a user avatar
    const createUserSprite = (userData, isSelf = false) => {
      const cont = new PIXI.Container();

      // Proximity ring (only for self)
      if (isSelf) {
        const ring = new PIXI.Graphics();
        ring.lineStyle(1, 0x6366f1, 0.2);
        ring.drawCircle(0, 0, PROXIMITY_RADIUS);
        ring.name = 'ring';
        cont.addChild(ring);

        // Inner glow
        const innerGlow = new PIXI.Graphics();
        innerGlow.beginFill(0x6366f1, 0.04);
        innerGlow.drawCircle(0, 0, PROXIMITY_RADIUS);
        innerGlow.endFill();
        cont.addChild(innerGlow);
      }

      // Shadow
      const shadow = new PIXI.Graphics();
      shadow.beginFill(0x000000, 0.3);
      shadow.drawEllipse(0, 20, 22, 8);
      shadow.endFill();
      cont.addChild(shadow);

      // Body circle
      const body = new PIXI.Graphics();
      const colorInt = parseInt(userData.avatarColor.replace('#', ''), 16);
      body.beginFill(colorInt, 1);
      body.drawCircle(0, 0, isSelf ? 22 : 20);
      body.endFill();
      body.name = 'body';
      cont.addChild(body);

      // Border glow
      const border = new PIXI.Graphics();
      border.lineStyle(isSelf ? 3 : 2, isSelf ? 0xffffff : colorInt, isSelf ? 0.8 : 0.5);
      border.drawCircle(0, 0, isSelf ? 22 : 20);
      border.name = 'border';
      cont.addChild(border);

      // Emoji text
      const style = new PIXI.TextStyle({
        fontSize: isSelf ? 18 : 16,
        align: 'center',
      });
      const emoji = new PIXI.Text(userData.avatarEmoji, style);
      emoji.anchor.set(0.5);
      emoji.y = -1;
      cont.addChild(emoji);

      // Username
      const nameStyle = new PIXI.TextStyle({
        fontFamily: 'Rajdhani, sans-serif',
        fontSize: isSelf ? 13 : 12,
        fill: isSelf ? '#ffffff' : userData.avatarColor,
        fontWeight: isSelf ? '700' : '600',
        letterSpacing: 1,
        dropShadow: true,
        dropShadowColor: '#000000',
        dropShadowBlur: 4,
        dropShadowDistance: 1,
      });
      const nameText = new PIXI.Text(userData.username, nameStyle);
      nameText.anchor.set(0.5);
      nameText.y = isSelf ? 35 : 32;
      nameText.name = 'nameTag';
      cont.addChild(nameText);

      if (isSelf) {
        const youBadge = new PIXI.Graphics();
        youBadge.beginFill(0x6366f1, 0.9);
        youBadge.drawRoundedRect(-16, -38, 32, 16, 8);
        youBadge.endFill();
        const youText = new PIXI.Text('YOU', new PIXI.TextStyle({
          fontFamily: 'Orbitron, monospace',
          fontSize: 8,
          fill: '#ffffff',
          letterSpacing: 1.5,
          fontWeight: '700',
        }));
        youText.anchor.set(0.5);
        youText.y = -30;
        cont.addChild(youBadge);
        cont.addChild(youText);
      }

      return cont;
    };

    // My avatar
    if (myUser) {
      const mySprite = createUserSprite(myUser, true);
      mySprite.x = myPosRef.current.x;
      mySprite.y = myPosRef.current.y;
      userLayer.addChild(mySprite);
      myContainerRef.current = mySprite;
    }

    // Other users
    const addOtherUser = (userData) => {
      if (spriteMapRef.current.has(userData.userId)) return;
      const sprite = createUserSprite(userData, false);
      sprite.x = userData.position.x;
      sprite.y = userData.position.y;
      userLayer.addChild(sprite);
      spriteMapRef.current.set(userData.userId, sprite);
    };

    for (const user of otherUsers.values()) {
      addOtherUser(user);
    }

    // === CONNECTION LINES ===
    const connLines = new PIXI.Graphics();
    proximityLayer.addChild(connLines);

    // === KEYBOARD HANDLING ===
    const onKeyDown = (e) => {
      keysRef.current[e.key.toLowerCase()] = true;
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e) => {
      keysRef.current[e.key.toLowerCase()] = false;
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let lastEmit = 0;

    // === GAME LOOP ===
    app.ticker.add((delta) => {
      const k = keysRef.current;
      let dx = 0, dy = 0;

      if (k['w'] || k['arrowup'] || k['ArrowUp']) dy -= SPEED * delta;
      if (k['s'] || k['arrowdown'] || k['ArrowDown']) dy += SPEED * delta;
      if (k['a'] || k['arrowleft'] || k['ArrowLeft']) dx -= SPEED * delta;
      if (k['d'] || k['arrowright'] || k['ArrowRight']) dx += SPEED * delta;

      // Normalize diagonal
      if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }

      if (dx !== 0 || dy !== 0) {
        myPosRef.current.x = Math.max(30, Math.min(WORLD_WIDTH - 30, myPosRef.current.x + dx));
        myPosRef.current.y = Math.max(30, Math.min(WORLD_HEIGHT - 30, myPosRef.current.y + dy));

        if (myContainerRef.current) {
          myContainerRef.current.x = myPosRef.current.x;
          myContainerRef.current.y = myPosRef.current.y;
        }

        // Throttle emit to ~20fps
        lastEmit += delta;
        if (lastEmit > 3) {
          emitMove({ x: Math.round(myPosRef.current.x), y: Math.round(myPosRef.current.y) });
          lastEmit = 0;
        }

        // Spawn movement particles
        if (Math.random() < 0.3) {
          const p = new PIXI.Graphics();
          p.beginFill(0x6366f1, 0.5);
          p.drawCircle(0, 0, 2 + Math.random() * 2);
          p.endFill();
          p.x = myPosRef.current.x + (Math.random() - 0.5) * 20;
          p.y = myPosRef.current.y + (Math.random() - 0.5) * 20;
          p._life = 1;
          p._vx = (Math.random() - 0.5) * 1.5;
          p._vy = (Math.random() - 0.5) * 1.5;
          particleLayer.addChild(p);
          particlesRef.current.push(p);
        }
      }

      // Update particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p._life -= 0.04 * delta;
        p.alpha = p._life;
        p.x += p._vx;
        p.y += p._vy;
        p.scale.set(p._life);
        if (p._life <= 0) {
          particleLayer.removeChild(p);
          particlesRef.current.splice(i, 1);
        }
      }

      // Camera follow
      const screenW = app.screen.width;
      const screenH = app.screen.height;
      const targetX = -(myPosRef.current.x - screenW / 2);
      const targetY = -(myPosRef.current.y - screenH / 2);
      const clampX = Math.min(0, Math.max(screenW - WORLD_WIDTH, targetX));
      const clampY = Math.min(0, Math.max(screenH - WORLD_HEIGHT, targetY));
      world.x += (clampX - world.x) * 0.1;
      world.y += (clampY - world.y) * 0.1;

      // Twinkle stars
      starsRef.current.forEach(star => {
        star._twinkleOffset += star._twinkleSpeed * delta;
        star.alpha = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(star._twinkleOffset));
      });

      // Draw connection lines
      connLines.clear();
      if (myContainerRef.current) {
        for (const [, conn] of proximityConnections) {
          const otherSprite = spriteMapRef.current.get(conn.user.userId);
          if (otherSprite) {
            const colorInt = parseInt(conn.user.avatarColor.replace('#', ''), 16);
            connLines.lineStyle(1.5, colorInt, 0.4);
            connLines.moveTo(myPosRef.current.x, myPosRef.current.y);
            connLines.lineTo(otherSprite.x, otherSprite.y);

            // Pulse dot on line
            const midX = (myPosRef.current.x + otherSprite.x) / 2;
            const midY = (myPosRef.current.y + otherSprite.y) / 2;
            connLines.beginFill(colorInt, 0.8);
            connLines.drawCircle(midX, midY, 4 + 2 * Math.sin(Date.now() * 0.005));
            connLines.endFill();
          }
        }
      }

      // Proximity ring pulse for self
      if (myContainerRef.current) {
        const ring = myContainerRef.current.getChildByName('ring');
        if (ring) {
          ring.alpha = 0.1 + 0.1 * Math.sin(Date.now() * 0.003);
        }
      }
    });

    // Resize handler
    const handleResize = () => {
      if (containerRef.current && appRef.current) {
        appRef.current.renderer.resize(
          containerRef.current.offsetWidth,
          containerRef.current.offsetHeight
        );
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', handleResize);
      app.destroy(true, { children: true });
      appRef.current = null;
      spriteMapRef.current.clear();
      starsRef.current = [];
      particlesRef.current = [];
    };
  }, [myUser]);

  // Sync other users positions
  useEffect(() => {
    const app = appRef.current;
    if (!app) return;

    for (const [userId, userData] of otherUsers) {
      let sprite = spriteMapRef.current.get(userId);
      if (!sprite) {
        // Need to add new user — find userLayer
        const world = app.stage.children[0];
        const userLayer = world?.children?.[4]; // index depends on order of addChild
        if (userLayer) {
          const style = new PIXI.TextStyle({ fontSize: 14 });
          const body = new PIXI.Graphics();
          const colorInt = parseInt(userData.avatarColor.replace('#', ''), 16);
          body.beginFill(colorInt, 1);
          body.drawCircle(0, 0, 20);
          body.endFill();

          const cont = new PIXI.Container();
          const shadow = new PIXI.Graphics();
          shadow.beginFill(0x000000, 0.3);
          shadow.drawEllipse(0, 20, 22, 8);
          shadow.endFill();
          cont.addChild(shadow);
          cont.addChild(body);

          const border = new PIXI.Graphics();
          border.lineStyle(2, colorInt, 0.5);
          border.drawCircle(0, 0, 20);
          cont.addChild(border);

          const emoji = new PIXI.Text(userData.avatarEmoji, style);
          emoji.anchor.set(0.5);
          emoji.y = -1;
          cont.addChild(emoji);

          const nameStyle = new PIXI.TextStyle({
            fontFamily: 'Rajdhani, sans-serif',
            fontSize: 12,
            fill: userData.avatarColor,
            fontWeight: '600',
            dropShadow: true,
            dropShadowColor: '#000000',
            dropShadowBlur: 4,
          });
          const nameText = new PIXI.Text(userData.username, nameStyle);
          nameText.anchor.set(0.5);
          nameText.y = 32;
          cont.addChild(nameText);

          cont.x = userData.position.x;
          cont.y = userData.position.y;
          userLayer.addChild(cont);
          spriteMapRef.current.set(userId, cont);
          sprite = cont;
        }
      }
      if (sprite) {
        // Smooth interpolation
        sprite.x += (userData.position.x - sprite.x) * 0.15;
        sprite.y += (userData.position.y - sprite.y) * 0.15;
      }
    }

    // Remove disconnected
    for (const [userId, sprite] of spriteMapRef.current) {
      if (!otherUsers.has(userId)) {
        sprite.parent?.removeChild(sprite);
        spriteMapRef.current.delete(userId);
      }
    }
  }, [otherUsers]);

  // Fix smooth movement in game loop for other users
  useEffect(() => {
    const app = appRef.current;
    if (!app) return;
    const ticker = () => {
      for (const [userId, sprite] of spriteMapRef.current) {
        const userData = otherUsers.get(userId);
        if (userData) {
          sprite.x += (userData.position.x - sprite.x) * 0.12;
          sprite.y += (userData.position.y - sprite.y) * 0.12;
        }
      }
    };
    app.ticker.add(ticker);
    return () => app.ticker.remove(ticker);
  }, [otherUsers]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        cursor: 'crosshair',
        outline: 'none',
      }}
      tabIndex={0}
    />
  );
}

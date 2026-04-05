# 🌌 Virtual Cosmos

A real-time 2D proximity-based social space. Move around, get close to other users, and chat automatically connects. Move away — it disconnects.

Live link:- https://virtual-cosmos-client.onrender.com

![Tech Stack](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react)
![PixiJS](https://img.shields.io/badge/PixiJS-7-e91e8c?style=flat-square)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-black?style=flat-square&logo=socket.io)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47a248?style=flat-square&logo=mongodb)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ed?style=flat-square&logo=docker)

---

## 📸 Features

| Feature | Description |
|---|---|
| 🚀 **2D Movement** | WASD / Arrow keys, smooth camera follow, particle trails |
| 👥 **Real-time Sync** | All users visible, positions synced via Socket.IO |
| 📡 **Proximity Detection** | 150px radius zone — enter to connect, leave to disconnect |
| 💬 **Auto Chat** | Chat panel appears on connection, disappears on disconnect |
| ✨ **Space UI** | Dark cosmos theme, nebula blobs, twinkling starfield, Orbitron font |

---

## 🛠 Tech Stack

**Frontend**
- React 18 + Vite
- PixiJS 7 (canvas rendering)
- Socket.IO Client
- Google Fonts: Orbitron + Rajdhani

**Backend**
- Node.js + Express
- Socket.IO (WebSocket real-time)
- MongoDB + Mongoose (session storage)

**DevOps**
- Docker + Docker Compose
- Nginx (frontend static serving)

---

## 🗂 Project Structure

```
virtual-cosmos/
├── docker-compose.yml
├── client/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── utils/socket.js
│       ├── hooks/useSocket.js
│       └── components/
│           ├── LoginScreen.jsx    # Entry screen with starfield
│           ├── CosmosCanvas.jsx   # PixiJS canvas world
│           ├── ChatPanel.jsx      # Proximity chat UI
│           └── HUD.jsx            # Heads-up display overlay
└── server/
    ├── Dockerfile
    ├── .env
    └── src/
        └── index.js               # Express + Socket.IO server
```

---

## 🐳 Run with Docker (Recommended)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- Ports `4000`, `5173`, `27017` free on your machine

### Step 1 — Clone / Download the project

```bash
git clone https://github.com/YOUR_USERNAME/virtual-cosmos.git
cd virtual-cosmos
```

### Step 2 — Build and start all services

```bash
docker-compose up --build
```

This command:
1. Pulls MongoDB 7 image
2. Builds the Node.js server image
3. Builds the React/Vite app and serves it via Nginx
4. Wires all services on an internal Docker network

> First build takes ~2–4 minutes. Subsequent starts are instant.

### Step 3 — Open the app

```
http://localhost:5173
```

### Step 4 — Test multiplayer

Open **two browser tabs** (or two different browsers) at `http://localhost:5173`.  
Enter different usernames, and move close to each other — chat will connect automatically.

### Useful Docker commands

```bash
# Start in background (detached)
docker-compose up -d --build

# View logs
docker-compose logs -f

# View logs for a specific service
docker-compose logs -f server
docker-compose logs -f client

# Stop everything
docker-compose down

# Stop and delete volumes (clears MongoDB data)
docker-compose down -v

# Rebuild a single service after code changes
docker-compose up --build server

# Check running containers
docker ps
```

---

## 💻 Run Locally (Without Docker)

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongod`) or a MongoDB Atlas URI

### Backend

```bash
cd server
npm install
# Edit .env if needed (default: mongodb://localhost:27017/virtual-cosmos)
npm run dev
# Server starts at http://localhost:4000
```

### Frontend

```bash
cd client
npm install
npm run dev
# App starts at http://localhost:5173
```

Make sure `VITE_SERVER_URL` in your environment or `vite.config.js` points to `http://localhost:4000`.

---

## 🌐 Free Deployment Options

### Option A — Railway (Easiest, Recommended ⭐)

Railway supports Docker Compose natively and gives you a free tier.

1. Go to [railway.app](https://railway.app) and sign in with GitHub
2. Click **New Project → Deploy from GitHub repo**
3. Select your `virtual-cosmos` repo
4. Railway auto-detects `docker-compose.yml`
5. Add these environment variables in the Railway dashboard:
   ```
   CLIENT_ORIGIN=https://your-railway-client-url.railway.app
   VITE_SERVER_URL=https://your-railway-server-url.railway.app
   ```
6. Click **Deploy**
7. Railway gives you a public URL like `https://virtual-cosmos-server.railway.app`

> Free tier: 500 hours/month, enough for demos and interviews.

---

### Option B — Render (Great free tier)

**Deploy the server:**

1. Go to [render.com](https://render.com) → New → **Web Service**
2. Connect your GitHub repo, set root directory to `server/`
3. Build command: `npm install`
4. Start command: `node src/index.js`
5. Add environment variables:
   ```
   MONGO_URI=<your MongoDB Atlas URI>
   CLIENT_ORIGIN=https://your-frontend.onrender.com
   PORT=10000
   ```

**Deploy the client:**

1. New → **Static Site**
2. Root directory: `client/`
3. Build command: `npm install && npm run build`
4. Publish directory: `dist`
5. Add environment variable:
   ```
   VITE_SERVER_URL=https://your-server.onrender.com
   ```

**MongoDB:** Use [MongoDB Atlas free tier](https://www.mongodb.com/atlas) (M0 cluster, always free).

> ⚠️ Render free tier spins down after 15 min of inactivity — first request may be slow.

---

### Option C — Fly.io (Best performance on free tier)

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Deploy server
cd server
fly launch --name virtual-cosmos-server
fly secrets set MONGO_URI="mongodb+srv://..." CLIENT_ORIGIN="https://virtual-cosmos.fly.dev"
fly deploy

# Deploy client (as static via nginx)
cd ../client
fly launch --name virtual-cosmos-client
fly deploy
```

---

### Option D — Vercel (Frontend) + Railway (Backend)

- Frontend on **Vercel**: Free, instant, global CDN
  - Import GitHub repo → set root to `client/` → Framework: Vite
  - Add env var: `VITE_SERVER_URL=https://your-backend.railway.app`
- Backend on **Railway**: Free tier, Docker support
- MongoDB: **MongoDB Atlas** free M0 cluster

---

## 🔧 Environment Variables Reference

| Variable | Where | Value |
|---|---|---|
| `PORT` | server | `4000` |
| `MONGO_URI` | server | `mongodb://mongo:27017/virtual-cosmos` (Docker) or Atlas URI |
| `CLIENT_ORIGIN` | server | URL of your frontend |
| `VITE_SERVER_URL` | client (build time) | URL of your backend |

---

## 🎮 How to Play

1. Open the app and enter your **callsign** (username)
2. You appear as an **emoji avatar** in the 2D cosmos
3. Use **W A S D** or **Arrow keys** to move
4. Move **within 150px** of another user → chat panel appears
5. Type a message and press **Enter** to send
6. Move **away** → chat disconnects automatically
7. Multiple simultaneous connections are supported

---

## 📡 Socket Events Reference

| Event | Direction | Payload |
|---|---|---|
| `user:join` | client → server | `{ username }` |
| `user:joined` | server → client | full user object |
| `users:current` | server → client | array of online users |
| `user:new` | server → all | new user object |
| `user:move` | client → server | `{ position: {x, y} }` |
| `user:moved` | server → others | `{ userId, position }` |
| `user:left` | server → all | `{ userId }` |
| `proximity:connect` | server → client | `{ user, roomId }` |
| `proximity:disconnect` | server → client | `{ userId, roomId }` |
| `chat:message` | client → server | `{ roomId, message }` |
| `chat:message` | server → client | full message object |

---

## 🤝 Assignment Checklist

- [x] 2D canvas world with PixiJS
- [x] User avatar movement (WASD + Arrow keys)
- [x] Real-time multiplayer position sync
- [x] Proximity detection (150px radius)
- [x] Auto chat connect/disconnect on proximity
- [x] Chat messaging UI
- [x] Socket.IO backend
- [x] MongoDB session storage
- [x] Docker Compose setup
- [x] Clean dark space-themed UI
- [x] Particle effects, starfield, nebula blobs
- [x] Camera follow + world boundary clamp
- [x] Connection lines between nearby users

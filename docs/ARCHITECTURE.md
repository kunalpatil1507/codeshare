# 🏗️ Architecture & Deployment Guide

## System Architecture Overview

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                              Users                                   │
│                  (Web Browser / Desktop Client)                      │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                             │ HTTPS/WSS
                             │
┌────────────────────────────▼────────────────────────────────────────┐
│                         Frontend Layer                               │
│                      (React + Vite)                                 │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ • React Components                                           │   │
│  │ • Yjs Document State                                        │   │
│  │ • Socket.IO Client                                          │   │
│  │ • Monaco Editor                                             │   │
│  │ • State Management (Context API)                            │   │
│  └──────────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                ┌────────────┴───────────────┐
                │                           │
         REST API                    WebSocket (Socket.IO)
                │                           │
┌───────────────▼───────────────────────────▼──────────────────────────┐
│                       Backend Layer                                   │
│                  (Node.js + Express.js)                              │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ • Express Server                                             │   │
│  │ • Socket.IO Server                                          │   │
│  │ • Yjs Document Management                                   │   │
│  │ • Authentication (Passport.js + JWT)                        │   │
│  │ • Business Logic (Controllers)                              │   │
│  │ • Middleware (CORS, Auth, Logging)                          │   │
│  └──────────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
   MongoDB            Cloudinary          Google OAuth
   Database            Cloud Storage      Identity Provider
        │                    │                    │
```

### Data Flow Architecture

#### 1. User Authentication Flow
```
Browser                          Backend                    Google
  │                                │                          │
  ├─ Click "Login with Google" ────→│                          │
  │                                  ├─ Redirect to OAuth ────→│
  │                                  │                          │
  │                         User Auth Dialog                   │
  │                                  │← Auth Grant ────────────┤
  │← Callback + Auth Code ──────────┤                          │
  │                                  ├─ Exchange Code ────────→│
  │                                  │                          │
  │                                  │← Access Token ─────────┤
  │                                  │                          │
  │                                  ├─ Get User Info ────────→│
  │                                  │                          │
  │                                  │← User Profile ────────┤
  │                                  │                          │
  │                                  ├─ Save/Update User ─→ DB │
  │                                  │                          │
  │                                  ├─ Generate JWT Token      │
  │                                  │                          │
  │← Set Cookie + Redirect ────────┤                          │
  │                                                             │
  ✅ User Authenticated & Ready for Collaboration
```

#### 2. Real-Time Collaboration Flow
```
Client A (Editor)          WebSocket                Backend          Client B (Editor)
    │                         │                        │                  │
    ├─ Type Character ───────→│                        │                  │
    │  (Yjs Update)           │                        │                  │
    │                         ├─ Broadcast ───────────→│                  │
    │                         │                        ├─ Send to B ──────→│
    │                         │                        │                  │
    │                         │                        │         Apply Yjs Update
    │                         │                        │                  │
    │◄────── Other's Update ──┤                        │                  │
    │  (Yjs Delta)            │                        │                  │
    │                         │◄─ Acknowledge ────────┤                  │
    │                         │                        │                  │
    │ (Editor Auto-Updates)   │                        │   (Editor Auto-Updates)
    │                         │                        │                  │
    ✅ Synchronized State    ✅ Broadcasting         ✅ Synchronized State
```

#### 3. File Operations Flow
```
User Action              Frontend         Socket.IO          Backend           Database
   │                       │                 │                  │                │
   ├─ Create File ────────→│                 │                  │                │
   │                       ├─ Emit Event ───→│                  │                │
   │                       │                 ├─ Create File ───→│                │
   │                       │                 │                  ├─ Save to DB ──→│
   │                       │                 │◄─ Confirm ────────┤                │
   │                       │◄─ Broadcast ────┤                  │                │
   │                       │  (File Created) │                  │                │
   │                       │                 │                  │                │
   ├─ Upload Content ─────→│                 │                  │                │
   │                       ├─ Emit Event ───→│                  │                │
   │                       │                 ├─ Upload to CDN ──→ Cloudinary     │
   │                       │                 │                  │                │
   │                       │                 │                  ├─ Store URL ───→│
   │                       │◄─ Broadcast ────┤                  │                │
   │                       │  (File Updated) │                  │                │
   │                       │                 │                  │                │
   ✅ File Synced Across Clients
```

---

## Component Architecture

### Frontend Component Hierarchy

```
App
├── Routes
│   ├── LoginPage
│   │   └── SignInForm
│   ├── LandingPage
│   │   ├── CreateRoom
│   │   └── JoinRoom
│   └── MainPage
│       ├── NavBar
│       ├── SlideBar
│       │   ├── ChatBox
│       │   ├── FileUploader
│       │   ├── Users
│       │   └── Clients
│       ├── CodeEditor
│       │   └── Monaco Editor (with Y-Monaco binding)
│       ├── FileTree
│       └── CodeTerminal
└── Context
    └── SocketContext (provides socket to all components)
```

### Backend Service Architecture

```
Express App
├── Middleware Layer
│   ├── CORS Handler
│   ├── JSON Parser
│   ├── Session Manager
│   ├── Cookie Parser
│   └── Authentication Middleware
├── Route Layer
│   ├── /api/auth/* (authRouter)
│   ├── /api/files/* (fileRouter)
│   └── /api/chat/* (chatRouter)
├── Controller Layer
│   ├── authController
│   ├── fileController
│   └── chatController
├── Model Layer
│   ├── User Model
│   ├── Room Model
│   ├── File Model
│   └── Chat Model
└── Socket.IO Layer
    ├── Authentication Handler
    ├── Room Manager
    ├── Document Sync Manager
    └── Event Handlers
```

---

## Technology Decision Rationale

### Why Yjs?
- **CRDT-based**: Automatically resolves conflicts without manual intervention
- **Low-bandwidth**: Sends only deltas, not entire documents
- **Language agnostic**: Works with any editor or framework
- **Battle-tested**: Used by many production collaborative editors

### Why Socket.IO?
- **Fallback support**: Automatically switches to polling if WebSocket unavailable
- **Room management**: Built-in support for grouping connections
- **Acknowledgments**: Reliability guarantees for important operations
- **Broadcasting**: Efficient one-to-many communication

### Why Monaco Editor?
- **Enterprise-grade**: Powers VS Code
- **Rich feature set**: Syntax highlighting, IntelliSense, formatting
- **Y-Monaco binding**: Seamless Yjs integration
- **Performance**: Handles large files efficiently

### Why Cloudinary?
- **Managed service**: No server-side storage infrastructure needed
- **CDN**: Files served from edge locations
- **Scalability**: Handles unlimited uploads
- **Security**: Built-in access controls

---

## Database Schema Relationships

```
User
  ├── has many Rooms (as owner)
  │   └── Room
  │       ├── has many Members (Users)
  │       ├── has many ChatMessages
  │       │   └── ChatMessage
  │       │       └── sent by User
  │       └── has FileStructure
  │           └── File
  │               ├── belongs to Room
  │               ├── created by User
  │               └── parent File (for nesting)
  │
  └── member of many Rooms
```

### Schema Indexes

```javascript
// User indexes
userSchema.index({ googleId: 1 })
userSchema.index({ email: 1 })

// Room indexes
roomSchema.index({ roomId: 1 })
roomSchema.index({ owner: 1 })
roomSchema.index({ 'members._id': 1 })

// File indexes
fileSchema.index({ roomId: 1 })
fileSchema.index({ path: 1 })
fileSchema.index({ parentId: 1 })

// Chat indexes
chatSchema.index({ roomId: 1 })
chatSchema.index({ sentAt: 1 })
```

---

## Deployment Architecture

### Development Environment
```
Local Machine
├── Frontend (npm run dev) → http://localhost:5173
├── Backend (npm start) → http://localhost:3000
└── MongoDB (local) → localhost:27017
```

### Production Environment

#### Option 1: Vercel + Railway

```
┌─────────────────────────────────────────┐
│   Users (CDN Edge Locations)            │
└────────────┬────────────────────────────┘
             │ HTTPS
             │
┌────────────▼────────────────────────────┐
│   Vercel (Frontend)                     │
│  ├─ React App                           │
│  ├─ Static Files CDN                    │
│  └─ Automatic Deployments               │
└────────────┬────────────────────────────┘
             │ HTTPS/WSS
             │
┌────────────▼────────────────────────────┐
│   Railway (Backend)                     │
│  ├─ Node.js Application                 │
│  ├─ Environment Variables               │
│  └─ Auto-Scaling                        │
└────────────┬────────────────────────────┘
             │
      ┌──────┴──────┐
      │             │
   MongoDB      Cloudinary
   (Atlas)      (CDN)
```

#### Option 2: Docker + Kubernetes

```
┌─────────────────────────────────────────┐
│   LoadBalancer (Nginx)                  │
└────────┬──────────────────┬─────────────┘
         │                  │
    ┌────▼─────┐       ┌────▼─────┐
    │ Frontend  │       │ Backend   │
    │ Container │       │ Container │
    │ (Pod)     │       │ (Pod)     │
    └────┬─────┘       └────┬─────┘
         │                  │
    ┌────▼──────────────────▼─────┐
    │   Kubernetes Cluster        │
    │  ├─ Service Discovery       │
    │  ├─ Auto-Scaling            │
    │  └─ Load Distribution       │
    └─────────────────────────────┘
             │
      ┌──────┴──────┐
      │             │
   MongoDB      Cloudinary
```

### Environment Setup Checklist

**Development**
- [ ] Node.js 16+ installed
- [ ] MongoDB running locally
- [ ] .env files configured
- [ ] Google OAuth credentials
- [ ] Cloudinary account

**Production**
- [ ] SSL/TLS certificates
- [ ] MongoDB Atlas cluster
- [ ] Environment variables secured
- [ ] CORS properly configured
- [ ] Cloudinary API credentials
- [ ] Domain DNS configured

---

## Performance Optimization

### Frontend Optimization

1. **Bundle Analysis**
```bash
npm install --save-dev webpack-bundle-analyzer
```

2. **Code Splitting**
```javascript
const MainPage = lazy(() => import('./pages/MainPage'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
```

3. **Image Optimization**
- Use optimized image formats
- Lazy load images with `loading="lazy"`

### Backend Optimization

1. **Database Indexing**
- Index frequently queried fields
- Use compound indexes for common queries

2. **Caching Strategy**
```javascript
const redis = require('redis');
const client = redis.createClient();

// Cache room data
const getCachedRoom = async (roomId) => {
  const cached = await client.get(`room:${roomId}`);
  if (cached) return JSON.parse(cached);
  
  const room = await Room.findById(roomId);
  await client.setEx(`room:${roomId}`, 3600, JSON.stringify(room));
  return room;
};
```

3. **Connection Pooling**
- MongoDB connection pooling (configured in URI)
- Socket.IO connection limits

### Network Optimization

1. **Compression**
```javascript
const compression = require('compression');
app.use(compression());
```

2. **HTTP/2 Push**
- Enabled on modern servers automatically

3. **WebSocket Optimization**
- Batch updates when possible
- Use binary transport for large payloads

---

## Security Considerations

### Authentication & Authorization

```javascript
// JWT Token Validation
const validateToken = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: 'No token' });
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// Room Access Control
const checkRoomAccess = async (req, res, next) => {
  const room = await Room.findById(req.params.roomId);
  if (!room.members.includes(req.user._id)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  next();
};
```

### Data Protection

1. **HTTPS/WSS Only** in production
2. **HttpOnly Cookies** for JWT tokens
3. **CORS** whitelist specific origins
4. **Input Validation** on all endpoints
5. **Rate Limiting** on sensitive endpoints

### Environment Variables

```env
# Never commit these to git
JWT_SECRET=<strong_random_key>
GOOGLE_CLIENT_SECRET=<secret>
CLOUDINARY_API_SECRET=<secret>
MONGODB_URI=<connection_string>
```

---

## Monitoring & Logging

### Backend Logging

```javascript
const logger = (req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
};

app.use(logger);
```

### Error Tracking

```javascript
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection:', reason);
  // Send to error tracking service
});
```

### Performance Monitoring

- Monitor response times
- Track database query performance
- Monitor Socket.IO connection health
- Track file upload/download speeds

---

## Scaling Strategy

### Horizontal Scaling

1. **Load Balancing**
   - Nginx reverse proxy for multiple backend instances
   - Sticky sessions for Socket.IO

2. **Redis Session Store**
```javascript
const RedisStore = require('connect-redis').default;
const { createClient } = require('redis');

const redisClient = createClient();
app.use(session({
  store: new RedisStore({ client: redisClient })
}));
```

3. **Socket.IO Adapter**
```javascript
const { createAdapter } = require('@socket.io/redis-adapter');
const { createClient } = require('redis');

const pubClient = createClient();
const subClient = pubClient.duplicate();

io.adapter(createAdapter(pubClient, subClient));
```

### Vertical Scaling
- Increase server resources (CPU, RAM)
- Optimize database queries
- Implement caching layers

---

## Disaster Recovery

### Backup Strategy

```bash
# MongoDB backup
mongodump --uri "mongodb+srv://user:pass@cluster.mongodb.net/dbname" \
          --out ./backups/$(date +%Y%m%d)

# Automated daily backups
# Set MongoDB Atlas automated backups to daily
```

### High Availability

1. **Database Replication**
   - MongoDB replica set (3+ nodes)
   - Automatic failover

2. **Application Redundancy**
   - Multiple backend instances
   - Load balancer health checks

3. **File Backup**
   - Cloudinary automatic backups
   - Regular exports to secondary storage

---

## Maintenance

### Regular Tasks

- [ ] Update dependencies monthly
- [ ] Review security logs weekly
- [ ] Check database performance weekly
- [ ] Backup database daily
- [ ] Monitor uptime and performance
- [ ] Update SSL certificates before expiry
- [ ] Review access logs for anomalies
- [ ] Test disaster recovery quarterly

### Deployment Checklist

- [ ] All tests passing
- [ ] Code review completed
- [ ] Environment variables verified
- [ ] Database migrations run
- [ ] Cache invalidated
- [ ] Deploy to staging first
- [ ] Smoke tests on production
- [ ] Monitor error rates post-deployment

---

**Last Updated**: January 24, 2026
**Architecture Version**: 1.0.0

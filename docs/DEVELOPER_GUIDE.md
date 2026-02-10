# 👨‍💻 Developer Setup & Contribution Guide

## Quick Start for Developers

### 5-Minute Setup

1. **Prerequisites Check**
```bash
node --version  # Should be v16+
npm --version   # Should be v7+
```

2. **Clone & Install**
```bash
git clone https://github.com/your-username/real-time-code-collaborator.git
cd Real-Time-code-collaborator

# Backend
cd Backend
npm install
cp .env.example .env

# Frontend
cd ../Frontend
npm install
cp .env.example .env
```

3. **Configure Environment**
```bash
# Backend/.env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/rtcc
JWT_SECRET=dev_secret_key
NODE_ENV=development

# Frontend/.env
VITE_BACKEND_URL=http://localhost:3000
```

4. **Run Both Services**
```bash
# Terminal 1: Backend
cd Backend && npm start

# Terminal 2: Frontend
cd Frontend && npm run dev
```

5. **Visit http://localhost:5173**

---

## Project Structure Deep Dive

### Backend Architecture

```
Backend/
├── app.js                    # Express server setup
├── config/
│   ├── db.js                # MongoDB connection
│   ├── passportSetup.js     # OAuth strategy
│   ├── socket.js            # WebSocket events
│   └── upload.js            # Cloudinary config
├── controllers/             # Business logic
│   ├── authController.js
│   ├── chatController.js
│   └── FileController.js
├── models/                  # Mongoose schemas
├── routes/                  # Express routes
└── middleware/              # Auth middleware
```

#### Key Files Explained

**app.js** - Application Entry Point
```javascript
// Initializes Express, Socket.IO, and routes
// Key responsibilities:
// - Setup CORS for frontend
// - Initialize Passport for OAuth
// - Setup Socket.IO server
// - Register API routes
// - Start HTTP server
```

**config/socket.js** - Real-time Event Handler
```javascript
// Manages WebSocket connections
// Key responsibilities:
// - JWT authentication for sockets
// - Room management events
// - Document synchronization
// - Chat message broadcasting
// - User presence tracking
```

**config/db.js** - Database Connection
```javascript
// MongoDB connection setup
// Handles connection pooling and error management
```

**config/passportSetup.js** - OAuth Configuration
```javascript
// Google OAuth 2.0 strategy
// Handles user creation/lookup on login
```

---

### Frontend Architecture

```
Frontend/
├── src/
│   ├── main.jsx              # Entry point
│   ├── App.jsx               # Route definitions
│   ├── components/           # Reusable UI components
│   ├── pages/                # Page components
│   ├── config/               # App configuration
│   ├── context/              # React Context (Socket)
│   └── utils/                # Helper functions
```

#### Key Files Explained

**src/context/socketContext.jsx** - Socket Provider
```javascript
// Wraps entire app with Socket.IO instance
// Provides socket to all components via useSocket()
// Manages socket connection lifecycle
```

**src/pages/MainPage.jsx** - Core Collaboration Page
```javascript
// Main editor interface
// Key responsibilities:
// - Yjs document management
// - File tree operations
// - Editor state management
// - Chat interface
// - User presence
// - Terminal output
```

**src/components/CodeEditor.jsx** - Monaco Editor Wrapper
```javascript
// Monaco Editor integration with Yjs
// Real-time collaborative editing
```

---

## Development Workflows

### Adding a New Feature

#### 1. Create File Structure
```bash
# For new API endpoint
Backend/routes/newFeatureRouter.js
Backend/controllers/newFeatureController.js

# For new component
Frontend/src/components/NewFeature.jsx
Frontend/src/pages/NewFeaturePage.jsx
```

#### 2. Implement Backend

**Backend/routes/newFeatureRouter.js**
```javascript
const express = require('express');
const { newFeatureController } = require('../controllers/newFeatureController');
const router = express.Router();

router.post('/create', newFeatureController.create);
router.get('/list', newFeatureController.list);
router.delete('/:id', newFeatureController.delete);

module.exports = router;
```

**Backend/app.js**
```javascript
app.use('/api/newfeature', require('./routes/newFeatureRouter'));
```

#### 3. Implement Frontend Component

**Frontend/src/components/NewFeature.jsx**
```javascript
import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/socketContext';
import axios from 'axios';

const NewFeature = () => {
  const socket = useSocket();
  const [data, setData] = useState([]);

  useEffect(() => {
    // Fetch data
    axios.get('/api/newfeature/list').then(res => {
      setData(res.data);
    });

    // Listen to socket events
    socket.on('newfeature-update', (update) => {
      setData(prev => [...prev, update]);
    });

    return () => socket.off('newfeature-update');
  }, [socket]);

  return (
    <div className="new-feature">
      {/* Component JSX */}
    </div>
  );
};

export default NewFeature;
```

#### 4. Add Socket Event Handler

**Backend/config/socket.js**
```javascript
socket.on('newfeature-action', async (data) => {
  try {
    // Process action
    const result = await processNewFeature(data);
    
    // Broadcast to room
    io.to(data.roomId).emit('newfeature-update', result);
    
    // Send acknowledgment
    callback({ success: true, data: result });
  } catch (error) {
    callback({ success: false, error: error.message });
  }
});
```

---

## Database Operations

### Adding a New Model

**Backend/models/NewModel.js**
```javascript
const mongoose = require('mongoose');

const newModelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('NewModel', newModelSchema);
```

### Querying Database

```javascript
// Find single document
const user = await User.findById(userId);

// Find with conditions
const rooms = await Room.find({ owner: userId });

// Find with population
const room = await Room.findById(roomId)
  .populate('members', 'displayName email');

// Create document
const newDoc = await Model.create({ name: 'test' });

// Update document
await Model.findByIdAndUpdate(id, { $set: { name: 'updated' } });

// Delete document
await Model.findByIdAndDelete(id);
```

---

## Testing Checklist

### Unit Testing
```bash
# Add test files
Frontend/src/components/__tests__/CodeEditor.test.jsx
Backend/__tests__/controllers/authController.test.js
```

### Integration Testing
- [ ] User can login via Google OAuth
- [ ] User can create a room
- [ ] Multiple users can join same room
- [ ] Real-time editing works across clients
- [ ] Chat messages sync correctly
- [ ] File upload to Cloudinary works
- [ ] Files persist after refresh
- [ ] Users list updates on join/leave

### Manual Testing Checklist
- [ ] Open app in two browser windows
- [ ] Test login in both windows
- [ ] Both users join same room
- [ ] Type in editor - verify sync
- [ ] Send chat message - verify broadcast
- [ ] Create file - verify appears for both
- [ ] Upload file - verify in file list
- [ ] Refresh page - verify state persists

---

## Common Development Tasks

### Debug Mode

**Enable Verbose Logging**
```javascript
// Backend
const DEBUG = process.env.DEBUG === 'true';
if (DEBUG) console.log('[DEBUG]', message);

// Frontend
window.DEBUG = true;
```

### Update Dependencies
```bash
# Backend
cd Backend
npm update
npm install <package-name>@latest

# Frontend
cd Frontend
npm update
npm install <package-name>@latest
```

### Fix Linting Issues
```bash
# Backend (if ESLint configured)
npm run lint -- --fix

# Frontend
npm run lint
```

### Database Reset (Development Only)
```javascript
// Backend - add temporary script
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');

const resetDB = async () => {
  await connectDB();
  await mongoose.connection.dropDatabase();
  console.log('Database reset');
  process.exit(0);
};

// Run: node reset-db.js
```

---

## Performance Optimization

### Frontend Optimization

1. **Code Splitting**
```javascript
// Lazy load pages
const MainPage = lazy(() => import('./pages/MainPage'));
```

2. **Memoization**
```javascript
import { memo } from 'react';
const UserList = memo(({ users }) => {
  return <div>{/* list */}</div>;
});
```

3. **Debounce Socket Events**
```javascript
import { debounce } from 'lodash';
const debouncedUpdate = debounce((data) => {
  socket.emit('update', data);
}, 300);
```

### Backend Optimization

1. **Database Indexing**
```javascript
// Add to schema
userSchema.index({ email: 1 });
roomSchema.index({ roomId: 1 });
```

2. **Query Optimization**
```javascript
// Use select to limit fields
const users = await Room.find()
  .select('name owner members')
  .limit(10);
```

3. **Connection Pooling**
```javascript
// Already configured in MongoDB URI
const MONGODB_URI = 'mongodb://...?maxPoolSize=10&minPoolSize=5';
```

---

## Environment Setup

### IDE Recommendations

**VS Code Extensions**
```
- ES7+ React/Redux/React-Native snippets
- Prettier - Code formatter
- ESLint
- MongoDB for VS Code
- REST Client (for API testing)
- Peacock (for workspace identification)
```

### Git Workflow

```bash
# Feature branch
git checkout -b feature/new-feature
git add .
git commit -m "feat: add new feature"
git push origin feature/new-feature

# Pull request
# -> Review & Merge to main
```

### Commit Message Convention

```
feat: Add new feature
fix: Fix bug description
docs: Update documentation
style: Format code
refactor: Refactor code structure
test: Add tests
chore: Update dependencies
```

---

## Troubleshooting Development Issues

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3000
kill -9 <PID>
```

### Module Not Found
```bash
rm -rf node_modules package-lock.json
npm install
```

### Socket Connection Issues
```javascript
// Check network tab in DevTools
// Check console for connection errors
// Verify backend is running
// Clear browser cache and cookies
```

### Yjs Sync Issues
```javascript
// Force document refresh
const newYdoc = new Y.Doc();
Y.applyUpdate(newYdoc, Y.encodeStateAsUpdate(ydoc));
```

---

## Resources for Developers

- [Express.js Docs](https://expressjs.com)
- [React Docs](https://react.dev)
- [Socket.IO Docs](https://socket.io/docs)
- [MongoDB Docs](https://docs.mongodb.com)
- [Yjs Docs](https://docs.yjs.dev)
- [Monaco Editor Docs](https://github.com/microsoft/monaco-editor)

---

**Last Updated**: January 24, 2026

# ⚡ Quick Reference Guide

## Environment Setup

### Backend .env Template
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/rtcc
JWT_SECRET=your_jwt_secret_key_min_32_chars
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
CLIENT_URL=http://localhost:5173
```

### Frontend .env Template
```env
VITE_BACKEND_URL=http://localhost:3000
```

---

## Startup Commands

```bash
# Backend (Terminal 1)
cd Backend
npm install
npm start
# Runs on http://localhost:3000

# Frontend (Terminal 2)
cd Frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## Project Structure Quick Reference

```
Backend/
├── app.js                    → Express server entry
├── config/socket.js          → WebSocket event handlers
├── config/db.js              → MongoDB connection
├── config/passportSetup.js   → Google OAuth
├── controllers/              → Business logic
├── models/                   → Database schemas
└── routes/                   → API endpoints

Frontend/
├── src/App.jsx               → Route definitions
├── src/pages/MainPage.jsx    → Collaboration editor
├── src/components/           → Reusable components
├── src/context/socketContext → Socket provider
└── src/utils/utils.js        → Helper functions
```

---

## Essential Commands

### Development
```bash
# Start backend
cd Backend && npm start

# Start frontend
cd Frontend && npm run dev

# Build frontend
cd Frontend && npm run build

# Lint frontend
cd Frontend && npm run lint
```

### Database
```bash
# MongoDB shell
mongosh

# List databases
show dbs

# Use database
use rtcc

# See collections
show collections
```

---

## Database Quick Commands

```javascript
// MongoDB Queries in mongosh

// Users
db.users.find()
db.users.findById(id)
db.users.deleteOne({ _id: ObjectId(id) })

// Rooms
db.rooms.find({ owner: ObjectId(userId) })
db.rooms.findOne({ roomId: "room_123" })

// Files
db.files.find({ roomId: ObjectId(roomId) })
db.files.deleteMany({ roomId: ObjectId(roomId) })

// Count documents
db.users.countDocuments()
db.rooms.countDocuments()
```

---

## API Quick Reference

### Authentication
```bash
# Login (returns JWT token in cookie)
GET /api/auth/google

# Check Status
GET /api/auth/login/success

# Logout
GET /api/auth/logout
```

### Files
```bash
# Upload
POST /api/files/upload
FormData: file, roomId, path

# List Files
GET /api/files/room/:roomId

# Download
GET /api/files/:fileId/download

# Delete
DELETE /api/files/:fileId

# Create Folder
POST /api/files/create-folder
{ roomId, folderName, parentPath }
```

### Code Execution
```bash
# Run Python
POST /api/run-python
{ code: "print('hello')" }
```

---

## Socket Events Quick Reference

### Room Events
```javascript
socket.emit('create-room', { roomName, userId })
socket.emit('join-room', { roomId, userId })
socket.emit('leave-room', { roomId, userId })
```

### Chat
```javascript
socket.emit('send-message', { roomId, message, senderId, senderName })
socket.on('receive-message', (data) => {})
```

### Document Sync
```javascript
socket.emit('sync-document', { roomId, update, clientID })
socket.on('document-update', (data) => {})
```

### User Presence
```javascript
socket.emit('request-user-list', { roomId }, (users) => {})
socket.on('user-joined', (data) => {})
socket.on('user-left', (data) => {})
```

---

## Component Props Quick Reference

### CodeEditor
```javascript
<CodeEditor 
  roomId={roomId}
  selectedFile={selectedFile}
  onFileChange={handleFileChange}
/>
```

### FileTree
```javascript
<FileTree
  files={files}
  onFileSelect={handleSelect}
  onFileCreate={handleCreate}
/>
```

### ChatBox
```javascript
<ChatBox
  roomId={roomId}
  messages={messages}
  onSendMessage={handleSend}
/>
```

### FileUploader
```javascript
<FileUploader
  roomId={roomId}
  onUploadComplete={handleComplete}
/>
```

---

## Common Code Snippets

### Initialize Socket
```javascript
import { useSocket } from '../context/socketContext';

const MyComponent = () => {
  const socket = useSocket();
  
  useEffect(() => {
    socket.on('event-name', (data) => {
      // Handle event
    });
    
    return () => socket.off('event-name');
  }, [socket]);
};
```

### Use Yjs Document
```javascript
import * as Y from 'yjs';

const ydoc = new Y.Doc();
const filesMap = ydoc.getMap('files');
const fileText = ydoc.getText('content');
```

### API Call
```javascript
import axios from 'axios';

const uploadFile = async (file, roomId) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('roomId', roomId);
  
  const response = await axios.post('/api/files/upload', formData);
  return response.data;
};
```

### Emit Socket Event
```javascript
socket.emit('send-message', {
  roomId: currentRoomId,
  message: text,
  senderId: userId,
  senderName: userName
});
```

---

## Debugging Tips

### Frontend Debugging
```javascript
// Enable debug logging
window.DEBUG = true;

// Check socket connection
console.log(socket.connected); // true/false

// Monitor socket events
socket.onAny((event, ...args) => {
  console.log(event, args);
});

// Check Yjs state
console.log(Y.encodeStateAsUpdate(ydoc));
```

### Backend Debugging
```bash
# Enable debug logging
DEBUG=true npm start

# Check MongoDB connection
mongosh "mongodb://localhost:27017"

# Monitor Socket.IO connections
console.log('Connected clients:', io.engine.clientsCount);
```

### Network Debugging
1. Open DevTools → Network tab
2. Check WebSocket connections (WS protocol)
3. Check REST API calls
4. Monitor response times
5. Check for errors (red)

---

## Performance Tips

### Frontend
- Use `memo()` to prevent unnecessary re-renders
- Debounce high-frequency events (cursor, typing)
- Lazy load components with `lazy()` and `Suspense`
- Use `useCallback()` for event handlers

### Backend
- Add database indexes for frequently queried fields
- Use connection pooling
- Implement caching with Redis
- Batch database operations

### Network
- Enable gzip compression
- Use CDN for static files
- Minimize payload sizes
- Debounce socket events

---

## Security Checklist

- [ ] Never commit `.env` file
- [ ] Use HTTPS/WSS in production
- [ ] Enable CORS only for trusted origins
- [ ] Validate all user inputs
- [ ] Use HttpOnly cookies for JWT
- [ ] Implement rate limiting
- [ ] Keep dependencies updated
- [ ] Use strong JWT secret
- [ ] Sanitize file uploads
- [ ] Implement proper error handling

---

## Testing Checklist

**Manual Testing**
- [ ] User can login with Google
- [ ] User can create a room
- [ ] User can join a room
- [ ] Real-time editing syncs
- [ ] Chat messages appear
- [ ] Files upload successfully
- [ ] Files can be deleted
- [ ] Page refreshes preserve state
- [ ] Multiple users see updates
- [ ] Voice calls connect

**Browser Testing**
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] Mobile browsers

---

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] No console errors
- [ ] Environment variables set
- [ ] Database connections verified
- [ ] Cloudinary account active
- [ ] Google OAuth verified

### Deployment
- [ ] Frontend deployed to Vercel
- [ ] Backend deployed to Railway/Render
- [ ] Environment variables configured
- [ ] SSL/TLS enabled
- [ ] CORS configured

### Post-Deployment
- [ ] Test login functionality
- [ ] Test real-time editing
- [ ] Monitor error logs
- [ ] Check performance metrics
- [ ] Verify all features working

---

## Troubleshooting Quick Reference

| Issue | Solution |
|-------|----------|
| Port already in use | Kill process: `netstat -ano \| findstr :3000` |
| MongoDB connection fails | Check URI, ensure mongod running |
| WebSocket error | Check CORS, ensure backend running |
| File upload fails | Check Cloudinary credentials |
| Real-time sync not working | Check Socket.IO connection, refresh page |
| Login fails | Clear cookies, check Google OAuth config |
| 404 on API call | Check route path, ensure backend running |
| CORS error | Update CORS origins in app.js |

---

## Useful Links

| Resource | URL |
|----------|-----|
| Live Demo | https://real-time-code-collaborator-one.vercel.app |
| GitHub | https://github.com/your-username/rtcc |
| Yjs Docs | https://docs.yjs.dev |
| Socket.IO | https://socket.io/docs |
| MongoDB | https://docs.mongodb.com |
| Cloudinary | https://cloudinary.com/documentation |
| React | https://react.dev |
| Express | https://expressjs.com |

---

## File Upload Limits

- **Max file size**: 50MB (configurable)
- **Allowed types**: All file types (configurable)
- **Storage**: Cloudinary (unlimited with account)

---

## Performance Targets

- **Page Load**: < 3 seconds
- **API Response**: < 200ms
- **WebSocket Latency**: < 50ms
- **File Upload**: 10MB/second
- **Concurrent Users**: 100+ per room

---

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/feature-name

# Make changes and commit
git add .
git commit -m "feat: add feature"

# Push and create PR
git push origin feature/feature-name

# Pull and test
git pull origin main
npm install
npm test
```

---

## Common Error Messages

| Error | Cause | Fix |
|-------|-------|-----|
| `Authentication error` | Invalid/missing JWT | Login again |
| `Room not found` | Invalid room ID | Create/join valid room |
| `Unauthorized` | Not room member | Join room first |
| `EADDRINUSE` | Port in use | Change port or kill process |
| `MongoDB connection failed` | DB not running | Start MongoDB |
| `CORS error` | Origin not allowed | Add origin to CORS |

---

## Version Information

- **Node.js**: v16+ (tested with v18.x, v20.x)
- **npm**: v7+ (tested with v8.x, v9.x)
- **MongoDB**: v5.0+ (tested with v6.x, v7.x)
- **React**: 18.3.1
- **Express**: 4.21.2
- **Socket.IO**: 4.8.1
- **Yjs**: 13.6.27

---

## Next Steps

1. **New to project?** → Read [DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)
2. **Want to develop?** → Read [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)
3. **Need API details?** → Read [API_REFERENCE.md](./API_REFERENCE.md)
4. **Real-time focus?** → Read [SOCKET_IO_GUIDE.md](./SOCKET_IO_GUIDE.md)
5. **Deployment?** → Read [ARCHITECTURE.md](./ARCHITECTURE.md)

---

**Quick Help**: Ctrl+F to search this document for specific topics!

**Last Updated**: January 24, 2026

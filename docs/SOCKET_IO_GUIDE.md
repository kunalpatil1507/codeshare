# 🔌 Socket.IO Real-Time Communication Guide

## Overview
Socket.IO enables bidirectional communication between frontend and backend, allowing real-time collaboration features like document syncing, chat, and user presence.

---

## Connection Lifecycle

### 1. Establishing Connection

**Frontend** (socket.js):
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000', {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5
});
```

**Backend** (config/socket.js):
```javascript
const { Server } = require('socket.io');
const setupSocket = (server) => {
  const io = new Server(server, {
    cors: { origin: '*' }
  });
  
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
  });
};
```

### 2. Authentication Middleware

```javascript
// Backend middleware
io.use((socket, next) => {
  const token = socket.handshake.headers.cookie;
  if (!token) return next(new Error('Authentication error'));
  
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return next(new Error('Authentication error'));
    socket.user = decoded;
    next();
  });
});
```

---

## Event Categories

### A. Room Management Events

#### Create Room
**Frontend**:
```javascript
socket.emit('create-room', {
  roomName: 'New Project',
  userId: currentUser._id
}, (response) => {
  if (response.success) {
    navigate(`/room/${response.roomId}`);
  }
});
```

**Backend**:
```javascript
socket.on('create-room', async (data, callback) => {
  const room = new Room({
    roomId: generateUniqueId(),
    name: data.roomName,
    owner: data.userId,
    members: [data.userId]
  });
  await room.save();
  callback({ success: true, roomId: room.roomId });
});
```

#### Join Room
**Frontend**:
```javascript
socket.emit('join-room', {
  roomId: roomId,
  userId: currentUser._id
});
```

**Backend**:
```javascript
socket.on('join-room', async (data) => {
  const room = await Room.findOne({ roomId: data.roomId });
  if (!room.members.includes(data.userId)) {
    room.members.push(data.userId);
    await room.save();
  }
  
  socket.join(data.roomId);
  socket.broadcast.to(data.roomId).emit('user-joined', {
    userId: data.userId,
    username: socket.user.displayName
  });
});
```

#### Leave Room
**Frontend**:
```javascript
socket.emit('leave-room', {
  roomId: roomId,
  userId: currentUser._id
});
```

**Backend**:
```javascript
socket.on('leave-room', async (data) => {
  socket.leave(data.roomId);
  
  const room = await Room.findOne({ roomId: data.roomId });
  room.members = room.members.filter(m => m.toString() !== data.userId);
  await room.save();
  
  socket.broadcast.to(data.roomId).emit('user-left', {
    userId: data.userId,
    username: socket.user.displayName
  });
});
```

---

### B. Document Synchronization Events

#### Send Document Update (Yjs)
**Frontend**:
```javascript
// Monitor Yjs document changes
ydoc.on('update', (update, origin) => {
  if (origin !== socket.id) {
    // Only send updates that originated locally
    socket.emit('sync-document', {
      roomId: currentRoomId,
      update: update,
      clientID: socket.id
    });
  }
});
```

**Backend**:
```javascript
socket.on('sync-document', (data) => {
  // Broadcast to all clients in the room except sender
  socket.broadcast.to(data.roomId).emit('document-update', {
    update: data.update,
    clientID: data.clientID,
    senderId: socket.user._id
  });
  
  // Optionally save to database
  saveDocumentSnapshot(data.roomId, data.update);
});
```

#### Receive Document Update
**Frontend**:
```javascript
socket.on('document-update', (data) => {
  // Apply update to local Yjs document
  Y.applyUpdate(ydoc, data.update, data.clientID);
  
  // Monaco editor automatically updates via binding
});
```

#### Request Full Document State
**Frontend** (on room join):
```javascript
socket.emit('request-document-state', {
  roomId: roomId
}, (state) => {
  Y.applyUpdate(ydoc, state);
});
```

**Backend**:
```javascript
socket.on('request-document-state', (data, callback) => {
  const snapshot = getDocumentSnapshot(data.roomId);
  callback(snapshot);
});
```

---

### C. Chat Events

#### Send Message
**Frontend**:
```javascript
const sendMessage = (message) => {
  socket.emit('send-message', {
    roomId: currentRoomId,
    message: message,
    senderId: currentUser._id,
    senderName: currentUser.displayName
  });
};
```

**Backend**:
```javascript
socket.on('send-message', async (data) => {
  const chat = new Chat({
    sender: data.senderId,
    message: data.message,
    sentAt: new Date()
  });
  
  const room = await Room.findOne({ roomId: data.roomId });
  room.chatHistory.push(chat);
  await room.save();
  
  // Broadcast to all clients
  io.to(data.roomId).emit('receive-message', {
    senderId: data.senderId,
    senderName: data.senderName,
    message: data.message,
    sentAt: new Date(),
    userImage: await getUserImage(data.senderId)
  });
});
```

#### Receive Message
**Frontend**:
```javascript
socket.on('receive-message', (data) => {
  setMessages(prev => [...prev, {
    id: Date.now(),
    sender: data.senderName,
    message: data.message,
    time: new Date(data.sentAt),
    userImage: data.userImage
  }]);
});
```

#### Load Chat History
**Frontend** (on room join):
```javascript
socket.emit('request-chat-history', {
  roomId: roomId
}, (messages) => {
  setMessages(messages);
});
```

**Backend**:
```javascript
socket.on('request-chat-history', async (data, callback) => {
  const room = await Room.findOne({ roomId: data.roomId })
    .populate('chatHistory.sender', 'displayName image');
  
  callback(room.chatHistory || []);
});
```

---

### D. File Operations Events

#### File Created
**Frontend**:
```javascript
socket.emit('file-created', {
  roomId: roomId,
  fileName: 'newFile.js',
  filePath: 'src/newFile.js',
  fileType: 'file'
});
```

**Backend**:
```javascript
socket.on('file-created', async (data) => {
  const file = new File({
    name: data.fileName,
    type: data.fileType,
    path: data.filePath,
    roomId: data.roomId,
    createdBy: socket.user._id
  });
  await file.save();
  
  // Update Yjs document
  const filesMap = ydoc.getMap('files');
  filesMap.set(data.filePath, {
    id: file._id,
    name: data.fileName,
    content: ''
  });
  
  // Broadcast to all clients
  socket.broadcast.to(data.roomId).emit('file-created', {
    fileId: file._id,
    fileName: data.fileName,
    filePath: data.filePath
  });
});
```

#### File Updated
**Frontend**:
```javascript
socket.emit('file-updated', {
  roomId: roomId,
  fileId: currentFileId,
  filePath: currentFilePath
});
```

#### File Deleted
**Frontend**:
```javascript
socket.emit('file-deleted', {
  roomId: roomId,
  fileId: fileId,
  filePath: filePath
});
```

---

### E. User Presence Events

#### Broadcast User List
**Frontend** (on room join):
```javascript
socket.emit('request-user-list', {
  roomId: roomId
}, (users) => {
  setUsers(users);
});
```

**Backend**:
```javascript
socket.on('request-user-list', async (data, callback) => {
  const room = await Room.findOne({ roomId: data.roomId })
    .populate('members', 'displayName image _id');
  
  callback(room.members);
});
```

#### User Status Change
**Frontend**:
```javascript
socket.emit('user-status', {
  roomId: roomId,
  status: 'away' // 'online', 'away', 'offline'
});
```

**Backend**:
```javascript
socket.on('user-status', (data) => {
  io.to(data.roomId).emit('user-status-changed', {
    userId: socket.user._id,
    username: socket.user.displayName,
    status: data.status
  });
});
```

---

### F. Cursor Position Tracking (Optional)

**Frontend**:
```javascript
const handleCursorChange = (position) => {
  socket.emit('cursor-moved', {
    roomId: currentRoomId,
    userId: currentUser._id,
    position: position,
    userName: currentUser.displayName
  });
};
```

**Backend**:
```javascript
socket.on('cursor-moved', (data) => {
  socket.broadcast.to(data.roomId).emit('cursor-position', {
    userId: data.userId,
    userName: data.userName,
    position: data.position
  });
});
```

---

### G. Voice Call Events

#### Initiate Call
**Frontend**:
```javascript
socket.emit('initiate-call', {
  roomId: roomId,
  callerId: currentUser._id,
  callerName: currentUser.displayName,
  recipientId: selectedUser._id
});
```

#### End Call
**Frontend**:
```javascript
socket.emit('end-call', {
  roomId: roomId,
  callerId: currentUser._id,
  recipientId: otherUser._id
});
```

---

## Error Handling

### Connection Errors
```javascript
socket.on('connect_error', (error) => {
  console.error('Connection error:', error);
  // Implement reconnection logic
  setTimeout(() => socket.connect(), 5000);
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
  if (reason === 'io server disconnect') {
    socket.connect();
  }
});
```

### Event Acknowledgments
```javascript
// Frontend
socket.emit('send-message', messageData, (ack) => {
  if (!ack.success) {
    console.error('Message failed:', ack.error);
  }
});

// Backend
socket.on('send-message', (data, callback) => {
  try {
    // Process message
    callback({ success: true });
  } catch (error) {
    callback({ success: false, error: error.message });
  }
});
```

---

## Best Practices

1. **Always use room-specific broadcasting**: Use `io.to(roomId)` instead of `io.emit()`
2. **Validate socket data**: Check all incoming data from clients
3. **Use acknowledgments**: Confirm critical operations with callbacks
4. **Implement error handling**: Handle connection losses gracefully
5. **Namespace separation**: Use Socket.IO namespaces for different features if needed
6. **Rate limiting**: Implement throttling for high-frequency events like cursor movement
7. **Memory management**: Clean up listeners when components unmount

---

## Performance Optimization

### Debounce High-Frequency Events
```javascript
import { debounce } from 'lodash';

const debouncedCursorUpdate = debounce((position) => {
  socket.emit('cursor-moved', position);
}, 100);
```

### Batch Document Updates
```javascript
// Instead of sending individual character updates
// Batch them in transaction
ydoc.transact(() => {
  ytext.insert(0, 'Hello');
  ytext.insert(5, ' World');
});
```

---

**Last Updated**: January 24, 2026

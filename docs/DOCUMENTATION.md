# 📚 Real-Time Code Collaborator - Complete Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Setup & Installation](#setup--installation)
6. [Features](#features)
7. [API Reference](#api-reference)
8. [Database Schema](#database-schema)
9. [Real-Time Communication](#real-time-communication)
10. [Frontend Components](#frontend-components)
11. [Deployment](#deployment)
12. [Troubleshooting](#troubleshooting)
 
---

## 🎯 Project Overview

**Real-Time Code Collaborator** is a collaborative code editor platform that enables multiple developers to write and edit code simultaneously in shared workspaces. Built with modern technologies, it provides real-time synchronization using CRDT (Conflict-free Replicated Data Types) via Yjs, WebSocket communication through Socket.IO, and persistent storage via Cloudinary.

### Key Capabilities:
- 👥 Real-time multi-user code editing
- 📁 File and folder system management
- 💬 Integrated chat system
- 📞 Voice call support
- ☁️ Cloud storage integration
- 🔐 Google OAuth authentication
- 🚀 Optimized for low-latency collaboration

---

## 🏗️ Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     Frontend (React + Vite)                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Components:                                              │   │
│  │ • CodeEditor (Monaco Editor + Y-Monaco)                │   │
│  │ • FileTree (Folder/File Navigation)                    │   │
│  │ • ChatBox (Real-time Messaging)                        │   │
│  │ • CodeTerminal (Python Code Execution)                 │   │
│  │ • VoiceCall (P2P Audio)                                │   │
│  │ • NavBar, SlideBar, UsersList                         │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                    Socket.IO (WebSocket)
                              │
┌─────────────────────────────────────────────────────────────────┐
│                 Backend (Node.js + Express)                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ API Routes:                                              │   │
│  │ • /api/auth - Google OAuth & JWT Authentication        │   │
│  │ • /api/files - File management operations              │   │
│  │ • /api/run-python - Python code execution              │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Socket Events:                                           │   │
│  │ • Room Management (create, join, leave)                │   │
│  │ • Document Sync (Yjs updates)                          │   │
│  │ • Chat Messages                                         │   │
│  │ • User Presence & Status                               │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                    MongoDB   │   Cloudinary
                              │
┌─────────────────────────────────────────────────────────────────┐
│                       Database & Storage                         │
│  • MongoDB: Users, Rooms, Files, Chat History                 │
│  • Cloudinary: Persistent File Storage                        │
│  • Yjs (In-Memory): Real-time Document State                  │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow

```
1. User Authentication
   User → Google OAuth → Backend → JWT Token → Socket Connection

2. Real-Time Editing
   Editor Changes → Yjs Doc → Socket.IO → Backend → All Clients
   
3. File Storage
   File Content → Yjs Doc → Save to Cloudinary → URL in DB

4. Chat & Presence
   Message → Socket.IO → Backend → Database → Broadcast to Room
```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose | Version |
|-----------|---------|---------|
| **React** | UI Framework | 18.3.1 |
| **Vite** | Build Tool | 6.2.0 |
| **Yjs** | CRDT for Real-time Sync | 13.6.27 |
| **Y-Monaco** | Monaco Editor Binding | 0.1.6 |
| **Monaco Editor** | Code Editor | 0.52.2 |
| **Socket.IO Client** | WebSocket Client | 4.8.1 |
| **React Router** | Page Navigation | 7.3.0 |
| **TailwindCSS** | Styling | 4.0.14 |
| **XTerm** | Terminal Emulator | 5.3.0 |
| **Axios** | HTTP Client | 1.10.0 |
| **Framer Motion** | Animations | 12.5.0 |

### Backend
| Technology | Purpose | Version |
|-----------|---------|---------|
| **Node.js** | Runtime | Latest |
| **Express** | Web Framework | 4.21.2 |
| **Socket.IO** | Real-time Communication | 4.8.1 |
| **MongoDB** | Database | - |
| **Mongoose** | ODM | 8.12.1 |
| **Passport.js** | Authentication | 0.7.0 |
| **JWT** | Token Management | 9.0.2 |
| **Cloudinary** | Cloud Storage | 2.7.0 |
| **Multer** | File Upload | 2.0.1 |

---

## 📂 Project Structure

### Backend Structure
```
Backend/
├── app.js                          # Main server file
├── package.json                    # Dependencies
├── config/
│   ├── db.js                      # MongoDB connection
│   ├── passportSetup.js           # Google OAuth strategy
│   ├── socket.js                  # Socket.IO event handlers
│   └── upload.js                  # Cloudinary upload config
├── controllers/
│   ├── authController.js          # Authentication logic
│   ├── chatController.js          # Chat functionality
│   └── FileController.js          # File operations
├── models/
│   ├── User.js                    # User schema
│   ├── Room.js                    # Room & Chat schema
│   ├── File.js                    # File & Folder schema
│   └── ChatBox.js                 # Chat message schema
└── routes/
    ├── authRouter.js              # Auth endpoints
    ├── chatRouter.js              # Chat endpoints
    └── fileRouter.js              # File endpoints
```

### Frontend Structure
```
Frontend/
├── src/
│   ├── App.jsx                    # Main app component
│   ├── main.jsx                   # Entry point
│   ├── App.css & index.css        # Styling
│   ├── components/
│   │   ├── CodeEditor.jsx         # Monaco editor wrapper
│   │   ├── FileTree.jsx           # File browser
│   │   ├── ChatBox.jsx            # Chat interface
│   │   ├── CodeTerminal.jsx       # Terminal emulator
│   │   ├── FileUploader.jsx       # File upload component
│   │   ├── VoiceCall.jsx          # Voice call module
│   │   ├── NavBar.jsx             # Top navigation
│   │   ├── SlideBar.jsx           # Sidebar container
│   │   ├── Clients.jsx            # User list
│   │   ├── Users.jsx              # Active users display
│   │   ├── SignInForm.jsx         # Login component
│   │   └── LoadingOverlay.jsx     # Loading indicator
│   ├── pages/
│   │   ├── LoginPage.jsx          # Login screen
│   │   ├── LandingPage.jsx        # Dashboard
│   │   ├── CreateRoom.jsx         # Room creation
│   │   ├── JoinRoom.jsx           # Room joining
│   │   └── MainPage.jsx           # Collaborative editor
│   ├── config/
│   │   └── socket.js              # Socket.IO configuration
│   ├── context/
│   │   └── socketContext.jsx      # Socket context provider
│   └── utils/
│       └── utils.js               # Utility functions
├── public/                        # Static assets
├── index.html                     # HTML template
├── vite.config.js                # Vite configuration
└── package.json                  # Dependencies
```

---

## 🚀 Setup & Installation

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local or Atlas)
- **Cloudinary account** (for file storage)
- **Google OAuth credentials** (for authentication)

### Step-by-Step Installation

#### 1. Clone Repository
```bash
git clone https://github.com/your-username/real-time-code-collaborator.git
cd Real-Time-code-collaborator
```

#### 2. Backend Setup

```bash
cd Backend

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
PORT=3000
MONGODB_URI=mongodb://localhost:27017/real-time-code-collaborator
JWT_SECRET=your_jwt_secret_key_here
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
EOF

# Start backend server
npm start
```

**Backend runs on:** `http://localhost:3000`

#### 3. Frontend Setup

```bash
cd ../Frontend

# Install dependencies
npm install

# Create .env file (if needed)
cat > .env << EOF
VITE_BACKEND_URL=http://localhost:3000
EOF

# Start frontend development server
npm run dev
```

**Frontend runs on:** `http://localhost:5173`

#### 4. MongoDB Setup

**Option A: Local MongoDB**
```bash
mongod
```

**Option B: MongoDB Atlas**
Update `.env` with:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database-name
```

#### 5. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new OAuth credentials (type: Web application)
3. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/google/callback`
   - Your production URL callback
4. Copy Client ID and Secret to `.env`

#### 6. Cloudinary Setup

1. Sign up at [Cloudinary](https://cloudinary.com)
2. Get API credentials from dashboard
3. Add to `.env`

---

## ✨ Features

### 1. Real-Time Code Collaboration
- **Multi-user Editing**: Multiple users can edit the same file simultaneously
- **CRDT Synchronization**: Yjs-powered conflict-free document syncing
- **Per-character Updates**: Low-latency character-level synchronization
- **Syntax Highlighting**: Monaco Editor with language support

### 2. File Management
- **Create/Delete Files & Folders**: Full file system operations
- **Folder Hierarchy**: Nested folder structure support
- **File Preview**: View file contents in editor
- **Cloud Backup**: Auto-save to Cloudinary

### 3. Real-Time Chat
- **Instant Messaging**: Real-time chat within rooms
- **Message History**: Persistent chat storage in MongoDB
- **User Notifications**: Unread message indicators
- **Timestamp Tracking**: All messages timestamped

### 4. User Presence
- **Active Users List**: See who's currently in the room
- **User Status**: Online/offline indicators
- **User Profiles**: Display user info and avatars

### 5. Code Execution
- **Python Support**: Execute Python code server-side
- **Terminal Output**: View code execution results
- **Error Handling**: Capture and display errors

### 6. Voice Communication
- **P2P Voice Calls**: Direct voice communication between users
- **Call Status**: Call initiation and status tracking

### 7. Authentication
- **Google OAuth**: Secure login via Google
- **JWT Tokens**: Session management with JWT
- **Persistent Sessions**: Cookie-based authentication

---

## 🔌 API Reference

### Authentication Endpoints

#### Google Login
```http
GET /api/auth/google
```
Initiates Google OAuth flow.

#### Google OAuth Callback
```http
GET /api/auth/google/callback
```
Callback endpoint for Google OAuth. Sets JWT token in cookie and redirects to frontend.

#### Check Login Status
```http
GET /api/auth/login/success
```
**Response:**
```json
{
  "success": true,
  "message": "User successfully logged in",
  "user": {
    "_id": "user_id",
    "displayName": "User Name",
    "email": "user@example.com",
    "image": "profile_image_url"
  }
}
```

#### Logout
```http
GET /api/auth/logout
```
Clears session and redirects to login page.

---

### File Endpoints

#### Upload File
```http
POST /api/files/upload
Content-Type: multipart/form-data

{
  "file": <file>,
  "roomId": "room_id",
  "path": "folder/filename"
}
```
**Response:**
```json
{
  "success": true,
  "file": {
    "_id": "file_id",
    "name": "filename",
    "url": "cloudinary_url",
    "path": "folder/filename"
  }
}
```

#### Download File
```http
GET /api/files/:fileId/download
```
Downloads file from Cloudinary.

#### Delete File
```http
DELETE /api/files/:fileId
```
Deletes file from Cloudinary and database.

#### List Files
```http
GET /api/files/room/:roomId
```
**Response:**
```json
{
  "success": true,
  "files": [
    {
      "_id": "file_id",
      "name": "filename",
      "type": "file",
      "path": "folder/filename",
      "url": "cloudinary_url"
    }
  ]
}
```

---

### Socket.IO Events

#### Connection & Authentication

**Event:** `user-authenticated`
```javascript
socket.on('user-authenticated', (user) => {
  // User authenticated successfully
  console.log(user.displayName);
});
```

---

#### Room Management

**Event:** `create-room`
```javascript
socket.emit('create-room', {
  roomName: 'Project Alpha',
  userId: 'user_id'
}, (response) => {
  console.log(response.roomId);
});
```

**Event:** `join-room`
```javascript
socket.emit('join-room', {
  roomId: 'room_id',
  userId: 'user_id'
});
```

**Event:** `user-joined`
```javascript
socket.on('user-joined', (data) => {
  console.log(`${data.username} joined the room`);
});
```

**Event:** `leave-room`
```javascript
socket.emit('leave-room', {
  roomId: 'room_id',
  userId: 'user_id'
});
```

---

#### Document Synchronization

**Event:** `sync-document`
```javascript
socket.emit('sync-document', {
  roomId: 'room_id',
  updates: yjs_update_bytes,
  clientID: unique_client_id
});
```

**Event:** `document-update`
```javascript
socket.on('document-update', (data) => {
  // Apply Yjs update to local document
  Y.applyUpdate(ydoc, data.update);
});
```

---

#### Chat Messages

**Event:** `send-message`
```javascript
socket.emit('send-message', {
  roomId: 'room_id',
  message: 'Hello everyone!',
  senderId: 'user_id',
  senderName: 'John Doe'
});
```

**Event:** `receive-message`
```javascript
socket.on('receive-message', (data) => {
  console.log(`${data.senderName}: ${data.message}`);
});
```

**Event:** `message-history`
```javascript
socket.on('message-history', (messages) => {
  // Load chat history on room join
});
```

---

#### File Operations

**Event:** `file-created`
```javascript
socket.on('file-created', (fileData) => {
  // New file created in room
  console.log(fileData.name);
});
```

**Event:** `file-updated`
```javascript
socket.emit('file-updated', {
  roomId: 'room_id',
  fileId: 'file_id',
  content: new_content
});
```

**Event:** `file-deleted`
```javascript
socket.on('file-deleted', (fileData) => {
  // File deleted from room
});
```

---

#### User Presence

**Event:** `user-list`
```javascript
socket.on('user-list', (users) => {
  // Get list of all users in room
  console.log(users);
});
```

**Event:** `user-status`
```javascript
socket.on('user-status', (data) => {
  console.log(`${data.username} is ${data.status}`);
});
```

---

### Python Execution

#### Run Python Code
```http
POST /api/run-python
Content-Type: application/json

{
  "code": "print('Hello, World!')"
}
```

**Response:**
```json
{
  "output": "Hello, World!\n"
}
```

---

## 💾 Database Schema

### User Schema
```javascript
{
  _id: ObjectId,
  googleId: String (unique),
  displayName: String (required),
  email: String (unique, required),
  image: String,
  rooms: [ObjectId], // References to Room documents
  timestamps: {
    createdAt: Date,
    updatedAt: Date
  }
}
```

### Room Schema
```javascript
{
  _id: ObjectId,
  roomId: String (unique, required),
  name: String (required),
  owner: ObjectId (ref: User),
  members: [ObjectId], // Array of User references
  chatHistory: [
    {
      sender: ObjectId (ref: User),
      message: String,
      sentAt: Date (default: Date.now)
    }
  ],
  folderStructure: ObjectId (ref: File),
  createdAt: Date (default: Date.now)
}
```

### File Schema
```javascript
{
  _id: ObjectId,
  name: String (required),
  type: Enum ["file", "folder"],
  path: String, // Full relative path
  parentId: ObjectId (ref: File, default: null),
  roomId: ObjectId (ref: Room, required),
  cloudinaryPublicId: String,
  url: String,
  createdBy: ObjectId (ref: User),
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

### Chat Message Schema
```javascript
{
  _id: ObjectId,
  sender: ObjectId (ref: User, required),
  message: String (required),
  sentAt: Date (default: Date.now)
}
```

---

## 🔄 Real-Time Communication

### How Yjs Works in This Project

**Yjs (Yeast.js)** is a CRDT library that ensures conflict-free collaborative editing:

1. **Document State**: Each collaborator has a `Y.Doc` instance
2. **Shared Types**: Uses `Y.Map` for files/folders and `Y.Array` for content
3. **Updates**: Changes are converted to minimal updates and broadcasted
4. **Merging**: Clients automatically merge updates in correct order without conflicts

### Sync Flow

```javascript
// User 1 edits
editor.onChange(() => {
  // Generate Yjs update
  const update = Y.encodeStateAsUpdate(ydoc);
  
  // Send to server via Socket.IO
  socket.emit('sync-document', { 
    roomId, 
    update 
  });
});

// Server receives update
socket.on('sync-document', (data) => {
  // Broadcast to all other clients
  socket.broadcast.to(data.roomId).emit('document-update', {
    update: data.update,
    clientID: socket.id
  });
});

// User 2 receives update
socket.on('document-update', (data) => {
  // Apply update to local Yjs document
  Y.applyUpdate(ydoc, data.update);
  
  // Editor automatically updates via binding
});
```

---

## 🎨 Frontend Components

### Core Components

#### CodeEditor.jsx
- Monaco Editor with Yjs binding
- Syntax highlighting for multiple languages
- Real-time collaborative editing
- **Props**: `roomId`, `selectedFile`, `onFileChange`

#### FileTree.jsx
- File and folder browser
- Create/delete operations
- Nested folder support
- **Props**: `files`, `onFileSelect`, `onFileCreate`

#### ChatBox.jsx
- Real-time messaging interface
- Message history display
- User avatars and timestamps
- **Props**: `roomId`, `messages`, `onSendMessage`

#### CodeTerminal.jsx
- Terminal emulator using XTerm
- Python code execution
- Output display
- **Props**: `code`, `onExecute`

#### FileUploader.jsx
- Drag-and-drop file upload
- Progress indication
- Multiple file support
- **Props**: `roomId`, `onUploadComplete`

#### VoiceCall.jsx
- P2P voice communication
- Call initiation and management
- Microphone controls
- **Props**: `users`, `onCall`

#### NavBar.jsx
- Room name and info display
- User profile menu
- Settings access

#### SlideBar.jsx
- Tab-based sidebar
- Toggles between sections
- **Props**: `activeTab`, `onTabChange`

#### Clients.jsx
- List of room members
- User status indicators
- **Props**: `users`

#### Users.jsx
- Active user display
- Cursor positions (optional)

#### SignInForm.jsx
- Google OAuth button
- Login interface

#### LoadingOverlay.jsx
- Loading state indicator
- Progress display

---

## 📤 Deployment

### Frontend Deployment (Vercel)

The project is configured for Vercel deployment with `vercel.json`:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from Frontend directory
cd Frontend
vercel
```

**Live Demo**: https://real-time-code-collaborator-one.vercel.app/

### Backend Deployment (Heroku/Railway/Render)

#### Using Railway
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway up
```

#### Using Render
1. Push code to GitHub
2. Connect repository to Render
3. Set environment variables
4. Deploy

### Environment Variables for Production

```env
# Backend
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname
JWT_SECRET=your_production_secret
CLOUDINARY_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
CLIENT_URL=https://your-frontend-url.com

# Frontend (in .env.production)
VITE_BACKEND_URL=https://your-backend-url.com
```

---

## 🐛 Troubleshooting

### Common Issues

#### 1. Socket Connection Failed
**Error**: `WebSocket connection failed`

**Solutions**:
- Ensure backend server is running
- Check CORS settings in `Backend/app.js`
- Verify `CLIENT_URL` matches frontend URL
- Check browser console for detailed error

#### 2. MongoDB Connection Error
**Error**: `MongooseError: Cannot connect to MongoDB`

**Solutions**:
- Ensure MongoDB service is running
- Verify connection string in `.env`
- Check network access (if using Atlas)
- Verify database credentials

#### 3. Authentication Failed
**Error**: `Authentication error` when joining room

**Solutions**:
- Clear browser cookies
- Verify JWT token in browser cookies
- Check `JWT_SECRET` matches between frontend/backend
- Re-login with Google OAuth

#### 4. File Upload Fails
**Error**: `Cloudinary upload failed`

**Solutions**:
- Verify Cloudinary credentials in `.env`
- Check file size limits
- Ensure Cloudinary API is accessible
- Check network connectivity

#### 5. Real-time Sync Not Working
**Error**: Code changes not syncing across users

**Solutions**:
- Verify Socket.IO connection is active
- Check browser console for errors
- Ensure Yjs library is properly initialized
- Try refreshing the page
- Check network bandwidth

#### 6. Port Already in Use
**Error**: `Error: listen EADDRINUSE: address already in use :::3000`

**Solutions**:
```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port
PORT=3001 npm start
```

#### 7. CORS Issues
**Error**: `Access to XMLHttpRequest has been blocked by CORS policy`

**Solutions**:
- Update `Backend/app.js` CORS origins
- Ensure frontend URL matches in CORS config
- Clear browser cache

### Debug Mode

Enable verbose logging:

**Backend**:
```javascript
// Add to app.js
if (process.env.DEBUG === 'true') {
  console.log('Debug mode enabled');
}
```

**Frontend**:
```javascript
// Add to socket.js
const socket = io(BACKEND_URL, {
  debug: true,
  transports: ['websocket', 'polling']
});
```

---

## 📋 Checklist for First-Time Setup

- [ ] Node.js (v16+) installed
- [ ] MongoDB running locally or Atlas configured
- [ ] Google OAuth credentials created
- [ ] Cloudinary account setup
- [ ] Backend `.env` configured
- [ ] Frontend `.env` configured (if needed)
- [ ] Backend dependencies installed (`npm install`)
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Backend started (`npm start`)
- [ ] Frontend started (`npm run dev`)
- [ ] Can access `http://localhost:5173`
- [ ] Google login works
- [ ] Can create/join rooms
- [ ] Real-time editing works
- [ ] Chat functionality works
- [ ] File upload works

---

## 📚 Additional Resources

- [Yjs Documentation](https://docs.yjs.dev)
- [Socket.IO Documentation](https://socket.io/docs)
- [Monaco Editor Documentation](https://github.com/microsoft/monaco-editor)
- [Mongoose Documentation](https://mongoosejs.com)
- [Cloudinary API](https://cloudinary.com/documentation)
- [Passport.js Documentation](http://www.passportjs.org)

---

## 📞 Support & Contact

For issues, feature requests, or contributions:
1. Check existing GitHub issues
2. Create new issue with detailed description
3. Include error logs and screenshots
4. Mention your OS and browser version

---

## 📄 License

This project is licensed under the ISC License - see LICENSE file for details.

---

**Last Updated**: January 24, 2026
**Version**: 1.0.0

# 🔗 API Reference Documentation

## Base URL
```
Development: http://localhost:3000
Production: https://your-backend-url.com
```

## Authentication

All authenticated endpoints require a JWT token in cookies. The token is automatically set during Google OAuth login.

```
Cookie: token=<jwt_token>
```

---

## 📌 Authentication Endpoints

### 1. Google OAuth Login
Initiates Google OAuth 2.0 authentication flow.

```http
GET /api/auth/google
```

**Description**: Redirects user to Google login page.

**Response**: Redirects to Google OAuth consent screen

**Example**:
```html
<a href="http://localhost:3000/api/auth/google">
  Login with Google
</a>
```

---

### 2. Google OAuth Callback
Receives callback from Google after user authentication.

```http
GET /api/auth/google/callback
```

**Parameters**:
- `code` (query): Authorization code from Google
- `state` (query): CSRF state token

**Response**: Sets JWT token cookie and redirects to frontend

**Cookie Set**:
```javascript
{
  name: 'token',
  value: '<jwt_token>',
  httpOnly: true,
  secure: true,
  sameSite: 'None'
}
```

---

### 3. Check Login Status
Verifies if user is authenticated and retrieves user data.

```http
GET /api/auth/login/success
```

**Authentication**: Required (JWT token in cookies)

**Response**:
```json
{
  "success": true,
  "message": "User successfully logged in",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "googleId": "118234897234897",
    "displayName": "John Doe",
    "email": "john@example.com",
    "image": "https://lh3.googleusercontent.com/...",
    "rooms": ["room_id_1", "room_id_2"],
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-24T14:45:00Z"
  }
}
```

**Error Response**:
```json
{
  "success": false,
  "message": "User not authenticated"
}
```

---

### 4. Logout
Clears user session and JWT token.

```http
GET /api/auth/logout
```

**Authentication**: Required

**Response**: Redirects to login page and clears token cookie

```json
{
  "success": true,
  "message": "User logged out successfully"
}
```

---

## 📁 File Endpoints

### 1. Upload File
Upload a file to Cloudinary and save metadata to database.

```http
POST /api/files/upload
Content-Type: multipart/form-data
```

**Authentication**: Required

**Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file` | File | Yes | File to upload |
| `roomId` | String | Yes | Target room ID |
| `path` | String | No | File path in folder structure |

**Example**:
```bash
curl -X POST http://localhost:3000/api/files/upload \
  -H "Cookie: token=<jwt_token>" \
  -F "file=@myfile.js" \
  -F "roomId=room_123" \
  -F "path=src/myfile.js"
```

**Success Response** (201):
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "file": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "myfile.js",
    "type": "file",
    "path": "src/myfile.js",
    "roomId": "room_123",
    "url": "https://res.cloudinary.com/...",
    "cloudinaryPublicId": "rtcc/myfile_abc123",
    "createdBy": "507f1f77bcf86cd799439012",
    "createdAt": "2024-01-24T15:00:00Z"
  }
}
```

**Error Response** (400/500):
```json
{
  "success": false,
  "message": "File upload failed",
  "error": "File size exceeds limit"
}
```

---

### 2. Get Room Files
Retrieve all files and folders in a room.

```http
GET /api/files/room/:roomId
```

**Authentication**: Required

**Path Parameters**:
- `roomId` (string): Room ID

**Query Parameters**:
- `type` (string, optional): Filter by type ('file' or 'folder')
- `path` (string, optional): Get files in specific path

**Example**:
```bash
curl "http://localhost:3000/api/files/room/room_123?path=src" \
  -H "Cookie: token=<jwt_token>"
```

**Response**:
```json
{
  "success": true,
  "files": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "index.js",
      "type": "file",
      "path": "src/index.js",
      "parentId": null,
      "url": "https://res.cloudinary.com/...",
      "createdBy": "507f1f77bcf86cd799439012",
      "createdAt": "2024-01-20T10:00:00Z"
    },
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "components",
      "type": "folder",
      "path": "src/components",
      "parentId": null,
      "createdAt": "2024-01-20T10:00:00Z"
    }
  ]
}
```

---

### 3. Get File Content
Retrieve file content from Cloudinary.

```http
GET /api/files/:fileId/content
```

**Authentication**: Required

**Path Parameters**:
- `fileId` (string): File ID

**Response**: File content as text/plain

```bash
curl "http://localhost:3000/api/files/507f1f77bcf86cd799439011/content" \
  -H "Cookie: token=<jwt_token>"
```

---

### 4. Download File
Download file as attachment from Cloudinary.

```http
GET /api/files/:fileId/download
```

**Authentication**: Required

**Path Parameters**:
- `fileId` (string): File ID

**Response**: File downloaded with proper headers

```bash
curl -O "http://localhost:3000/api/files/507f1f77bcf86cd799439011/download" \
  -H "Cookie: token=<jwt_token>"
```

---

### 5. Delete File
Delete file from Cloudinary and database.

```http
DELETE /api/files/:fileId
```

**Authentication**: Required

**Path Parameters**:
- `fileId` (string): File ID

**Example**:
```bash
curl -X DELETE "http://localhost:3000/api/files/507f1f77bcf86cd799439011" \
  -H "Cookie: token=<jwt_token>"
```

**Response**:
```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

**Error Response** (403):
```json
{
  "success": false,
  "message": "Only file owner can delete"
}
```

---

### 6. Create Folder
Create a new folder in file structure.

```http
POST /api/files/create-folder
Content-Type: application/json
```

**Authentication**: Required

**Request Body**:
```json
{
  "roomId": "room_123",
  "folderName": "components",
  "parentPath": "src"
}
```

**Response**:
```json
{
  "success": true,
  "folder": {
    "_id": "507f1f77bcf86cd799439014",
    "name": "components",
    "type": "folder",
    "path": "src/components",
    "roomId": "room_123",
    "createdAt": "2024-01-24T15:30:00Z"
  }
}
```

---

### 7. Rename File
Rename existing file or folder.

```http
PATCH /api/files/:fileId/rename
Content-Type: application/json
```

**Authentication**: Required

**Request Body**:
```json
{
  "newName": "newFileName.js"
}
```

**Response**:
```json
{
  "success": true,
  "file": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "newFileName.js",
    "path": "src/newFileName.js",
    "updatedAt": "2024-01-24T15:45:00Z"
  }
}
```

---

### 8. Update File Content
Update file content in database.

```http
PUT /api/files/:fileId/content
Content-Type: application/json
```

**Authentication**: Required

**Request Body**:
```json
{
  "content": "console.log('Hello World');"
}
```

**Response**:
```json
{
  "success": true,
  "message": "File content updated"
}
```

---

## 🔄 Code Execution Endpoint

### Execute Python Code
Execute Python code on the server.

```http
POST /api/run-python
Content-Type: application/json
```

**Authentication**: Optional

**Request Body**:
```json
{
  "code": "print('Hello World')\nprint(2 + 2)"
}
```

**Response**:
```json
{
  "output": "Hello World\n4\n"
}
```

**Error Response**:
```json
{
  "output": "Traceback (most recent call last):\n  File \"<string>\", line 1, in <module>\nNameError: name 'x' is not defined"
}
```

---

## 🔌 WebSocket Events (Socket.IO)

See [SOCKET_IO_GUIDE.md](./SOCKET_IO_GUIDE.md) for detailed WebSocket documentation.

### Key Event Categories

1. **Room Management**
   - `create-room`
   - `join-room`
   - `leave-room`

2. **Document Sync**
   - `sync-document`
   - `document-update`
   - `request-document-state`

3. **Chat**
   - `send-message`
   - `receive-message`
   - `request-chat-history`

4. **Files**
   - `file-created`
   - `file-updated`
   - `file-deleted`

5. **User Presence**
   - `user-list`
   - `user-status`
   - `user-joined`
   - `user-left`

---

## 📊 Response Status Codes

| Code | Meaning | Use Case |
|------|---------|----------|
| 200 | OK | Successful GET/PUT/PATCH |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid parameters or payload |
| 401 | Unauthorized | Missing/invalid JWT token |
| 403 | Forbidden | User lacks permission |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource |
| 500 | Server Error | Unexpected server error |

---

## Error Handling

### Standard Error Response Format

```json
{
  "success": false,
  "message": "Human-readable error message",
  "error": "detailed_error_code",
  "details": {
    "field": "error_detail"
  }
}
```

### Common Error Scenarios

**Missing Authentication**
```json
{
  "success": false,
  "message": "Authentication required",
  "error": "NO_AUTH_TOKEN"
}
```

**Invalid Room Access**
```json
{
  "success": false,
  "message": "User not member of room",
  "error": "UNAUTHORIZED_ROOM_ACCESS"
}
```

**File Too Large**
```json
{
  "success": false,
  "message": "File size exceeds 50MB limit",
  "error": "FILE_SIZE_EXCEEDED"
}
```

---

## Rate Limiting (Optional)

Consider implementing rate limiting for production:

```javascript
// Apply to sensitive endpoints
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max 100 requests per window
  message: 'Too many requests, please try again later'
});

app.use('/api/', limiter);
```

---

## Testing API with Postman

### Import Postman Collection

1. Open Postman
2. Click "Import" → "Raw text"
3. Paste this template:

```json
{
  "info": {
    "name": "Real-Time Code Collaborator API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Login",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/auth/google"
      }
    },
    {
      "name": "Check Login Status",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/auth/login/success"
      }
    },
    {
      "name": "Upload File",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/files/upload",
        "body": {
          "mode": "formdata"
        }
      }
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000"
    }
  ]
}
```

---

## Pagination (Optional Feature)

For large datasets, implement pagination:

```http
GET /api/files/room/:roomId?page=1&limit=20
```

**Response**:
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  }
}
```

---

**Last Updated**: January 24, 2026
**API Version**: 1.0.0

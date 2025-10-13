# Firebase Setup Guide

## Quick Setup Instructions

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a project"
3. Enter project name: "IEP Resource Hub"
4. Enable Google Analytics (optional)
5. Click "Create project"

### 2. Enable Authentication
1. In Firebase Console, go to "Authentication"
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password" provider
5. Click "Save"

### 3. Create Firestore Database
1. Go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location close to you
5. Click "Done"

### 4. Enable Storage
1. Go to "Storage"
2. Click "Get started"
3. Choose "Start in test mode"
4. Select same location as Firestore
5. Click "Done"

### 5. Get Firebase Config
1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click "Web app" icon
4. Register app name: "IEP Resource Hub"
5. Copy the config object

### 6. Update Configuration
Replace the Firebase config in `src/stores/auth.js` with your actual values:

```javascript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-actual-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
}
```

### 7. Test the Application
1. Open http://localhost:3000 in your browser
2. Try creating a new account
3. Test the login functionality

## Database Schema Setup

The application will automatically create the following Firestore collections:
- `users` - User profiles
- `resources` - IEP resources
- `notifications` - User notifications
- `conversations` - Communication threads
- `documents` - File metadata
- `students` - Student profiles

No manual setup required - collections are created automatically when first used.


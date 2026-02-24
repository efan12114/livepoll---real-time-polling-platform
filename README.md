# LivePoll - Real-time Polling Platform

A production-ready real-time polling application built with React, Redux Toolkit, TypeScript, and Socket.io.

## Features
- **Real-time Updates**: Results update instantly across all clients using WebSockets.
- **Dynamic Charts**: Visual representation of poll results using Recharts.
- **Poll Creation**: Easy-to-use form for creating polls with multiple options.
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop.
- **Persistent Storage**: Uses SQLite for data persistence.

## Tech Stack
- **Frontend**: React, Redux Toolkit, TypeScript, Tailwind CSS, Recharts, Framer Motion.
- **Backend**: Node.js, Express, Socket.io, Better-SQLite3.

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Locally**:
   ```bash
   npm run dev
   ```

3. **Build for Production**:
   ```bash
   npm run build
   ```

## Zero-Config Deployment
This project is designed to work out of the box without any environment variables:
- **No API Keys**: The core polling logic uses a local database.
- **Auto-Discovery**: The app automatically detects its own URL for WebSockets.

## Deployment

### Recommended: Render.com (Free)
1. Create a new **Web Service** on Render.
2. Connect your GitHub repository.
3. Render will automatically detect the `package.json`.
4. Use these settings:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
5. **That's it!** No environment variables needed.

## Commit Workflow
We follow conventional commits:
- `feat`: New features (e.g., `feat: implement real-time results`)
- `fix`: Bug fixes (e.g., `fix: resolve Redux state update bug`)
- `style`: UI/UX improvements (e.g., `style: add charts for visualization`)
- `docs`: Documentation updates (e.g., `docs: update README`)
  
**
## netlify deployment link
 ```bash
https://livepoll-real-time-polling-platform.netlify.app/
```

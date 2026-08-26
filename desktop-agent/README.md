# Employee Management System - Desktop Agent

A lightweight desktop agent application built with Electron, React, and Vite for the Employee Management System.

The agent runs on employee computers to record attendance, capture activity screenshots, and synchronize work sessions with the backend API.

---

## 📋 Features

- **Employee Authentication**: Secure JWT-based authentication using the existing system API.
- **Attendance Control**: Clock-In, Clock-Out, Break-Start, and Break-End directly from the desktop desktop widget.
- **Automated Screenshot Capture**: Periodically captures desktop screen shots during active work sessions (configurable interval) and uploads them securely to the backend.
- **Network Resilience**: Monitors network connection state, displays sync status, and handles temporary server disconnects gracefully.
- **Secure Token Storage**: Encrypts and persists session credentials securely using system safe storage mechanisms.

---

## 🛠 Prerequisites

- Node.js version 18.x or higher
- npm package manager
- Running instance of the **Employee Management System Backend** (default: `http://localhost:5000`)

---

## ⚙️ Environment Configuration

Create a `.env` file in the `desktop-agent` root directory (refer to `.env.example`):

```env
# Base URL for the Backend API
VITE_API_BASE_URL=http://localhost:5000/api/v1

# Interval between automatic screenshots (in minutes)
VITE_SCREENSHOT_INTERVAL_MINUTES=10
```

---

## 🚀 Installation & Running

### 1. Install Dependencies

Navigate to the `desktop-agent` directory and install dependencies:

```bash
cd desktop-agent
npm install
```

### 2. Run in Development Mode

To start both the Vite development server and the Electron application concurrently:

```bash
npm run app:dev
```

Alternatively, run Vite and Electron in separate terminals:

```bash
# Terminal 1: Start Vite renderer server
npm run dev

# Terminal 2: Launch Electron app
npm run start
```

---

## 📦 Production Build & Installer

To compile the application renderer and build an executable package (NSIS Windows Installer / portable binary):

```bash
npm run dist
```

The compiled binaries will be output into the `desktop-agent/dist-app` directory.

---

## 🔄 Architecture & Integration Mechanics

### 1. How Authentication Works
- The agent presents a clean login interface.
- Sends employee credentials (`email`, `password`) to `POST /api/v1/auth/login`.
- Receives JWT token and stores it securely using system level `safeStorage` via Electron main process IPC bridge (`electron/main.js`).
- Automatically attaches `Authorization: Bearer <token>` header to all backend API requests via Axios interceptors.

### 2. How Attendance Works
- Interacts directly with existing backend endpoints:
  - `POST /api/v1/attendance/clock-in`
  - `POST /api/v1/attendance/clock-out`
  - `POST /api/v1/attendance/break-in`
  - `POST /api/v1/attendance/break-out`
  - `GET /api/v1/attendance/today`
- Displays active working status ("Working", "On Break", "Offline") based on today's attendance record.

### 3. How Screenshots Work
- When an employee is active (`isWorking = true`), a background interval timer is started according to `VITE_SCREENSHOT_INTERVAL_MINUTES`.
- Screen captures are taken natively using Electron's `desktopCapturer` API (`desktopCapturer.getSources({ types: ['screen'] })`).
- The image data is converted into JPEG format and uploaded as `multipart/form-data` to `POST /api/v1/screenshots`.
- The backend stores the file in `backend/src/uploads/screenshots/` and creates a record in PostgreSQL via Prisma.
- Screenshots are automatically paused when the employee clocks out or takes a break.

### 4. Network Resilience & Failure Handling
- Periodically checks backend health via `GET /api/v1/health`.
- Shows real-time sync status (`✓ Online`, `⚠ Offline`, `Expired`).
- If connection drops, operations report offline status without crashing the agent.
- Token expiration triggers auto-redirection to the login screen with a user-friendly alert.

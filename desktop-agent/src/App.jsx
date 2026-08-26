import React, { useState, useEffect, useRef, useCallback } from "react";
import api, { getAuthToken, setAuthToken, removeAuthToken } from "./services/api";
import {
  Monitor,
  User,
  Clock,
  Camera,
  Wifi,
  WifiOff,
  LogOut,
  LogIn,
  AlertCircle,
  Coffee,
  PlayCircle,
  StopCircle,
  ShieldCheck,
} from "lucide-react";

// Development fallback only
const DEV_FALLBACK_INTERVAL_MINUTES =
  Number(import.meta.env.VITE_SCREENSHOT_INTERVAL_MINUTES) || 10;

export default function App() {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState("checking"); // 'connected' | 'offline'
  const [syncMessage, setSyncMessage] = useState("Checking connection...");

  // Auth Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [submittingAuth, setSubmittingAuth] = useState(false);

  // Employee Profile & Session State
  const [userProfile, setUserProfile] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Admin-controlled Screenshot Setting
  const [intervalMinutes, setIntervalMinutes] = useState(DEV_FALLBACK_INTERVAL_MINUTES);

  // Screenshot Capture State
  const [lastCaptureTime, setLastCaptureTime] = useState(null);
  const [nextCaptureTime, setNextCaptureTime] = useState(null);
  const [capturingStatus, setCapturingStatus] = useState("Idle");

  const captureIntervalRef = useRef(null);
  const initialCapturedForSessionRef = useRef(false);

  // Fetch Server-controlled Screenshot Setting
  const fetchScreenshotSetting = useCallback(async () => {
    try {
      const res = await api.get("/settings/screenshot");
      if (res.data?.data?.screenshotIntervalMinutes) {
        setIntervalMinutes(Number(res.data.data.screenshotIntervalMinutes));
      }
    } catch (err) {
      console.warn("Failed to fetch server screenshot setting, fallback in use:", err.message);
    }
  }, []);

  // Check session on startup
  useEffect(() => {
    async function initSession() {
      try {
        const savedToken = await getAuthToken();
        if (savedToken) {
          setToken(savedToken);
          await loadEmployeeProfile();
          await fetchTodayAttendance();
          await fetchScreenshotSetting();
          setSyncStatus("connected");
          setSyncMessage("Connected to server");
        } else {
          setSyncStatus("connected");
          setSyncMessage("Ready to login");
        }
      } catch (err) {
        console.error("Session init error:", err);
        setSyncStatus("offline");
        setSyncMessage("Unable to connect to server.");
      } finally {
        setLoading(false);
      }
    }
    initSession();
  }, [fetchScreenshotSetting]);

  // Fetch Logged-in Employee Profile
  const loadEmployeeProfile = async () => {
    try {
      const res = await api.get("/employees/profile");
      if (res.data.success) {
        setUserProfile(res.data.data);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        setAuthError("Session expired. Please log in again.");
      } else {
        setSyncStatus("offline");
        setSyncMessage("Server unavailable. Retrying...");
      }
    }
  };

  // Fetch Today's Attendance State
  const fetchTodayAttendance = async () => {
    try {
      const res = await api.get("/attendance/today");
      if (res.data.success) {
        setAttendance(res.data.data);
      } else {
        setAttendance(null);
      }
      setSyncStatus("connected");
      setSyncMessage("Connected");
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      } else {
        setSyncStatus("offline");
        setSyncMessage("Offline - Connection issue");
      }
    }
  };

  // Real-Time 5-Second Synchronization (Attendance, Health, Admin Setting)
  useEffect(() => {
    if (!token) return;

    const syncInterval = setInterval(async () => {
      try {
        await fetchTodayAttendance();
        await fetchScreenshotSetting();
        setSyncStatus("connected");
        setSyncMessage("Connected");
      } catch {
        setSyncStatus("offline");
        setSyncMessage("Unable to connect to server.");
      }
    }, 5000); // 5-second fast real-time poll

    return () => clearInterval(syncInterval);
  }, [token, fetchScreenshotSetting]);

  // Automatic Screen Capture & Upload Logic
  const captureAndUploadScreenshot = useCallback(async () => {
    if (!window.electronAPI?.captureScreen) {
      console.warn("Screen capture is only supported inside Electron app.");
      return;
    }

    try {
      setCapturingStatus("Capturing...");
      const result = await window.electronAPI.captureScreen();

      if (!result || !result.success) {
        throw new Error(result?.error || "Failed to capture screen.");
      }

      // Convert base64 data to Blob
      const byteCharacters = atob(result.base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: result.mimeType || "image/jpeg" });

      // Create FormData
      const formData = new FormData();
      formData.append("image", blob, `screenshot-${Date.now()}.jpg`);
      if (userProfile?.id) {
        formData.append("employeeId", userProfile.id);
      }
      formData.append("capturedAt", new Date().toISOString());

      // Send to backend
      const res = await api.post("/screenshots", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.success) {
        const now = new Date();
        const nowStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        setLastCaptureTime(nowStr);

        // Compute estimated next capture time
        const nextTime = new Date(now.getTime() + intervalMinutes * 60 * 1000);
        const nextStr = nextTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        setNextCaptureTime(nextStr);

        setCapturingStatus("Uploaded");
      } else {
        setCapturingStatus("Upload failed");
      }
    } catch (err) {
      console.error("Automatic screenshot capture error:", err);
      setCapturingStatus("Upload failed. Retrying...");
    }
  }, [userProfile?.id, intervalMinutes]);

  // Is Employee Actively Working?
  const isWorking = Boolean(
    attendance &&
      attendance.checkIn &&
      !attendance.checkOut &&
      (!attendance.breakIn || attendance.breakOut)
  );

  const isOnBreak = Boolean(
    attendance &&
      attendance.checkIn &&
      !attendance.checkOut &&
      attendance.breakIn &&
      !attendance.breakOut
  );

  // AUTOMATIC SCREENSHOT TIMER LIFECYCLE MANAGEMENT
  // Note: lastCaptureTime is intentionally EXCLUDED from dependencies to prevent infinite timer resets!
  useEffect(() => {
    if (isWorking) {
      // Trigger initial screenshot if not yet taken for this working session
      if (!initialCapturedForSessionRef.current) {
        initialCapturedForSessionRef.current = true;
        captureAndUploadScreenshot();
      }

      // Schedule recurring automatic screenshots based on Admin-configured interval
      const intervalMs = intervalMinutes * 60 * 1000;

      // Clear any existing timer before starting a new one
      if (captureIntervalRef.current) {
        clearInterval(captureIntervalRef.current);
      }

      captureIntervalRef.current = setInterval(() => {
        captureAndUploadScreenshot();
      }, intervalMs);
    } else {
      // Employee is not working (clocked out, break, or logged out)
      initialCapturedForSessionRef.current = false;
      if (captureIntervalRef.current) {
        clearInterval(captureIntervalRef.current);
        captureIntervalRef.current = null;
      }
    }

    return () => {
      if (captureIntervalRef.current) {
        clearInterval(captureIntervalRef.current);
        captureIntervalRef.current = null;
      }
    };
  }, [isWorking, intervalMinutes, captureAndUploadScreenshot]);

  // Auth Handler
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setSubmittingAuth(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      if (res.data.success && res.data.data?.token) {
        const newToken = res.data.data.token;
        await setAuthToken(newToken);
        setToken(newToken);

        if (res.data.data.user?.employee) {
          setUserProfile(res.data.data.user.employee);
        } else {
          await loadEmployeeProfile();
        }

        await fetchTodayAttendance();
        await fetchScreenshotSetting();
        setSyncStatus("connected");
        setSyncMessage("Connected");
      } else {
        setAuthError(res.data.message || "Invalid credentials.");
      }
    } catch (err) {
      console.error("Login failed:", err);
      if (err.response?.data?.message) {
        setAuthError(err.response.data.message);
      } else {
        setAuthError("Unable to connect to server.");
      }
      setSyncStatus("offline");
    } finally {
      setSubmittingAuth(false);
    }
  };

  // Logout Handler
  const handleLogout = async () => {
    // Stop all timers
    if (captureIntervalRef.current) {
      clearInterval(captureIntervalRef.current);
      captureIntervalRef.current = null;
    }
    initialCapturedForSessionRef.current = false;

    await removeAuthToken();
    setToken(null);
    setUserProfile(null);
    setAttendance(null);
    setLastCaptureTime(null);
    setNextCaptureTime(null);
    setCapturingStatus("Idle");
  };

  // Clock In Action
  const handleClockIn = async () => {
    setActionLoading(true);
    try {
      const res = await api.post("/attendance/clock-in");
      if (res.data.success) {
        if (res.data.data) setAttendance(res.data.data);
        await fetchScreenshotSetting();
        await fetchTodayAttendance();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to clock in.");
    } finally {
      setActionLoading(false);
    }
  };

  // Clock Out Action
  const handleClockOut = async () => {
    setActionLoading(true);
    try {
      const res = await api.post("/attendance/clock-out");
      if (res.data.success) {
        if (res.data.data) setAttendance(res.data.data);
        if (captureIntervalRef.current) {
          clearInterval(captureIntervalRef.current);
          captureIntervalRef.current = null;
        }
        initialCapturedForSessionRef.current = false;
        await fetchTodayAttendance();
        setNextCaptureTime(null);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to clock out.");
    } finally {
      setActionLoading(false);
    }
  };

  // Break In Action
  const handleBreakIn = async () => {
    setActionLoading(true);
    try {
      const res = await api.post("/attendance/break-in");
      if (res.data.success) {
        if (res.data.data) setAttendance(res.data.data);
        await fetchTodayAttendance();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to start break.");
    } finally {
      setActionLoading(false);
    }
  };

  // Break Out Action
  const handleBreakOut = async () => {
    setActionLoading(true);
    try {
      const res = await api.post("/attendance/break-out");
      if (res.data.success) {
        if (res.data.data) setAttendance(res.data.data);
        await fetchTodayAttendance();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to end break.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="app-container" style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ color: "var(--text-secondary)" }}>Loading application...</div>
      </div>
    );
  }

  // If Not Authenticated: Render Login View
  if (!token) {
    return (
      <div className="app-container">
        <header className="app-header">
          <div className="app-title">
            <Monitor className="app-title-icon" size={20} />
            <span>EMS Agent</span>
          </div>
          <div className={`sync-badge ${syncStatus === "connected" ? "sync-online" : "sync-offline"}`}>
            {syncStatus === "connected" ? <Wifi size={14} /> : <WifiOff size={14} />}
            <span>{syncStatus === "connected" ? "Online" : "Offline"}</span>
          </div>
        </header>

        <div className="card" style={{ marginTop: "auto", marginBottom: "auto" }}>
          <div className="card-title">Employee Authentication</div>

          {authError && (
            <div className="alert-box">
              <AlertCircle size={16} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="employee@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submittingAuth}
              style={{ marginTop: "6px" }}
            >
              <LogIn size={16} />
              <span>{submittingAuth ? "Signing In..." : "Sign In to Agent"}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated: Render Employee Desktop Agent Main UI
  const formattedCheckIn = attendance?.checkIn
    ? new Date(attendance.checkIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "--";

  const formattedCheckOut = attendance?.checkOut
    ? new Date(attendance.checkOut).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "--";

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="app-title">
          <Monitor className="app-title-icon" size={20} />
          <span>EMS Agent</span>
        </div>

        <button
          onClick={handleLogout}
          className="btn btn-secondary"
          style={{ width: "auto", padding: "6px 10px", fontSize: "0.8rem" }}
          title="Logout"
        >
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </header>

      {/* Employee Profile Card */}
      <div className="card">
        <div className="card-title">Employee Profile</div>
        <div className="info-row">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "var(--bg-card-hover)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-blue)",
              }}
            >
              <User size={20} />
            </div>
            <div>
              <div className="info-value">
                {userProfile ? `${userProfile.firstName} ${userProfile.lastName}` : "Employee"}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                ID: {userProfile?.employeeCode || "EMP-N/A"}
              </div>
            </div>
          </div>

          <div
            className={`status-pill ${
              isWorking
                ? "status-working"
                : isOnBreak
                ? "status-break"
                : "status-stopped"
            }`}
          >
            <span className={`status-dot ${isWorking ? "pulse" : ""}`} />
            <span>{isWorking ? "Working" : isOnBreak ? "On Break" : "Offline"}</span>
          </div>
        </div>
      </div>

      {/* Attendance & Session Controls Card */}
      <div className="card">
        <div className="card-title">Today's Attendance</div>

        <div className="info-row">
          <span className="info-label">Check-in Time:</span>
          <span className="info-value">{formattedCheckIn}</span>
        </div>

        <div className="info-row">
          <span className="info-label">Check-out Time:</span>
          <span className="info-value">{formattedCheckOut}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "6px" }}>
          {!attendance || !attendance.checkIn || attendance.checkOut ? (
            <button
              onClick={handleClockIn}
              disabled={actionLoading}
              className="btn btn-primary"
            >
              <PlayCircle size={16} />
              <span>Clock In</span>
            </button>
          ) : (
            <>
              {isOnBreak ? (
                <button
                  onClick={handleBreakOut}
                  disabled={actionLoading}
                  className="btn btn-warning"
                >
                  <Coffee size={16} />
                  <span>End Break</span>
                </button>
              ) : (
                <button
                  onClick={handleBreakIn}
                  disabled={actionLoading}
                  className="btn btn-warning"
                >
                  <Coffee size={16} />
                  <span>Start Break</span>
                </button>
              )}

              <button
                onClick={handleClockOut}
                disabled={actionLoading}
                className="btn btn-danger"
              >
                <StopCircle size={16} />
                <span>Clock Out</span>
              </button>
            </>
          )}
        </div>
      </div>
   {/* Synchronization Status Footer */}
      <div className="card" style={{ marginTop: "auto", padding: "10px 14px" }}>
        <div className="info-row">
          <div className="sync-badge">
            <Clock size={14} color="var(--text-secondary)" />
            <span className="info-label">Sync Status:</span>
          </div>

          <div className={`sync-badge ${syncStatus === "connected" ? "sync-online" : "sync-offline"}`}>
            {syncStatus === "connected" ? <Wifi size={14} /> : <WifiOff size={14} />}
            <span>{syncMessage}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

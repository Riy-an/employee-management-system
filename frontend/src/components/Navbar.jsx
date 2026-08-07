import React, { useState, useEffect } from "react";
import { Bell, LogOut, User, Check, Clock } from "lucide-react";
import { authService } from "../services/authService";
import { activityService } from "../services/activityService";
import toast from "react-hot-toast";

export default function Navbar() {
  const user = authService.getCurrentUser();
  const [time, setTime] = useState(new Date().toLocaleTimeString());
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await activityService.getNotifications({ limit: 5 });
      setNotifications(res.data || []);
    } catch {
      // Ignore background errors
    }
  };

  const markAllRead = async () => {
    try {
      await activityService.markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark notifications read");
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900/60 px-6 backdrop-blur-xl">
      {/* Left: Clock */}
      <div className="flex items-center gap-3 text-slate-300">
        <div className="flex items-center gap-2 rounded-xl bg-slate-800/60 px-3 py-1.5 border border-slate-700/50 text-xs font-mono text-indigo-400">
          <Clock className="w-3.5 h-3.5" />
          <span>{time}</span>
        </div>
      </div>

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-4">
        {/* Notification Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-slate-900">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl glass-panel border border-slate-700/80 shadow-2xl p-4 z-50 animate-scale-up">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="font-semibold text-sm text-white">Notifications</h4>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
                  >
                    <Check className="w-3.5 h-3.5" /> Mark all read
                  </button>
                )}
              </div>
              <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">No notifications.</p>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`p-2.5 rounded-xl border text-xs transition-colors ${
                        item.isRead
                          ? "bg-slate-900/40 border-slate-800 text-slate-400"
                          : "bg-indigo-500/10 border-indigo-500/30 text-slate-200"
                      }`}
                    >
                      <p className="font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5">{item.message}</p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Pill & Logout */}
        <div className="flex items-center gap-3 pl-4 border-l border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xs uppercase shadow-md shadow-indigo-500/20">
              {user?.email?.[0] || "U"}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-white tracking-wide">{user?.email || "User"}</p>
              <p className="text-[10px] font-medium text-indigo-400 uppercase tracking-wider">
                {user?.role || "EMPLOYEE"}
              </p>
            </div>
          </div>

          <button
            onClick={() => authService.logout()}
            title="Logout"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

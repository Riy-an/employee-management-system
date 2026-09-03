import React, { useEffect, useState } from "react";
import {
  Users,
  Building2,
  Briefcase,
  CheckSquare,
  CalendarOff,
  DollarSign,
  Clock,
  Play,
  Pause,
  LogOut,
  TrendingUp,
} from "lucide-react";
import MetricCard from "../components/MetricCard";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { reportService } from "../services/reportService";
import { attendanceService } from "../services/attendanceService";
import { authService } from "../services/authService";
import toast from "react-hot-toast";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function Dashboard() {
  const user = authService.getCurrentUser();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const summaryRes = await reportService.getDashboardSummary();
      setSummary(summaryRes.data || summaryRes);

      try {
        const attRes = await attendanceService.getToday();
        setTodayAttendance(attRes.data);
      } catch {
        setTodayAttendance(null);
      }
    } catch (err) {
      toast.error("Failed to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    setActionLoading(true);
    try {
      const res = await attendanceService.clockIn();
      toast.success(res.message || "Clocked in successfully!");
      setTodayAttendance(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Clock in failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBreakIn = async () => {
    setActionLoading(true);
    try {
      const res = await attendanceService.breakIn();
      toast.success(res.message || "Break started.");
      setTodayAttendance(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Break in failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBreakOut = async () => {
    setActionLoading(true);
    try {
      const res = await attendanceService.breakOut();
      toast.success(res.message || "Break ended.");
      setTodayAttendance(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Break out failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleClockOut = async () => {
    setActionLoading(true);
    try {
      const res = await attendanceService.clockOut();
      toast.success(res.message || "Clocked out successfully!");
      setTodayAttendance(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Clock out failed.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Loader />;

  const defaultWeeklyData = [
    { name: "Monday", Present: 0, Absent: 0 },
    { name: "Tuesday", Present: 0, Absent: 0 },
    { name: "Wednesday", Present: 0, Absent: 0 },
    { name: "Thursday", Present: 0, Absent: 0 },
    { name: "Friday", Present: 0, Absent: 0 },
    { name: "Saturday", Present: 0, Absent: 0 },
    { name: "Sunday", Present: 0, Absent: 0 },
  ];

  const chartData = summary?.weeklyAttendance && summary.weeklyAttendance.length === 7
    ? summary.weeklyAttendance
    : defaultWeeklyData;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-indigo-900/40 via-purple-900/20 to-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Welcome Back, <span className="text-indigo-400">{user?.email || "User"}</span> 👋
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            System Operational • Role: <span className="font-semibold text-white">{user?.role}</span>
          </p>
        </div>

        {/* Quick Attendance Widget */}
        <div className="flex flex-wrap items-center gap-3 glass-panel p-3 rounded-2xl border-slate-700/50 bg-slate-900/80">
          {!todayAttendance || !todayAttendance.checkIn || todayAttendance.checkOut ? (
            <>
              {todayAttendance?.checkOut && (
                <div className="px-3 py-1.5 text-xs text-slate-300 font-semibold flex items-center gap-2 mr-1">
                  <span>Status:</span>
                  <StatusBadge status={todayAttendance.status || "PRESENT"} />
                  <span className="text-slate-400 font-mono">({todayAttendance.workHours || 0} hrs)</span>
                </div>
              )}
              <button
                onClick={handleClockIn}
                disabled={actionLoading}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-600/30"
              >
                <Clock className="w-4 h-4" /> Clock In Now
              </button>
            </>
          ) : (
            <>
              {!todayAttendance.breakIn || todayAttendance.breakOut ? (
                <button
                  onClick={handleBreakIn}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all"
                >
                  <Pause className="w-3.5 h-3.5" /> Start Break
                </button>
              ) : (
                <button
                  onClick={handleBreakOut}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all"
                >
                  <Play className="w-3.5 h-3.5" /> End Break
                </button>
              )}

              <button
                onClick={handleClockOut}
                disabled={actionLoading}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-lg shadow-rose-600/30"
              >
                <LogOut className="w-4 h-4" /> Clock Out
              </button>
            </>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard
          title="Total Employees"
          value={summary?.employees ?? 0}
          icon={Users}
          color="indigo"
          subtitle="Registered staff"
        />
        <MetricCard
          title="Active Departments"
          value={summary?.departments ?? 0}
          icon={Building2}
          color="emerald"
          subtitle="System units"
        />
        <MetricCard
          title="Pending Tasks"
          value={summary?.pendingTasks ?? 0}
          icon={CheckSquare}
          color="amber"
          subtitle="Out of total tasks"
        />
        <MetricCard
          title="Pending Leaves"
          value={summary?.pendingLeaves ?? 0}
          icon={CalendarOff}
          color="rose"
          subtitle="Awaiting review"
        />
      </div>

      {/* Analytics & Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-400" /> Weekly Attendance Overview
              </h3>
              <p className="text-xs text-slate-400">Present vs Absent trend this week</p>
            </div>
          </div>
          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    borderColor: "#475569",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                />
                <Bar dataKey="Present" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Absent" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Summary Cards */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-5 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg text-white mb-4">Module Highlights</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-xs text-slate-400">Designations</span>
                <span className="font-bold text-sm text-white">{summary?.designations ?? 0}</span>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-xs text-slate-400">Pending Payrolls</span>
                <span className="font-bold text-sm text-amber-400">{summary?.pendingPayrolls ?? 0}</span>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-xs text-slate-400">Captured Screenshots</span>
                <span className="font-bold text-sm text-sky-400">{summary?.screenshots ?? 0}</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300">
            💡 Quick Tip: Use the navigation menu to manage employees, process payroll, approve leave requests, and inspect activity logs.
          </div>
        </div>
      </div>
    </div>
  );
}

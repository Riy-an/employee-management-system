import React, { useEffect, useState } from "react";
import { Clock, Play, Pause, LogOut, Calendar } from "lucide-react";
import DataTable from "../components/DataTable";
import StatusBadge from "../components/StatusBadge";
import Loader from "../components/Loader";
import { attendanceService } from "../services/attendanceService";
import { authService } from "../services/authService";
import toast from "react-hot-toast";

export default function Attendance() {
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === "ADMIN";

  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState(null);
  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [dateFilter, setDateFilter] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchTodayStatus();
    const interval = setInterval(() => {
      fetchTodayStatus();
      fetchAttendanceHistory(pagination.page, dateFilter);
    }, 5000);
    return () => clearInterval(interval);
  }, [pagination.page, dateFilter]);

  const fetchTodayStatus = async () => {
    try {
      const res = await attendanceService.getToday();
      setToday(res.data);
    } catch {
      setToday(null);
    }
  };

  const fetchAttendanceHistory = async (page = 1, filterDate = "") => {
    setLoading(true);
    try {
      if (isAdmin) {
        const res = await attendanceService.getAll({ page, limit: 10, date: filterDate || undefined });
        const attList = res.data?.attendance || res.data || [];
        setHistory(attList);
        setPagination(res.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
      } else {
        const res = await attendanceService.getHistory({ page, limit: 10 });
        const attList = res.data?.attendance || res.data || [];
        setHistory(attList);
        setPagination(res.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
      }
    } catch {
      toast.error("Failed to load attendance records.");
    } finally {
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    setActionLoading(true);
    try {
      const res = await attendanceService.clockIn();
      toast.success(res.message || "Clocked in!");
      setToday(res.data);
      fetchAttendanceHistory(1, dateFilter);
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
      toast.success("Break started.");
      setToday(res.data);
      fetchAttendanceHistory(pagination.page, dateFilter);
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
      toast.success("Break ended.");
      setToday(res.data);
      fetchAttendanceHistory(pagination.page, dateFilter);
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
      toast.success(res.message || "Clocked out!");
      setToday(res.data);
      fetchAttendanceHistory(pagination.page, dateFilter);
    } catch (err) {
      toast.error(err.response?.data?.message || "Clock out failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      header: "Employee",
      cell: (row) => (
        <div>
          <p className="font-semibold text-white">
            {row.employee?.firstName} {row.employee?.lastName}
          </p>
          <p className="text-xs text-slate-400 font-mono">{row.employee?.employeeCode}</p>
        </div>
      ),
    },
    {
      header: "Date",
      cell: (row) => new Date(row.date).toLocaleDateString(),
    },
    {
      header: "Clock In",
      cell: (row) => (row.checkIn ? new Date(row.checkIn).toLocaleTimeString() : "--"),
    },
    {
      header: "Break In",
      cell: (row) => (row.breakIn ? new Date(row.breakIn).toLocaleTimeString() : "--"),
    },
    {
      header: "Break Out",
      cell: (row) => (row.breakOut ? new Date(row.breakOut).toLocaleTimeString() : "--"),
    },
    {
      header: "Clock Out",
      cell: (row) => (row.checkOut ? new Date(row.checkOut).toLocaleTimeString() : "--"),
    },
    {
      header: "Working Hours",
      cell: (row) => <span className="font-mono font-semibold text-indigo-400">{row.workHours || 0} hrs</span>,
    },
    {
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Attendance Tracker</h1>
          <p className="text-xs text-slate-400 mt-1">Clock in/out & track daily working hours</p>
        </div>
      </div>

      {/* Clock Controls Card */}
      <div className="glass-panel p-6 rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="font-bold text-lg text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-400" /> Today's Shift Status
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {today
              ? `Checked in at ${new Date(today.checkIn).toLocaleTimeString()}`
              : "You have not clocked in yet today."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!today || !today.checkIn || today.checkOut ? (
            <>
              {today?.checkOut && (
                <div className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300">
                  Shift Completed • Total Hours: <span className="text-emerald-400 font-bold">{today.workHours || 0} hrs</span>
                </div>
              )}
              <button
                onClick={handleClockIn}
                disabled={actionLoading}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-600/30"
              >
                <Clock className="w-4 h-4" /> Clock In
              </button>
            </>
          ) : (
            <>
              {!today.breakIn || today.breakOut ? (
                <button
                  onClick={handleBreakIn}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all"
                >
                  <Pause className="w-4 h-4" /> Start Break
                </button>
              ) : (
                <button
                  onClick={handleBreakOut}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all"
                >
                  <Play className="w-4 h-4" /> End Break
                </button>
              )}

              <button
                onClick={handleClockOut}
                disabled={actionLoading}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-lg shadow-rose-600/30"
              >
                <LogOut className="w-4 h-4" /> Clock Out
              </button>
            </>
          )}
        </div>
      </div>

      {/* Admin Date Filter */}
      {isAdmin && (
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center gap-4">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" /> Filter by Date:
          </label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="glass-input rounded-xl px-3 py-1.5 text-xs text-white bg-slate-900"
          />
          {dateFilter && (
            <button
              onClick={() => setDateFilter("")}
              className="text-xs text-indigo-400 hover:text-indigo-300 underline"
            >
              Clear Filter
            </button>
          )}
        </div>
      )}

      {/* History Table */}
      <DataTable
        columns={columns}
        data={history}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
      />
    </div>
  );
}

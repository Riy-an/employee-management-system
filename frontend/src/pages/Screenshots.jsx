import React, { useEffect, useState } from "react";
import { Monitor, Calendar, User, Trash2, Eye, Clock, Save, ShieldCheck } from "lucide-react";
import Modal from "../components/Modal";
import Loader from "../components/Loader";
import MetricCard from "../components/MetricCard";
import { screenshotService } from "../services/screenshotService";
import { employeeService } from "../services/employeeService";
import toast from "react-hot-toast";

const SERVER_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1").replace(/\/api\/v1\/?$/, "");

const getImageUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const cleanPath = url.startsWith("/") ? url : `/${url}`;
  return `${SERVER_URL}${cleanPath}`;
};

export default function Screenshots() {
  const [loading, setLoading] = useState(true);
  const [screenshots, setScreenshots] = useState([]);
  const [stats, setStats] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [employeeFilter, setEmployeeFilter] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);

  // Screenshot Setting State
  const [setting, setSetting] = useState({ screenshotIntervalMinutes: 10 });
  const [savingSetting, setSavingSetting] = useState(false);

  useEffect(() => {
    fetchEmployees();
    fetchStats();
    fetchSetting();
  }, []);

  useEffect(() => {
    fetchScreenshots(employeeFilter);
  }, [employeeFilter]);

  const fetchEmployees = async () => {
    try {
      const res = await employeeService.getAll({ limit: 100 });
      setEmployees(res.data?.employees || []);
    } catch {
      // ignore
    }
  };

  const fetchStats = async () => {
    try {
      const res = await screenshotService.getStatistics();
      setStats(res.data || res);
    } catch {
      // ignore
    }
  };

  const fetchSetting = async () => {
    try {
      const res = await screenshotService.getSetting();
      if (res.data) {
        setSetting(res.data);
      }
    } catch {
      // ignore
    }
  };

  const fetchScreenshots = async (empId = "") => {
    setLoading(true);
    try {
      const res = await screenshotService.getAll({
        employeeId: empId || undefined,
        limit: 50,
      });
      setScreenshots(res.data || []);
    } catch {
      toast.error("Failed to load screenshots.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this monitoring screenshot?")) return;
    try {
      await screenshotService.delete(id);
      toast.success("Screenshot deleted.");
      fetchScreenshots(employeeFilter);
      fetchStats();
    } catch {
      toast.error("Delete failed.");
    }
  };

  const handleSaveSetting = async () => {
    setSavingSetting(true);
    try {
      const res = await screenshotService.updateSetting(setting.screenshotIntervalMinutes);
      toast.success("Screenshot interval updated successfully.");
      if (res.data) {
        setSetting(res.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update screenshot setting.");
    } finally {
      setSavingSetting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Desktop Monitoring</h1>
          <p className="text-xs text-slate-400 mt-1">Review captured employee workstation screenshots and configure interval settings</p>
        </div>
      </div>

      {/* Metrics & Setting Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <MetricCard title="Total Captured Screenshots" value={stats?.total ?? 0} icon={Monitor} color="sky" />
        <MetricCard title="Captured Today" value={stats?.today ?? 0} icon={Calendar} color="indigo" />

        {/* Screenshot Setting Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-400" /> Screenshot Settings
            </h2>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Auto-Capture
            </span>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1.5 font-medium">
              Automatic Capture Interval:
            </label>
            <div className="flex items-center gap-3">
              <select
                value={setting.screenshotIntervalMinutes}
                onChange={(e) => setSetting({ ...setting, screenshotIntervalMinutes: Number(e.target.value) })}
                className="glass-input flex-1 rounded-xl px-3 py-2 text-xs text-white bg-slate-900 border border-slate-700 outline-none focus:border-sky-500"
              >
                <option value={1}>1 Minute</option>
                <option value={2}>2 Minutes</option>
                <option value={5}>5 Minutes</option>
                <option value={10}>10 Minutes</option>
                <option value={15}>15 Minutes</option>
                <option value={30}>30 Minutes</option>
                <option value={60}>60 Minutes</option>
              </select>

              <button
                onClick={handleSaveSetting}
                disabled={savingSetting}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 transition-colors shadow-lg flex items-center gap-1.5 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingSetting ? "Saving..." : "Save"}</span>
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            Current interval: <strong className="text-sky-400">{setting.screenshotIntervalMinutes} minutes</strong>
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center gap-4">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-400" /> Filter Employee:
        </label>
        <select
          value={employeeFilter}
          onChange={(e) => setEmployeeFilter(e.target.value)}
          className="glass-input rounded-xl px-3 py-1.5 text-xs text-white bg-slate-900 border border-slate-700"
        >
          <option value="">All Employees</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.firstName} {emp.lastName} ({emp.employeeCode})
            </option>
          ))}
        </select>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {screenshots.map((s) => (
            <div key={s.id} className="glass-panel rounded-2xl overflow-hidden border border-slate-800 group relative">
              <div className="h-44 bg-slate-900 relative overflow-hidden flex items-center justify-center">
                <img
                  src={getImageUrl(s.imageUrl)}
                  alt="Desktop Screenshot"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://placehold.co/600x400/1e293b/94a3b8?text=Screenshot+Image";
                  }}
                />
                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button
                    onClick={() => setSelectedImage(s)}
                    className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg"
                    title="View Image"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-3 border-t border-slate-800 bg-slate-900/60 text-xs">
                <p className="font-semibold text-white truncate">
                  {s.employee?.firstName} {s.employee?.lastName}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Captured: {new Date(s.capturedAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
          {screenshots.length === 0 && (
            <div className="col-span-full text-center text-xs text-slate-500 py-16">
              No monitoring screenshots found.
            </div>
          )}
        </div>
      )}

      {/* Image Lightbox Modal */}
      <Modal isOpen={!!selectedImage} onClose={() => setSelectedImage(null)} title="Monitoring Screenshot Preview" maxWidth="max-w-4xl">
        {selectedImage && (
          <div className="space-y-4">
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center max-h-[70vh]">
              <img src={getImageUrl(selectedImage.imageUrl)} alt="" className="w-full h-full object-contain max-h-[70vh]" />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
              <span>
                Employee: <strong className="text-white">{selectedImage.employee?.firstName} {selectedImage.employee?.lastName}</strong>
              </span>
              <span>Captured: {new Date(selectedImage.capturedAt).toLocaleString()}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

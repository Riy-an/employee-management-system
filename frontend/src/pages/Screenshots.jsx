import React, { useEffect, useState } from "react";
import {
  Monitor,
  Calendar,
  User,
  Trash2,
  Eye,
  Clock,
  Save,
  ShieldCheck,
  Bookmark,
  BookmarkCheck,
  CheckSquare,
  Square,
  AlertTriangle,
} from "lucide-react";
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

  // Selection State
  const [selectedIds, setSelectedIds] = useState([]);

  // Date Range Deletion State
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Modal Confirmation States
  const [selectedImage, setSelectedImage] = useState(null);
  const [bulkConfirmModalOpen, setBulkConfirmModalOpen] = useState(false);
  const [rangeConfirmModalOpen, setRangeConfirmModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Screenshot Interval Setting State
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
    setSelectedIds([]);
    try {
      const res = await screenshotService.getAll({
        employeeId: empId || undefined,
        limit: 100,
      });
      setScreenshots(res.data || []);
    } catch {
      toast.error("Failed to load screenshots.");
    } finally {
      setLoading(false);
    }
  };

  // Selection Handlers
  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === screenshots.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(screenshots.map((s) => s.id));
    }
  };

  // Single Delete
  const handleDeleteSingle = async (id) => {
    const target = screenshots.find((s) => s.id === id);
    let confirmMsg = "Delete this screenshot?";
    if (target?.isPermanent) {
      confirmMsg = "WARNING: This screenshot is marked as PERMANENTLY SAVED. Are you sure you want to delete it?";
    }

    if (!window.confirm(confirmMsg)) return;

    try {
      await screenshotService.delete(id);
      toast.success("Screenshot deleted.");
      fetchScreenshots(employeeFilter);
      fetchStats();
    } catch {
      toast.error("Delete failed.");
    }
  };

  // Bulk Delete Execution
  const handleExecuteBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setActionLoading(true);
    try {
      const res = await screenshotService.bulkDelete(selectedIds);
      toast.success(res.message || `Deleted ${selectedIds.length} screenshots.`);
      setBulkConfirmModalOpen(false);
      fetchScreenshots(employeeFilter);
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || "Bulk deletion failed.");
    } finally {
      setActionLoading(false);
    }
  };

  // Date Range Delete Execution
  const handleExecuteRangeDelete = async () => {
    if (!startDate || !endDate) return;
    setActionLoading(true);
    try {
      const res = await screenshotService.deleteDateRange({
        fromDate: startDate,
        toDate: endDate,
        includePermanent: true,
      });
      toast.success(res.message || "Date range deletion complete.");
      setRangeConfirmModalOpen(false);
      fetchScreenshots(employeeFilter);
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || "Date range deletion failed.");
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle Permanent Status
  const handleTogglePermanent = async (id) => {
    try {
      const res = await screenshotService.togglePermanent(id);
      toast.success(res.message);

      // Update local state instantly
      setScreenshots((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, isPermanent: res.data?.isPermanent } : item
        )
      );

      if (selectedImage && selectedImage.id === id) {
        setSelectedImage((prev) => ({ ...prev, isPermanent: res.data?.isPermanent }));
      }

      fetchStats();
    } catch {
      toast.error("Failed to update permanent status.");
    }
  };

  // Save Interval Setting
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

  // Compute selected items statistics for warning modals
  const selectedPermanentCount = screenshots.filter(
    (s) => selectedIds.includes(s.id) && s.isPermanent
  ).length;

  const rangeMatchingScreenshots = screenshots.filter((s) => {
    if (!startDate || !endDate) return false;
    const captured = new Date(s.capturedAt).getTime();
    const start = new Date(startDate).setHours(0, 0, 0, 0);
    const end = new Date(endDate).setHours(23, 59, 59, 999);
    return captured >= start && captured <= end;
  });

  const rangePermanentCount = rangeMatchingScreenshots.filter((s) => s.isPermanent).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Desktop Monitoring</h1>
          <p className="text-xs text-slate-400 mt-1">
            Review employee workstation screenshots, bulk delete, & configure auto-capture settings
          </p>
        </div>
      </div>

      {/* Metric & Settings Cards */}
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

      {/* Toolbar: Selection Controls & Date Range Deletion */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left: Filter & Select All */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-400" />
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

          {screenshots.length > 0 && (
            <button
              onClick={handleSelectAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-xs font-semibold text-slate-300 transition-colors"
            >
              {selectedIds.length === screenshots.length ? (
                <CheckSquare className="w-4 h-4 text-indigo-400" />
              ) : (
                <Square className="w-4 h-4 text-slate-400" />
              )}
              <span>{selectedIds.length === screenshots.length ? "Deselect All" : "Select All"}</span>
            </button>
          )}

          {selectedIds.length > 0 && (
            <button
              onClick={() => setBulkConfirmModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/20 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}
        </div>

        {/* Right: Date Range Deletion Form */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Date Range Delete:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="glass-input rounded-xl px-2.5 py-1 text-xs text-white bg-slate-900 border border-slate-700"
          />
          <span className="text-xs text-slate-500">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="glass-input rounded-xl px-2.5 py-1 text-xs text-white bg-slate-900 border border-slate-700"
          />
          <button
            onClick={() => {
              if (!startDate || !endDate) {
                toast.error("Please select both start date and end date.");
                return;
              }
              setRangeConfirmModalOpen(true);
            }}
            disabled={!startDate || !endDate}
            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-colors disabled:opacity-40"
          >
            Delete Range
          </button>
        </div>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {screenshots.map((s) => {
            const isSelected = selectedIds.includes(s.id);
            return (
              <div
                key={s.id}
                className={`glass-panel rounded-2xl overflow-hidden border transition-all group relative ${
                  isSelected
                    ? "border-indigo-500 ring-2 ring-indigo-500/40 shadow-xl"
                    : "border-slate-800 hover:border-slate-700"
                }`}
              >
                {/* Selection Checkbox Overlay */}
                <button
                  onClick={() => handleToggleSelect(s.id)}
                  className="absolute top-2.5 left-2.5 z-20 p-1 rounded-lg bg-slate-950/80 border border-slate-700 hover:bg-slate-900 text-white transition-transform active:scale-95"
                  title={isSelected ? "Deselect" : "Select"}
                >
                  {isSelected ? (
                    <CheckSquare className="w-4 h-4 text-indigo-400" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {/* Permanent Badge */}
                {s.isPermanent && (
                  <span className="absolute top-2.5 right-2.5 z-20 px-2 py-0.5 rounded-full bg-emerald-500/90 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-lg flex items-center gap-1 backdrop-blur-md">
                    <BookmarkCheck className="w-3 h-3" /> Permanent
                  </span>
                )}

                {/* Image Container */}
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
                  <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => setSelectedImage(s)}
                      className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg"
                      title="View Preview"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleTogglePermanent(s.id)}
                      className={`p-2.5 rounded-xl text-white shadow-lg transition-colors ${
                        s.isPermanent
                          ? "bg-amber-600 hover:bg-amber-500"
                          : "bg-emerald-600 hover:bg-emerald-500"
                      }`}
                      title={s.isPermanent ? "Remove Permanent Save" : "Save Permanently"}
                    >
                      {s.isPermanent ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleDeleteSingle(s.id)}
                      className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Card Footer Info */}
                <div className="p-3 border-t border-slate-800 bg-slate-900/60 text-xs flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white truncate">
                      {s.employee?.firstName} {s.employee?.lastName}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Captured: {new Date(s.capturedAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleTogglePermanent(s.id)}
                    className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300 underline"
                  >
                    {s.isPermanent ? "Unkeep" : "Keep"}
                  </button>
                </div>
              </div>
            );
          })}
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
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center max-h-[70vh] relative">
              <img src={getImageUrl(selectedImage.imageUrl)} alt="" className="w-full h-full object-contain max-h-[70vh]" />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-800">
              <div>
                Employee: <strong className="text-white">{selectedImage.employee?.firstName} {selectedImage.employee?.lastName}</strong>
                <span className="ml-3">Captured: {new Date(selectedImage.capturedAt).toLocaleString()}</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleTogglePermanent(selectedImage.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    selectedImage.isPermanent
                      ? "bg-amber-600 hover:bg-amber-500 text-white"
                      : "bg-emerald-600 hover:bg-emerald-500 text-white"
                  }`}
                >
                  {selectedImage.isPermanent ? (
                    <>
                      <BookmarkCheck className="w-4 h-4" /> Remove Permanent
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" /> Save Permanently
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Bulk Delete Confirmation Modal */}
      <Modal isOpen={bulkConfirmModalOpen} onClose={() => setBulkConfirmModalOpen(false)} title="Confirm Bulk Deletion">
        <div className="space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            Are you sure you want to delete <strong className="text-white">{selectedIds.length} selected screenshots</strong>? This will permanently erase the database records and physical image files.
          </p>

          {selectedPermanentCount > 0 && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
              <div>
                <strong className="block font-bold text-amber-200">Warning: Permanent Screenshots Selected</strong>
                <span>
                  {selectedPermanentCount} of the selected screenshots are marked as <strong>PERMANENTLY SAVED</strong> and will be deleted if you proceed.
                </span>
              </div>
            </div>
          )}

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setBulkConfirmModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={actionLoading}
              onClick={handleExecuteBulkDelete}
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30"
            >
              {actionLoading ? "Deleting..." : "Confirm Bulk Delete"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Date Range Delete Confirmation Modal */}
      <Modal isOpen={rangeConfirmModalOpen} onClose={() => setRangeConfirmModalOpen(false)} title="Confirm Date Range Deletion">
        <div className="space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            Are you sure you want to delete all screenshots captured between <strong className="text-white">{startDate}</strong> and <strong className="text-white">{endDate}</strong>?
          </p>

          <div className="p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-300">
            Matching Screenshots Found: <strong className="text-indigo-400 font-bold">{rangeMatchingScreenshots.length}</strong>
          </div>

          {rangePermanentCount > 0 && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
              <div>
                <strong className="block font-bold text-amber-200">Warning: Permanent Screenshots Included</strong>
                <span>
                  {rangePermanentCount} of these matching screenshots are <strong>PERMANENTLY SAVED</strong> and will also be deleted if you confirm.
                </span>
              </div>
            </div>
          )}

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setRangeConfirmModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={actionLoading}
              onClick={handleExecuteRangeDelete}
              className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-lg shadow-amber-600/30"
            >
              {actionLoading ? "Deleting..." : "Confirm Range Delete"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

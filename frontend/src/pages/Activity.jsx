import React, { useEffect, useState } from "react";
import { Activity as ActivityIcon, Megaphone, Plus, Trash2, RefreshCw } from "lucide-react";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import Loader from "../components/Loader";
import { activityService } from "../services/activityService";
import toast from "react-hot-toast";

export default function Activity() {
  const [activeTab, setActiveTab] = useState("logs");
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [annForm, setAnnForm] = useState({ title: "", content: "", published: true });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (activeTab === "logs") fetchLogs(pagination.page);
    if (activeTab === "announcements") fetchAnnouncements();
  }, [activeTab, pagination.page]);

  const fetchLogs = async (page = 1) => {
    setLoading(true);
    try {
      const res = await activityService.getLogs({ page, limit: 10 });
      setLogs(res.data || []);
      setPagination({
        page: res.page || 1,
        limit: res.limit || 10,
        total: res.total || 0,
        totalPages: res.totalPages || 1,
      });
    } catch {
      toast.error("Failed to load activity logs.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await activityService.getAnnouncements();
      setAnnouncements(res.data || []);
    } catch {
      toast.error("Failed to load announcements.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await activityService.createAnnouncement(annForm);
      toast.success("Announcement published!");
      setIsAnnouncementModalOpen(false);
      setAnnForm({ title: "", content: "", published: true });
      fetchAnnouncements();
    } catch {
      toast.error("Failed to publish announcement.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;
    try {
      await activityService.deleteAnnouncement(id);
      toast.success("Announcement deleted.");
      fetchAnnouncements();
    } catch {
      toast.error("Delete failed.");
    }
  };

  const handleRefresh = () => {
    if (activeTab === "logs") fetchLogs(pagination.page);
    if (activeTab === "announcements") fetchAnnouncements();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">System Activity & Announcements</h1>
          <p className="text-xs text-slate-400 mt-1">Track user actions and manage system announcements</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>

          {activeTab === "announcements" && (
            <button
              onClick={() => setIsAnnouncementModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30"
            >
              <Plus className="w-4 h-4" /> New Announcement
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => {
            setActiveTab("logs");
            setPagination((prev) => ({ ...prev, page: 1 }));
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "logs" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <ActivityIcon className="w-4 h-4" /> Activity Logs
        </button>
        <button
          onClick={() => setActiveTab("announcements")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "announcements" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Megaphone className="w-4 h-4" /> Announcements
        </button>
      </div>

      {activeTab === "logs" && (
        <DataTable
          columns={[
            {
              header: "User",
              cell: (row) => (
                <div>
                  <p className="font-semibold text-white">{row.user?.username || "System"}</p>
                  <p className="text-[10px] text-slate-400">{row.user?.email || ""}</p>
                </div>
              ),
            },
            {
              header: "Action",
              cell: (row) => (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {row.action}
                </span>
              ),
            },
            {
              header: "Module",
              cell: (row) => (
                <span className="text-xs font-mono font-semibold text-slate-300">
                  {row.module || "SYSTEM"}
                </span>
              ),
            },
            {
              header: "Description",
              cell: (row) => (
                <p className="text-xs text-slate-200 truncate max-w-xs">{row.description || "--"}</p>
              ),
            },
            {
              header: "Timestamp",
              cell: (row) => new Date(row.createdAt).toLocaleString(),
            },
          ]}
          data={logs}
          loading={loading}
          pagination={pagination}
          onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
        />
      )}

      {activeTab === "announcements" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {announcements.map((ann) => (
            <div key={ann.id} className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3 relative group">
              <div className="flex items-start justify-between">
                <h3 className="font-bold text-base text-white">{ann.title}</h3>
                <button
                  onClick={() => handleDeleteAnnouncement(ann.id)}
                  className="p-1 rounded text-slate-400 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{ann.content}</p>
              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400">
                <span>By: {ann.author?.username || "Admin"}</span>
                <span>Published: {new Date(ann.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
          {announcements.length === 0 && !loading && (
            <div className="col-span-2 text-center text-xs text-slate-500 py-12">No announcements published.</div>
          )}
        </div>
      )}

      {/* Announcement Modal */}
      <Modal isOpen={isAnnouncementModalOpen} onClose={() => setIsAnnouncementModalOpen(false)} title="Create Announcement">
        <form onSubmit={handleCreateAnnouncement} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Title *</label>
            <input
              type="text"
              required
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              placeholder="e.g. Office Holiday Notice"
              className="w-full px-3 py-2 rounded-xl glass-input text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Content *</label>
            <textarea
              required
              rows={4}
              value={annForm.content}
              onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
              placeholder="Announcement text..."
              className="w-full px-3 py-2 rounded-xl glass-input text-xs text-white"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsAnnouncementModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30"
            >
              {submitting ? "Publishing..." : "Publish Announcement"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

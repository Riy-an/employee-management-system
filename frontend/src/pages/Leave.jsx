import React, { useEffect, useState } from "react";
import { Plus, CheckCircle, XCircle, Ban, CalendarOff, FileText } from "lucide-react";
import DataTable from "../components/DataTable";
import StatusBadge from "../components/StatusBadge";
import MetricCard from "../components/MetricCard";
import Modal from "../components/Modal";
import Loader from "../components/Loader";
import { leaveService } from "../services/leaveService";
import { authService } from "../services/authService";
import toast from "react-hot-toast";

export default function Leave() {
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === "ADMIN";

  const [loading, setLoading] = useState(true);
  const [leaves, setLeaves] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    employeeId: user?.employee?.id || "",
    type: "CASUAL",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    reason: "",
  });

  useEffect(() => {
    fetchStatistics();
  }, []);

  useEffect(() => {
    fetchLeaves(pagination.page, statusFilter, typeFilter);
  }, [pagination.page, statusFilter, typeFilter]);

  const fetchStatistics = async () => {
    try {
      const res = await leaveService.getStatistics();
      setStats(res.data || res);
    } catch {
      // ignore stat fail
    }
  };

  const fetchLeaves = async (page = 1, status = "", type = "") => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        status: status || undefined,
        type: type || undefined,
      };
      if (!isAdmin && user?.employee?.id) {
        params.employeeId = user.employee.id;
      }
      const res = await leaveService.getAll(params);
      setLeaves(res.data || []);
      setPagination({
        page: res.page || 1,
        limit: res.limit || 10,
        total: res.total || 0,
        totalPages: res.totalPages || 1,
      });
    } catch {
      toast.error("Failed to load leave requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await leaveService.create({
        ...formData,
        employeeId: user?.employee?.id || formData.employeeId,
      });
      toast.success("Leave request submitted successfully!");
      setIsApplyModalOpen(false);
      fetchLeaves(1, statusFilter, typeFilter);
      fetchStatistics();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit leave request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await leaveService.approve(id);
      toast.success("Leave approved.");
      fetchLeaves(pagination.page, statusFilter, typeFilter);
      fetchStatistics();
    } catch (err) {
      toast.error(err.response?.data?.message || "Approve failed.");
    }
  };

  const handleReject = async (id) => {
    try {
      await leaveService.reject(id);
      toast.success("Leave rejected.");
      fetchLeaves(pagination.page, statusFilter, typeFilter);
      fetchStatistics();
    } catch (err) {
      toast.error(err.response?.data?.message || "Reject failed.");
    }
  };

  const handleCancel = async (id) => {
    try {
      await leaveService.cancel(id);
      toast.success("Leave cancelled.");
      fetchLeaves(pagination.page, statusFilter, typeFilter);
      fetchStatistics();
    } catch (err) {
      toast.error(err.response?.data?.message || "Cancel failed.");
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
      header: "Leave Type",
      cell: (row) => <span className="font-semibold text-indigo-400 text-xs">{row.type}</span>,
    },
    {
      header: "Dates",
      cell: (row) => (
        <div className="text-xs">
          <p className="text-white">
            {new Date(row.startDate).toLocaleDateString()} — {new Date(row.endDate).toLocaleDateString()}
          </p>
          <p className="text-slate-400 mt-0.5">{row.totalDays} Day(s)</p>
        </div>
      ),
    },
    {
      header: "Reason",
      cell: (row) => <span className="text-xs text-slate-300 max-w-xs truncate block">{row.reason}</span>,
    },
    {
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: "Actions",
      cell: (row) => (
        <div className="flex items-center gap-2">
          {isAdmin && row.status === "PENDING" && (
            <>
              <button
                onClick={() => handleApprove(row.id)}
                className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                title="Approve"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleReject(row.id)}
                className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
                title="Reject"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </>
          )}

          {row.status !== "CANCELLED" && (
            <button
              onClick={() => handleCancel(row.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              title="Cancel Request"
            >
              <Ban className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Leave Management</h1>
          <p className="text-xs text-slate-400 mt-1">Apply for leave and manage employee leave requests</p>
        </div>
        <button
          onClick={() => setIsApplyModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30"
        >
          <Plus className="w-4 h-4" /> Apply for Leave
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard title="Total Applications" value={stats?.total ?? 0} icon={FileText} color="indigo" />
        <MetricCard title="Pending Approvals" value={stats?.pending ?? 0} icon={CalendarOff} color="amber" />
        <MetricCard title="Approved Leaves" value={stats?.approved ?? 0} icon={CheckCircle} color="emerald" />
        <MetricCard title="Rejected / Cancelled" value={(stats?.rejected ?? 0) + (stats?.cancelled ?? 0)} icon={XCircle} color="rose" />
      </div>

      {/* Filters */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center gap-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="glass-input rounded-xl px-3 py-2 text-xs text-white bg-slate-900"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="APPROVED">APPROVED</option>
          <option value="REJECTED">REJECTED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="glass-input rounded-xl px-3 py-2 text-xs text-white bg-slate-900"
        >
          <option value="">All Leave Types</option>
          <option value="CASUAL">CASUAL</option>
          <option value="SICK">SICK</option>
          <option value="ANNUAL">ANNUAL</option>
          <option value="MATERNITY">MATERNITY</option>
          <option value="PATERNITY">PATERNITY</option>
          <option value="UNPAID">UNPAID</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={leaves}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
      />

      {/* Apply Modal */}
      <Modal isOpen={isApplyModalOpen} onClose={() => setIsApplyModalOpen(false)} title="Submit Leave Request">
        <form onSubmit={handleApplyLeave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Leave Type *</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
            >
              <option value="CASUAL">CASUAL</option>
              <option value="SICK">SICK</option>
              <option value="ANNUAL">ANNUAL</option>
              <option value="MATERNITY">MATERNITY</option>
              <option value="PATERNITY">PATERNITY</option>
              <option value="UNPAID">UNPAID</option>
              <option value="OTHER">OTHER</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Start Date *</label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">End Date *</label>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Reason for Leave *</label>
            <textarea
              required
              rows={3}
              minLength={5}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Provide reason for leave application (min 5 characters)..."
              className="w-full px-3 py-2 rounded-xl glass-input text-xs"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsApplyModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30"
            >
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { Plus, CheckCircle, XCircle, Ban, CalendarOff, FileText, AlertTriangle, ShieldCheck } from "lucide-react";
import DataTable from "../components/DataTable";
import StatusBadge from "../components/StatusBadge";
import MetricCard from "../components/MetricCard";
import Modal from "../components/Modal";
import Loader from "../components/Loader";
import { leaveService } from "../services/leaveService";
import { authService } from "../services/authService";
import toast from "react-hot-toast";

const LEAVE_LIMITS = {
  CASUAL: 10,
  SICK: 14,
  ANNUAL: 12,
  MATERNITY: 120,
  PATERNITY: 20,
  UNPAID: 20,
  OTHER: 3,
};

export default function Leave() {
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === "ADMIN";
  const userGender = user?.employee?.gender;

  const todayStr = new Date().toISOString().split("T")[0];

  const [loading, setLoading] = useState(true);
  const [leaves, setLeaves] = useState([]);
  const [stats, setStats] = useState(null);
  const [balances, setBalances] = useState({});
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    employeeId: user?.employee?.id || "",
    type: userGender === "FEMALE" ? "CASUAL" : "CASUAL",
    startDate: todayStr,
    endDate: todayStr,
    reason: "",
  });

  useEffect(() => {
    fetchStatistics();
    fetchBalances();
  }, []);

  useEffect(() => {
    fetchLeaves(pagination.page, statusFilter, typeFilter);
  }, [pagination.page, statusFilter, typeFilter]);

  const fetchStatistics = async () => {
    try {
      const res = await leaveService.getStatistics();
      setStats(res.data || res);
    } catch {
      // ignore
    }
  };

  const fetchBalances = async () => {
    try {
      const empId = user?.employee?.id || "me";
      const res = await leaveService.getSummary(empId);
      setBalances(res.data || {});
    } catch {
      // fallback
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

  // Helper to calculate total requested days
  const calculateRequestedDays = (startStr, endStr) => {
    if (!startStr || !endStr) return 0;
    const start = new Date(startStr);
    const end = new Date(endStr);
    if (start > end) return 0;
    return Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  };

  const requestedDays = calculateRequestedDays(formData.startDate, formData.endDate);

  const selectedTypeBalance = balances[formData.type] || {
    limit: LEAVE_LIMITS[formData.type] || 0,
    used: 0,
    pending: 0,
    remaining: LEAVE_LIMITS[formData.type] || 0,
    available: LEAVE_LIMITS[formData.type] || 0,
    isEligible: true,
  };

  const isGenderIneligible = 
    (formData.type === "MATERNITY" && userGender === "MALE") ||
    (formData.type === "PATERNITY" && userGender === "FEMALE");

  const isExceedingBalance = requestedDays > selectedTypeBalance.available || isGenderIneligible;
  const isInvalidDateRange = new Date(formData.startDate) > new Date(formData.endDate) || formData.startDate < todayStr;

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    if (isGenderIneligible) {
      toast.error(userGender === "MALE" ? "Male employees cannot apply for Maternity Leave." : "Female employees cannot apply for Paternity Leave.");
      return;
    }
    if (isInvalidDateRange) {
      toast.error("Invalid leave dates. Past dates are not allowed.");
      return;
    }
    if (isExceedingBalance) {
      toast.error(`Selected leave period is ${requestedDays} days, but only ${selectedTypeBalance.available} days are available.`);
      return;
    }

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
      fetchBalances();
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
      fetchBalances();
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
      fetchBalances();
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
      fetchBalances();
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
      cell: (row) => <span className="font-bold text-indigo-400 text-xs tracking-wider">{row.type}</span>,
    },
    {
      header: "Dates & Days",
      cell: (row) => (
        <div className="text-xs">
          <p className="text-white font-medium">
            {new Date(row.startDate).toLocaleDateString()} — {new Date(row.endDate).toLocaleDateString()}
          </p>
          <p className="text-indigo-300 font-semibold mt-0.5">{row.totalDays} Day(s)</p>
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

          {row.status !== "CANCELLED" && row.status !== "REJECTED" && (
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
          <p className="text-xs text-slate-400 mt-1">Apply for leave and manage employee leave balances and requests</p>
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

      {/* Leave Balances Grid */}
      <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-400" /> Allowed & Remaining Leave Balances
          </h3>
          <span className="text-[11px] text-slate-400">Calculated from approved and pending requests</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {Object.keys(LEAVE_LIMITS).map((type) => {
            const bal = balances[type] || {
              limit: LEAVE_LIMITS[type],
              used: 0,
              remaining: LEAVE_LIMITS[type],
              isEligible: true,
            };

            const isTypeIneligible = 
              (type === "MATERNITY" && userGender === "MALE") ||
              (type === "PATERNITY" && userGender === "FEMALE") ||
              bal.isEligible === false;

            return (
              <div key={type} className={`p-3 rounded-2xl border text-center space-y-1 ${isTypeIneligible ? "bg-slate-950/40 border-slate-800/50 opacity-60" : "bg-slate-900/80 border-slate-800"}`}>
                <span className="text-[10px] font-extrabold text-indigo-400 block tracking-wider">{type}</span>
                {isTypeIneligible ? (
                  <div className="text-xs font-bold text-slate-500 py-1">N/A <span className="block text-[9px] font-normal">(Not Eligible)</span></div>
                ) : (
                  <>
                    <div className="text-lg font-black text-white">{bal.remaining} <span className="text-[10px] text-slate-400 font-normal">/ {bal.limit}</span></div>
                    <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                      <span>Used: {bal.used}d</span>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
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
          <option value="OTHER">OTHER</option>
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
      <Modal isOpen={isApplyModalOpen} onClose={() => setIsApplyModalOpen(false)} title="Submit Leave Application">
        <form onSubmit={handleApplyLeave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Leave Type *</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900 text-white"
            >
              <option value="CASUAL">CASUAL (Limit: 10 days)</option>
              <option value="SICK">SICK (Limit: 14 days)</option>
              <option value="ANNUAL">ANNUAL (Limit: 12 days)</option>
              {userGender !== "MALE" && <option value="MATERNITY">MATERNITY (Limit: 120 days)</option>}
              {userGender !== "FEMALE" && <option value="PATERNITY">PATERNITY (Limit: 20 days)</option>}
              <option value="UNPAID">UNPAID (Limit: 20 days)</option>
              <option value="OTHER">OTHER (Limit: 3 days)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Start Date *</label>
              <input
                type="date"
                required
                min={todayStr}
                value={formData.startDate}
                onChange={(e) => {
                  const newStart = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    startDate: newStart,
                    endDate: prev.endDate < newStart ? newStart : prev.endDate,
                  }));
                }}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">End Date *</label>
              <input
                type="date"
                required
                min={formData.startDate || todayStr}
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs text-white"
              />
            </div>
          </div>

          {/* Dynamic Leave Limit & Calculation Display */}
          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span>Leave Type: <strong className="text-indigo-400 font-bold">{formData.type}</strong></span>
              <span>
                Status:{" "}
                <span className={`font-bold ${isExceedingBalance ? "text-rose-400" : "text-emerald-400"}`}>
                  {isGenderIneligible ? "Ineligible for Gender" : isExceedingBalance ? "Warning — Insufficient Balance" : "Available"}
                </span>
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center pt-1 border-t border-slate-800/80">
              <div>
                <span className="text-[10px] text-slate-400 block">Allowed</span>
                <span className="font-bold text-white">{selectedTypeBalance.limit} d</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Used</span>
                <span className="font-bold text-amber-400">{selectedTypeBalance.used} d</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Remaining</span>
                <span className="font-bold text-emerald-400">{selectedTypeBalance.remaining} d</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Requested</span>
                <span className="font-bold text-indigo-400">{requestedDays} d</span>
              </div>
            </div>

            {isExceedingBalance && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>
                  {isGenderIneligible
                    ? userGender === "MALE"
                      ? "Male employees cannot apply for Maternity Leave."
                      : "Female employees cannot apply for Paternity Leave."
                    : `Selected leave period is ${requestedDays} days, but only ${selectedTypeBalance.available} days are available for ${formData.type} Leave.`}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Reason for Leave *</label>
            <textarea
              required
              rows={3}
              minLength={5}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Explain the reason for requesting leave (minimum 5 characters)..."
              className="w-full px-3 py-2 rounded-xl glass-input text-xs text-white"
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
              disabled={submitting || isExceedingBalance || requestedDays <= 0}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-indigo-600/30"
            >
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

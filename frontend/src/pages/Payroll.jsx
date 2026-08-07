import React, { useEffect, useState } from "react";
import { Plus, DollarSign, CheckCircle, XCircle, CreditCard, FileSpreadsheet } from "lucide-react";
import DataTable from "../components/DataTable";
import StatusBadge from "../components/StatusBadge";
import MetricCard from "../components/MetricCard";
import Modal from "../components/Modal";
import Loader from "../components/Loader";
import { payrollService } from "../services/payrollService";
import { employeeService } from "../services/employeeService";
import toast from "react-hot-toast";

export default function Payroll() {
  const [loading, setLoading] = useState(true);
  const [payrolls, setPayrolls] = useState([]);
  const [stats, setStats] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    employeeId: "",
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    basicSalary: 0,
    allowance: 0,
    bonus: 0,
    deduction: 0,
    tax: 0,
  });

  useEffect(() => {
    fetchEmployees();
    fetchStatistics();
  }, []);

  useEffect(() => {
    fetchPayrolls(pagination.page, statusFilter);
  }, [pagination.page, statusFilter]);

  const fetchEmployees = async () => {
    try {
      const res = await employeeService.getAll({ limit: 100 });
      const list = res.data?.employees || [];
      setEmployees(list);
      if (list.length > 0) {
        setFormData((prev) => ({
          ...prev,
          employeeId: list[0].id,
          basicSalary: Number(list[0].salary) || 0,
        }));
      }
    } catch {
      // ignore
    }
  };

  const fetchStatistics = async () => {
    try {
      const res = await payrollService.getStatistics();
      setStats(res.data || res);
    } catch {
      // ignore
    }
  };

  const fetchPayrolls = async (page = 1, status = "") => {
    setLoading(true);
    try {
      const res = await payrollService.getAll({
        page,
        limit: 10,
        status: status || undefined,
      });
      setPayrolls(res.data || []);
      setPagination({
        page: res.page || 1,
        limit: res.limit || 10,
        total: res.total || 0,
        totalPages: res.totalPages || 1,
      });
    } catch {
      toast.error("Failed to load payroll records.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeChange = (e) => {
    const empId = e.target.value;
    const emp = employees.find((x) => x.id === empId);
    setFormData((prev) => ({
      ...prev,
      employeeId: empId,
      basicSalary: emp ? Number(emp.salary) || 0 : prev.basicSalary,
    }));
  };

  const handleCreatePayroll = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await payrollService.create(formData);
      toast.success("Payroll slip generated successfully.");
      setIsModalOpen(false);
      fetchPayrolls(1, statusFilter);
      fetchStatistics();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to generate payroll.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkAsPaid = async (id) => {
    try {
      await payrollService.markAsPaid(id);
      toast.success("Payroll marked as paid.");
      fetchPayrolls(pagination.page, statusFilter);
      fetchStatistics();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed.");
    }
  };

  const handleCancelPayroll = async (id) => {
    try {
      await payrollService.cancel(id);
      toast.success("Payroll cancelled.");
      fetchPayrolls(pagination.page, statusFilter);
      fetchStatistics();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed.");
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
      header: "Period",
      cell: (row) => <span className="font-medium text-xs text-slate-300">{row.month}/{row.year}</span>,
    },
    {
      header: "Basic Salary",
      cell: (row) => <span className="font-mono text-xs text-slate-300">${Number(row.basicSalary).toLocaleString()}</span>,
    },
    {
      header: "Net Salary",
      cell: (row) => <span className="font-mono font-bold text-emerald-400">${Number(row.netSalary).toLocaleString()}</span>,
    },
    {
      header: "Payment Date",
      cell: (row) => (row.paymentDate ? new Date(row.paymentDate).toLocaleDateString() : "--"),
    },
    {
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: "Actions",
      cell: (row) => (
        <div className="flex items-center gap-2">
          {row.status === "PENDING" && (
            <button
              onClick={() => handleMarkAsPaid(row.id)}
              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow"
            >
              Mark Paid
            </button>
          )}
          {row.status !== "CANCELLED" && (
            <button
              onClick={() => handleCancelPayroll(row.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
              title="Cancel Payroll"
            >
              <XCircle className="w-4 h-4" />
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
          <h1 className="text-2xl font-extrabold text-white">Payroll Management</h1>
          <p className="text-xs text-slate-400 mt-1">Generate salary slips and process employee payments</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30"
        >
          <Plus className="w-4 h-4" /> Generate Payroll Slip
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard
          title="Total Net Salary Paid/Pending"
          value={`$${Number(stats?.totalNetSalary || 0).toLocaleString()}`}
          icon={DollarSign}
          color="emerald"
        />
        <MetricCard title="Total Slips" value={stats?.total ?? 0} icon={FileSpreadsheet} color="indigo" />
        <MetricCard title="Pending Slips" value={stats?.pending ?? 0} icon={CreditCard} color="amber" />
        <MetricCard title="Paid Slips" value={stats?.paid ?? 0} icon={CheckCircle} color="sky" />
      </div>

      {/* Filter */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center gap-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="glass-input rounded-xl px-3 py-2 text-xs text-white bg-slate-900"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="PAID">PAID</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={payrolls}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
      />

      {/* Generate Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Generate Salary Slip">
        <form onSubmit={handleCreatePayroll} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Select Employee *</label>
            <select
              required
              value={formData.employeeId}
              onChange={handleEmployeeChange}
              className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.firstName} {emp.lastName} ({emp.employeeCode})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Month (1-12) *</label>
              <input
                type="number"
                required
                min={1}
                max={12}
                value={formData.month}
                onChange={(e) => setFormData({ ...formData, month: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Year *</label>
              <input
                type="number"
                required
                min={2000}
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Basic Salary ($) *</label>
              <input
                type="number"
                required
                min={0}
                value={formData.basicSalary}
                onChange={(e) => setFormData({ ...formData, basicSalary: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Allowance ($)</label>
              <input
                type="number"
                min={0}
                value={formData.allowance}
                onChange={(e) => setFormData({ ...formData, allowance: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Bonus ($)</label>
              <input
                type="number"
                min={0}
                value={formData.bonus}
                onChange={(e) => setFormData({ ...formData, bonus: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Deduction ($)</label>
              <input
                type="number"
                min={0}
                value={formData.deduction}
                onChange={(e) => setFormData({ ...formData, deduction: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Tax ($)</label>
              <input
                type="number"
                min={0}
                value={formData.tax}
                onChange={(e) => setFormData({ ...formData, tax: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-400 flex flex-col justify-center">
              <span>Calculated Net Salary:</span>
              <span className="text-lg font-mono">
                $
                {(
                  Number(formData.basicSalary || 0) +
                  Number(formData.allowance || 0) +
                  Number(formData.bonus || 0) -
                  Number(formData.deduction || 0) -
                  Number(formData.tax || 0)
                ).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30"
            >
              {submitting ? "Generating..." : "Generate Slip"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

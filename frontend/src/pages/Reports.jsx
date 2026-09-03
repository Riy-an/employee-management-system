import React, { useEffect, useState } from "react";
import { BarChart3, Users, Clock, CalendarOff, DollarSign, Calendar } from "lucide-react";
import DataTable from "../components/DataTable";
import Loader from "../components/Loader";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import { reportService } from "../services/reportService";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import toast from "react-hot-toast";

const DEFAULT_WEEKLY_DAYS = [
  { name: "Monday", Present: 0, Absent: 0 },
  { name: "Tuesday", Present: 0, Absent: 0 },
  { name: "Wednesday", Present: 0, Absent: 0 },
  { name: "Thursday", Present: 0, Absent: 0 },
  { name: "Friday", Present: 0, Absent: 0 },
  { name: "Saturday", Present: 0, Absent: 0 },
  { name: "Sunday", Present: 0, Absent: 0 },
];

export default function Reports() {
  const [activeTab, setActiveTab] = useState("attendance");
  const [loading, setLoading] = useState(true);

  // Month Selection State: "current" or "previous"
  const [selectedMonthOption, setSelectedMonthOption] = useState("current");

  // Tab State
  const [monthlyAttendance, setMonthlyAttendance] = useState([]);
  const [weeklyAttendanceChart, setWeeklyAttendanceChart] = useState(DEFAULT_WEEKLY_DAYS);
  const [leaveSummary, setLeaveSummary] = useState([]);
  const [payrollSummary, setPayrollSummary] = useState(null);
  const [employeeReport, setEmployeeReport] = useState([]);

  useEffect(() => {
    fetchReportData();
  }, [activeTab, selectedMonthOption]);

  const getTargetMonthYear = () => {
    const now = new Date();
    let month = now.getMonth() + 1;
    let year = now.getFullYear();

    if (selectedMonthOption === "previous") {
      if (month === 1) {
        month = 12;
        year -= 1;
      } else {
        month -= 1;
      }
    }
    return { month, year };
  };

  const fetchReportData = async () => {
    setLoading(true);
    try {
      if (activeTab === "attendance") {
        const { month, year } = getTargetMonthYear();
        const res = await reportService.getMonthlyAttendanceSummary(month, year);
        const data = res.data || res;
        
        if (data.weeklyData && Array.isArray(data.weeklyData)) {
          setWeeklyAttendanceChart(data.weeklyData);
          setMonthlyAttendance(data.statusGroup || []);
        } else if (Array.isArray(data)) {
          setMonthlyAttendance(data);
          setWeeklyAttendanceChart(DEFAULT_WEEKLY_DAYS);
        }
      } else if (activeTab === "leaves") {
        const res = await reportService.getLeaveSummary();
        setLeaveSummary(res.data || []);
      } else if (activeTab === "payroll") {
        const res = await reportService.getPayrollSummary();
        setPayrollSummary(res.data || res);
      } else if (activeTab === "employees") {
        const res = await reportService.getEmployeeReport({ limit: 50 });
        setEmployeeReport(res.data || []);
      }
    } catch {
      toast.error("Failed to load report data.");
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6", "#06b6d4"];

  const { month: activeMonth, year: activeYear } = getTargetMonthYear();
  const monthName = new Date(activeYear, activeMonth - 1, 1).toLocaleString("default", { month: "long", year: "numeric" });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Executive Analytics & Reports</h1>
          <p className="text-xs text-slate-400 mt-1">System-wide performance, attendance, leave, and financial reports</p>
        </div>

        {/* Month Selector for Reports */}
        {activeTab === "attendance" && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-medium">Reporting Period:</span>
            <div className="relative">
              <select
                value={selectedMonthOption}
                onChange={(e) => setSelectedMonthOption(e.target.value)}
                className="glass-input rounded-xl px-4 py-2.5 text-xs text-white bg-slate-900 border border-slate-700 font-bold focus:border-indigo-500 transition-colors"
              >
                <option value="current">Current Month</option>
                <option value="previous">Previous Month</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab("attendance")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "attendance" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Clock className="w-4 h-4" /> Attendance Summary
        </button>
        <button
          onClick={() => setActiveTab("leaves")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "leaves" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <CalendarOff className="w-4 h-4" /> Leave Distribution
        </button>
        <button
          onClick={() => setActiveTab("payroll")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "payroll" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <DollarSign className="w-4 h-4" /> Payroll Financials
        </button>
        <button
          onClick={() => setActiveTab("employees")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "employees" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Users className="w-4 h-4" /> Employee Directory
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <>
          {activeTab === "attendance" && (
            <div className="space-y-6">
              {/* 7-Day Attendance Chart (Monday -> Sunday) */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-white">7-Day Attendance Overview ({monthName})</h3>
                    <p className="text-xs text-slate-400">Total attendance breakdown across all 7 days of the week</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {monthName}
                  </span>
                </div>
                <div className="h-80 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyAttendanceChart}>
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
                      <Bar dataKey="Present" fill="#6366f1" name="Present" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Absent" fill="#f43f5e" name="Absent" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Late" fill="#f59e0b" name="Late" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Status Breakdown Table */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                <h3 className="font-bold text-base text-white">Attendance Status Totals ({monthName})</h3>
                <DataTable
                  columns={[
                    { header: "Attendance Status", cell: (row) => <StatusBadge status={row.status} /> },
                    { header: "Total Occurrences", cell: (row) => <span className="font-bold text-white">{row._count?.id}</span> },
                  ]}
                  data={monthlyAttendance}
                />
              </div>
            </div>
          )}

          {activeTab === "leaves" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                <h3 className="font-bold text-base text-white">Leave Status Distribution</h3>
                <div className="h-72 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={leaveSummary.map((x) => ({ name: x.status, value: x._count.id }))}
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        dataKey="value"
                        label
                      >
                        {leaveSummary.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1e293b",
                          borderColor: "#475569",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <DataTable
                columns={[
                  { header: "Leave Status", cell: (row) => <StatusBadge status={row.status} /> },
                  { header: "Total Requests", cell: (row) => <span className="font-bold text-white">{row._count?.id}</span> },
                ]}
                data={leaveSummary}
              />
            </div>
          )}

          {activeTab === "payroll" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <MetricCard
                  title="Total Basic Salary"
                  value={`$${Number(payrollSummary?._sum?.basicSalary || 0).toLocaleString()}`}
                  icon={DollarSign}
                  color="indigo"
                />
                <MetricCard
                  title="Total Allowances & Bonuses"
                  value={`$${(Number(payrollSummary?._sum?.allowance || 0) + Number(payrollSummary?._sum?.bonus || 0)).toLocaleString()}`}
                  icon={DollarSign}
                  color="emerald"
                />
                <MetricCard
                  title="Total Net Paid Out"
                  value={`$${Number(payrollSummary?._sum?.netSalary || 0).toLocaleString()}`}
                  icon={DollarSign}
                  color="sky"
                />
              </div>
            </div>
          )}

          {activeTab === "employees" && (
            <DataTable
              columns={[
                { header: "Name", cell: (row) => `${row.firstName} ${row.lastName}` },
                { header: "Code", accessorKey: "employeeCode" },
                { header: "Department", cell: (row) => row.department?.name || "--" },
                { header: "Designation", cell: (row) => row.designation?.title || "--" },
                { header: "Salary", cell: (row) => `$${Number(row.salary).toLocaleString()}` },
                { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
              ]}
              data={employeeReport}
            />
          )}
        </>
      )}
    </div>
  );
}

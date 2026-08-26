import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react"
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Briefcase,
  DollarSign,
  Calendar,
  Clock,
  CalendarOff,
  User,
} from "lucide-react";
import { employeeService } from "../services/employeeService";
import { attendanceService } from "../services/attendanceService";
import { leaveService } from "../services/leaveService";
import { payrollService } from "../services/payrollService";
import StatusBadge from "../components/StatusBadge";
import DataTable from "../components/DataTable";
import Loader from "../components/Loader";
import toast from "react-hot-toast";

export default function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [employee, setEmployee] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  // Tab Data
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [payrolls, setPayrolls] = useState([]);

  useEffect(() => {
    fetchEmployeeDetail();
  }, [id]);

  const fetchEmployeeDetail = async () => {
    setLoading(true);
    try {
      const res = await employeeService.getById(id);
      setEmployee(res.data);

      // Fetch related records
      try {
        const [attRes, leaveRes, payRes] = await Promise.all([
          attendanceService.getAll({ employeeId: id, limit: 10 }),
          leaveService.getEmployeeLeaves(id, { limit: 10 }),
          payrollService.getEmployeePayroll(id, { limit: 10 }),
        ]);
        setAttendance(attRes.data?.attendance || attRes.data || []);
        setLeaves(leaveRes.data?.data || leaveRes.data || []);
        setPayrolls(payRes.data?.data || payRes.data || []);
      } catch {
        // Tab data fail handled gracefully
      }
    } catch (err) {
      toast.error("Employee not found.");
      navigate("/employees");
    } finally {
      setLoading(false);
    }
  };

  const [imageError, setImageError] = useState(false);

  if (loading) return <Loader />;
  if (!employee) return null;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate("/employees")}
        className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Directory
      </button>

      {/* Header Profile Card */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-slate-800 border-2 border-indigo-500/30 overflow-hidden flex items-center justify-center font-bold text-2xl text-indigo-400 shadow-xl">
            {employee.profileImage && !imageError ? (
              <img
                src={employee.profileImage}
                alt=""
                className="w-full h-full object-cover"
                onError={() => setImageError(true)}
              />
            ) : (
              `${employee.firstName?.[0] || ""}${employee.lastName?.[0] || ""}`
            )}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-white">
                {employee.firstName} {employee.lastName}
              </h1>
              <StatusBadge status={employee.status} />
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">Code: {employee.employeeCode}</p>
            <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-indigo-400" /> {employee.department?.name}
              </span>
              <span className="flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-purple-400" /> {employee.designation?.title}
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-sky-400" /> {employee.user?.email}
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-right">
          <p className="text-xs text-slate-400">Basic Monthly Salary</p>
          <p className="text-2xl font-bold text-emerald-400 font-mono">${Number(employee.salary).toLocaleString()}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        {["overview", "attendance", "leaves", "payrolls"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${activeTab === tab
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="font-bold text-sm text-white uppercase tracking-wider border-b border-slate-800 pb-2">
              Personal Information
            </h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-400">Phone</p>
                <p className="font-semibold text-white mt-1">{employee.phone || "N/A"}</p>
              </div>
              <div>
                <p className="text-slate-400">Gender</p>
                <p className="font-semibold text-white mt-1">{employee.gender || "N/A"}</p>
              </div>
              <div>
                <p className="text-slate-400">Date of Birth</p>
                <p className="font-semibold text-white mt-1">
                  {employee.dateOfBirth ? new Date(employee.dateOfBirth).toLocaleDateString() : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Joining Date</p>
                <p className="font-semibold text-white mt-1">
                  {new Date(employee.joiningDate).toLocaleDateString()}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-400">Address</p>
                <p className="font-semibold text-white mt-1">{employee.address || "N/A"}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="font-bold text-sm text-white uppercase tracking-wider border-b border-slate-800 pb-2">
              System Account Credentials
            </h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-400">User Email</p>
                <p className="font-semibold text-white mt-1">{employee.user?.email}</p>
              </div>
              <div>
                <p className="text-slate-400">Username</p>
                <p className="font-semibold text-white mt-1">{employee.user?.username}</p>
              </div>
              <div>
                <p className="text-slate-400">System Role</p>
                <p className="font-semibold text-indigo-400 mt-1 uppercase">
                  {employee.user?.role?.name || "EMPLOYEE"}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Account Status</p>
                <StatusBadge status={employee.user?.status || "ACTIVE"} />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "attendance" && (
        <DataTable
          columns={[
            { header: "Date", cell: (row) => new Date(row.date).toLocaleDateString() },
            { header: "Check In", cell: (row) => (row.checkIn ? new Date(row.checkIn).toLocaleTimeString() : "--") },
            { header: "Check Out", cell: (row) => (row.checkOut ? new Date(row.checkOut).toLocaleTimeString() : "--") },
            { header: "Work Hours", cell: (row) => `${row.workHours || 0} hrs` },
            { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
          ]}
          data={attendance}
        />
      )}

      {activeTab === "leaves" && (
        <DataTable
          columns={[
            { header: "Leave Type", accessorKey: "type" },
            { header: "Start Date", cell: (row) => new Date(row.startDate).toLocaleDateString() },
            { header: "End Date", cell: (row) => new Date(row.endDate).toLocaleDateString() },
            { header: "Total Days", accessorKey: "totalDays" },
            { header: "Reason", accessorKey: "reason" },
            { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
          ]}
          data={leaves}
        />
      )}

      {activeTab === "payrolls" && (
        <DataTable
          columns={[
            { header: "Period", cell: (row) => `${row.month}/${row.year}` },
            { header: "Basic Salary", cell: (row) => `$${Number(row.basicSalary).toLocaleString()}` },
            { header: "Net Salary", cell: (row) => `$${Number(row.netSalary).toLocaleString()}` },
            { header: "Payment Date", cell: (row) => (row.paymentDate ? new Date(row.paymentDate).toLocaleDateString() : "--") },
            { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
          ]}
          data={payrolls}
        />
      )}
    </div>
  );
}

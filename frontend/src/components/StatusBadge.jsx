import React from "react";

const badgeStyles = {
  // General / Status
  ACTIVE: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  INACTIVE: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  SUSPENDED: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  PROBATION: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  ON_LEAVE: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  RESIGNED: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  TERMINATED: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  RETIRED: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",

  // Attendance
  PRESENT: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  ABSENT: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  LATE: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  HALF_DAY: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  LEAVE: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  HOLIDAY: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  WEEKEND: "bg-slate-500/10 text-slate-400 border-slate-500/20",

  // Leave & Payroll & Task Status
  PENDING: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  APPROVED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  REJECTED: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  CANCELLED: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  PAID: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",

  TODO: "bg-slate-500/10 text-slate-300 border-slate-500/20",
  IN_PROGRESS: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  REVIEW: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  COMPLETED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",

  // Priorities
  LOW: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  MEDIUM: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  HIGH: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  URGENT: "bg-rose-500/10 text-rose-400 border-rose-500/20",
};

export default function StatusBadge({ status }) {
  if (!status) return null;

  const style =
    badgeStyles[status.toUpperCase()] ||
    "bg-slate-500/10 text-slate-400 border-slate-500/20";
  const formattedText = status.replace(/_/g, " ");

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${style}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80" />
      {formattedText}
    </span>
  );
}

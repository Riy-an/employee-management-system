import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  Clock,
  CalendarOff,
  CheckSquare,
  DollarSign,
  Activity,
  Monitor,
  BarChart3,
  UserCircle,
} from "lucide-react";
import { authService } from "../services/authService";

export default function Sidebar() {
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === "ADMIN";

  const navItems = [
    { label: "Dashboard", path: "/", icon: LayoutDashboard, public: true },
    { label: "My Profile", path: "/profile", icon: UserCircle, public: true },
    { label: "Employees", path: "/employees", icon: Users, adminOnly: true },
    { label: "Departments", path: "/departments", icon: Building2, adminOnly: true },
    { label: "Designations", path: "/designations", icon: Briefcase, adminOnly: true },
    { label: "Attendance", path: "/attendance", icon: Clock, public: true },
    { label: "Leave Requests", path: "/leave", icon: CalendarOff, public: true },
    { label: "Tasks", path: "/task", icon: CheckSquare, public: true },
    { label: "Payroll", path: "/payroll", icon: DollarSign, adminOnly: true },
    { label: "Activity Logs", path: "/activity", icon: Activity, adminOnly: true },
    { label: "Screenshots", path: "/screenshots", icon: Monitor, adminOnly: true },
    { label: "Reports", path: "/reports", icon: BarChart3, adminOnly: true },
  ];

  const filteredNav = navItems.filter((item) => item.public || (item.adminOnly && isAdmin));

  return (
    <aside className="w-64 flex-shrink-0 border-r border-slate-800 bg-slate-900/90 flex flex-col h-screen sticky top-0 backdrop-blur-xl">
      {/* Brand Logo */}
      <div className="flex h-16 items-center px-6 border-b border-slate-800 gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-bold text-sm text-white tracking-wide">EMS Portal</h1>
          <p className="text-[10px] text-slate-400 font-medium">Employee Management and Workforce Monitoring System</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Navigation Menu
        </div>
        {filteredNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer info */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-[10px] text-slate-500 text-center">
        Employee System &copy; 2026
      </div>
    </aside>
  );
}

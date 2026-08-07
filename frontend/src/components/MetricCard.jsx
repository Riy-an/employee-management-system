import React from "react";

export default function MetricCard({ title, value, icon: Icon, trend, color = "indigo", subtitle }) {
  const colorGradients = {
    indigo: "from-indigo-500/20 to-purple-500/5 text-indigo-400 border-indigo-500/20",
    emerald: "from-emerald-500/20 to-teal-500/5 text-emerald-400 border-emerald-500/20",
    sky: "from-sky-500/20 to-blue-500/5 text-sky-400 border-sky-500/20",
    amber: "from-amber-500/20 to-orange-500/5 text-amber-400 border-amber-500/20",
    rose: "from-rose-500/20 to-pink-500/5 text-rose-400 border-rose-500/20",
  };

  const selectedColor = colorGradients[color] || colorGradients.indigo;

  return (
    <div className={`relative overflow-hidden rounded-2xl glass-panel p-6 border bg-gradient-to-br ${selectedColor} transition-all duration-300 hover:scale-[1.02]`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</h3>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/50 shadow-inner">
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-xs font-medium text-emerald-400">
          <span>{trend}</span>
        </div>
      )}
    </div>
  );
}

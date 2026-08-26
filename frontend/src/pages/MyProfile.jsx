import React, { useEffect, useState } from "react";
import { User, Mail, Phone, Building2, Briefcase, Calendar, ShieldCheck } from "lucide-react";
import { employeeService } from "../services/employeeService";
import StatusBadge from "../components/StatusBadge";
import Loader from "../components/Loader";
import toast from "react-hot-toast";

export default function MyProfile() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await employeeService.getProfile();
      setProfile(res.data);
    } catch (err) {
      toast.error("Could not load employee profile.");
    } finally {
      setLoading(false);
    }
  };

  const [imageError, setImageError] = useState(false);

  if (loading) return <Loader />;

  if (!profile) {
    return (
      <div className="glass-panel p-8 rounded-3xl text-center">
        <User className="w-12 h-12 text-slate-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white">No Employee Profile Found</h3>
        <p className="text-xs text-slate-400 mt-1">Your user account is not linked to an active employee record.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-center gap-6">
        <div className="w-24 h-24 rounded-2xl bg-slate-800 border-2 border-indigo-500/40 overflow-hidden flex items-center justify-center font-bold text-3xl text-indigo-400 shadow-xl">
          {profile.profileImage && !imageError ? (
            <img
              src={profile.profileImage}
              alt=""
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`
          )}
        </div>
        <div className="text-center md:text-left flex-1">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <h1 className="text-3xl font-extrabold text-white">
              {profile.firstName} {profile.lastName}
            </h1>
            <StatusBadge status={profile.status} />
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">Employee Code: {profile.employeeCode}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="font-bold text-sm text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            Work Details
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50">
              <span className="text-slate-400 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-indigo-400" /> Department
              </span>
              <span className="font-semibold text-white">{profile.department?.name || "N/A"}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50">
              <span className="text-slate-400 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-purple-400" /> Designation
              </span>
              <span className="font-semibold text-white">{profile.designation?.title || "N/A"}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50">
              <span className="text-slate-400 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-sky-400" /> Joining Date
              </span>
              <span className="font-semibold text-white">
                {new Date(profile.joiningDate).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="font-bold text-sm text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            Personal & Account
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50">
              <span className="text-slate-400 flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-400" /> Email
              </span>
              <span className="font-semibold text-white">{profile.user?.email}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50">
              <span className="text-slate-400 flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400" /> Phone
              </span>
              <span className="font-semibold text-white">{profile.phone || "N/A"}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50">
              <span className="text-slate-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400" /> Account Role
              </span>
              <span className="font-semibold text-amber-400 uppercase">{profile.user?.role?.name}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

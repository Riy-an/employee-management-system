import React, { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Briefcase } from "lucide-react";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import Loader from "../components/Loader";
import { designationService } from "../services/designationService";
import toast from "react-hot-toast";

export default function Designations() {
  const [loading, setLoading] = useState(true);
  const [designations, setDesignations] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDesig, setSelectedDesig] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });

  useEffect(() => {
    fetchDesignations(pagination.page, search);
  }, [pagination.page, search]);

  const fetchDesignations = async (page = 1, searchQuery = "") => {
    setLoading(true);
    try {
      const res = await designationService.getAll({ page, limit: 10, search: searchQuery });
      setDesignations(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch {
      toast.error("Failed to load designations.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setSelectedDesig(null);
    setFormData({ title: "", description: "" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (desig) => {
    setSelectedDesig(desig);
    setFormData({
      title: desig.title || "",
      description: desig.description || "",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (selectedDesig) {
        await designationService.update(selectedDesig.id, formData);
        toast.success("Designation updated successfully.");
      } else {
        await designationService.create(formData);
        toast.success("Designation created successfully.");
      }
      setIsModalOpen(false);
      fetchDesignations(pagination.page, search);
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this designation?")) return;
    try {
      await designationService.delete(id);
      toast.success("Designation deleted successfully.");
      fetchDesignations(pagination.page, search);
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed.");
    }
  };

  const columns = [
    {
      header: "Designation Title",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-white">{row.title}</p>
            <p className="text-xs text-slate-400">{row.description || "No description"}</p>
          </div>
        </div>
      ),
    },
    {
      header: "Assigned Employees",
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-indigo-400 border border-slate-700">
          {row._count?.employees ?? 0} Staff
        </span>
      ),
    },
    {
      header: "Created Date",
      cell: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      header: "Actions",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenEdit(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(row.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Designations</h1>
          <p className="text-xs text-slate-400 mt-1">Manage job roles and titles across the organization</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30"
        >
          <Plus className="w-4 h-4" /> Add Designation
        </button>
      </div>

      <DataTable
        columns={columns}
        data={designations}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by title..."
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedDesig ? "Edit Designation" : "Add New Designation"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Designation Title *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Senior Software Engineer"
              className="w-full px-3 py-2 rounded-xl glass-input text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl glass-input text-xs"
            />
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
              {submitting ? "Saving..." : selectedDesig ? "Save Changes" : "Create Designation"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

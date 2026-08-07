import React, { useEffect, useState } from "react";
import { Plus, CheckSquare, MessageSquare, Trash2, Calendar, User, Send, LayoutGrid, List } from "lucide-react";
import DataTable from "../components/DataTable";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";
import Loader from "../components/Loader";
import { taskService } from "../services/taskService";
import { employeeService } from "../services/employeeService";
import { authService } from "../services/authService";
import toast from "react-hot-toast";

export default function Task() {
  const currentUser = authService.getCurrentUser();
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [viewMode, setViewMode] = useState("kanban"); // 'kanban' or 'list'

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    assignedToId: "",
    dueDate: "",
  });

  useEffect(() => {
    fetchEmployees();
    fetchTasks();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await employeeService.getAll({ limit: 100 });
      const list = res.data?.employees || [];
      setEmployees(list);
      if (list.length > 0) {
        setFormData((prev) => ({ ...prev, assignedToId: list[0].user?.id || list[0].userId }));
      }
    } catch {
      // ignore
    }
  };

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await taskService.getAll({ limit: 100 });
      setTasks(res.data || []);
    } catch {
      toast.error("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await taskService.create(formData);
      toast.success("Task created successfully!");
      setIsCreateModalOpen(false);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create task.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskService.updateStatus(taskId, newStatus);
      toast.success(`Task status changed to ${newStatus}`);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || "Status update failed.");
    }
  };

  const handleOpenComments = async (task) => {
    setSelectedTask(task);
    setIsCommentsOpen(true);
    try {
      const res = await taskService.getComments(task.id);
      setComments(res.data || []);
    } catch {
      setComments([]);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTask) return;
    try {
      const res = await taskService.addComment(selectedTask.id, newComment);
      setComments((prev) => [...prev, res.data]);
      setNewComment("");
      toast.success("Comment added.");
    } catch (err) {
      toast.error("Failed to add comment.");
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await taskService.delete(id);
      toast.success("Task deleted.");
      fetchTasks();
    } catch (err) {
      toast.error("Delete failed.");
    }
  };

  const kanbanColumns = [
    { title: "To Do", status: "TODO", border: "border-slate-700" },
    { title: "In Progress", status: "IN_PROGRESS", border: "border-indigo-500/40" },
    { title: "In Review", status: "REVIEW", border: "border-purple-500/40" },
    { title: "Completed", status: "COMPLETED", border: "border-emerald-500/40" },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Task Management</h1>
          <p className="text-xs text-slate-400 mt-1">Assign, track, and review team task workflows</p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-2 rounded-lg transition-colors ${viewMode === "kanban" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-colors ${viewMode === "list" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30"
          >
            <Plus className="w-4 h-4" /> Create New Task
          </button>
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : viewMode === "kanban" ? (
        /* Kanban Board View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {kanbanColumns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.status);
            return (
              <div key={col.status} className={`glass-panel rounded-2xl p-4 border ${col.border} flex flex-col h-[70vh]`}>
                <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                  <h3 className="font-bold text-sm text-white">{col.title}</h3>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-slate-300">
                    {colTasks.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="glass-card rounded-xl p-4 border border-slate-800 space-y-3 group hover:border-indigo-500/40 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-xs text-white group-hover:text-indigo-300 transition-colors">
                          {task.title}
                        </h4>
                        <StatusBadge status={task.priority} />
                      </div>

                      {task.description && (
                        <p className="text-[11px] text-slate-400 line-clamp-2">{task.description}</p>
                      )}

                      <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3 text-indigo-400" /> {task.assignedTo?.username || "Assigned"}
                        </span>
                        {task.dueDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-amber-400" /> {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {/* Card Actions */}
                      <div className="flex items-center justify-between pt-2">
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task.id, e.target.value)}
                          className="bg-slate-900 border border-slate-700 text-[10px] rounded-lg px-2 py-1 text-slate-300"
                        >
                          <option value="TODO">To Do</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="REVIEW">Review</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenComments(task)}
                            className="p-1 rounded text-slate-400 hover:text-indigo-400"
                            title="Comments"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1 rounded text-slate-400 hover:text-rose-400"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {colTasks.length === 0 && (
                    <div className="text-center text-xs text-slate-500 py-8">No tasks</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <DataTable
          columns={[
            { header: "Task Title", cell: (row) => <span className="font-semibold text-white">{row.title}</span> },
            { header: "Assigned To", cell: (row) => row.assignedTo?.username || "--" },
            { header: "Priority", cell: (row) => <StatusBadge status={row.priority} /> },
            { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
            { header: "Due Date", cell: (row) => (row.dueDate ? new Date(row.dueDate).toLocaleDateString() : "--") },
            {
              header: "Actions",
              cell: (row) => (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenComments(row)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteTask(row.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ),
            },
          ]}
          data={tasks}
        />
      )}

      {/* Create Task Modal */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create New Task">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Task Title *</label>
            <input
              type="text"
              required
              minLength={3}
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Implement API Endpoint"
              className="w-full px-3 py-2 rounded-xl glass-input text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Task details and instructions..."
              className="w-full px-3 py-2 rounded-xl glass-input text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Priority *</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Assign To *</label>
              <select
                required
                value={formData.assignedToId}
                onChange={(e) => setFormData({ ...formData, assignedToId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.user?.id || emp.userId}>
                    {emp.firstName} {emp.lastName} ({emp.user?.username})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Due Date</label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl glass-input text-xs"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30"
            >
              {submitting ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Task Comments Modal */}
      <Modal isOpen={isCommentsOpen} onClose={() => setIsCommentsOpen(false)} title={`Task Comments — ${selectedTask?.title || ""}`}>
        <div className="space-y-4">
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {comments.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="font-semibold text-indigo-400">{c.user?.username || "User"}</span>
                  <span className="text-[10px]">{new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-slate-200">{c.comment}</p>
              </div>
            ))}
            {comments.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No comments yet.</p>}
          </div>

          <form onSubmit={handleAddComment} className="flex gap-2 pt-2 border-t border-slate-800">
            <input
              type="text"
              required
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 px-3 py-2 rounded-xl glass-input text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </Modal>
    </div>
  );
}

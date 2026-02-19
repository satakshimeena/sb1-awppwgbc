import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, CheckSquare, Circle, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Task = Database['public']['Tables']['tasks']['Row'];
type TaskInsert = Database['public']['Tables']['tasks']['Insert'];
type Goal = Database['public']['Tables']['goals']['Row'];

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState<Partial<TaskInsert>>({
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    deadline: '',
    goal_id: null,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tasksRes, goalsRes] = await Promise.all([
        supabase.from('tasks').select('*').order('created_at', { ascending: false }),
        supabase.from('goals').select('*').eq('status', 'active'),
      ]);

      if (tasksRes.data) setTasks(tasksRes.data);
      if (goalsRes.data) setGoals(goalsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingTask) {
        const { error } = await supabase
          .from('tasks')
          .update(formData)
          .eq('id', editingTask.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('tasks')
          .insert([formData as TaskInsert]);

        if (error) throw error;
      }

      setShowModal(false);
      setEditingTask(null);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleToggleStatus = async (task: Task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', task.id);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      deadline: task.deadline || '',
      goal_id: task.goal_id,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      status: 'pending',
      deadline: '',
      goal_id: null,
    });
  };

  const getPriorityColor = (priority: string) => {
    return priority === 'high' ? 'rose' : priority === 'medium' ? 'amber' : 'emerald';
  };

  const getGoalName = (goalId: string | null) => {
    if (!goalId) return null;
    const goal = goals.find((g) => g.id === goalId);
    return goal?.title;
  };

  const groupedTasks = {
    pending: tasks.filter((t) => t.status === 'pending'),
    in_progress: tasks.filter((t) => t.status === 'in_progress'),
    completed: tasks.filter((t) => t.status === 'completed'),
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-amber-200/60">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Tasks</h2>
          <p className="text-amber-200/60 mt-1">Organize and complete your action items</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingTask(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-black font-medium px-6 py-3 rounded-xl transition-colors shadow-lg shadow-amber-500/30"
        >
          <Plus size={20} />
          New Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-12 text-center border border-amber-500/10">
          <CheckSquare size={48} className="text-amber-400/50 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No tasks yet</h3>
          <p className="text-amber-200/60 mb-6">Start organizing your work by creating tasks</p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-amber-400 hover:bg-amber-500 text-black font-medium px-6 py-3 rounded-xl transition-colors"
          >
            Create Your First Task
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {(['pending', 'in_progress', 'completed'] as const).map((status) => (
            <div key={status} className="space-y-4">
              <div className="bg-black/20 backdrop-blur-sm rounded-xl p-4 border border-amber-500/10">
                <h3 className="text-lg font-semibold text-white capitalize flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    status === 'completed' ? 'bg-emerald-400' :
                    status === 'in_progress' ? 'bg-amber-400' :
                    'bg-rose-400'
                  }`} />
                  {status.replace('_', ' ')}
                  <span className="text-sm text-amber-200/60 ml-auto">
                    {groupedTasks[status].length}
                  </span>
                </h3>
              </div>

              <div className="space-y-3">
                {groupedTasks[status].map((task) => {
                  const priorityColor = getPriorityColor(task.priority);
                  const goalName = getGoalName(task.goal_id);

                  return (
                    <div
                      key={task.id}
                      className="bg-black/20 backdrop-blur-sm rounded-xl p-4 border border-amber-500/10 hover:border-amber-500/30 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => handleToggleStatus(task)}
                          className={`mt-1 ${
                            task.status === 'completed'
                              ? 'text-emerald-400'
                              : 'text-amber-200/40 hover:text-amber-200'
                          } transition-colors`}
                        >
                          {task.status === 'completed' ? (
                            <CheckSquare size={20} />
                          ) : (
                            <Circle size={20} />
                          )}
                        </button>

                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h4 className={`font-medium ${
                              task.status === 'completed'
                                ? 'text-amber-200/50 line-through'
                                : 'text-white'
                            }`}>
                              {task.title}
                            </h4>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEdit(task)}
                                className="text-amber-400 hover:text-amber-300 transition-colors"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={() => handleDelete(task.id)}
                                className="text-rose-400 hover:text-rose-300 transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>

                          {task.description && (
                            <p className="text-amber-200/60 text-sm mb-2">{task.description}</p>
                          )}

                          <div className="flex flex-wrap gap-2 items-center">
                            <span className={`text-xs px-2 py-1 rounded-full bg-${priorityColor}-400/20 text-${priorityColor}-200 capitalize`}>
                              {task.priority}
                            </span>

                            {goalName && (
                              <span className="text-xs px-2 py-1 rounded-full bg-blue-400/20 text-blue-200">
                                {goalName}
                              </span>
                            )}

                            {task.deadline && (
                              <span className="text-xs text-amber-200/60 flex items-center gap-1">
                                <Calendar size={12} />
                                {new Date(task.deadline).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-stone-900 rounded-2xl p-8 max-w-2xl w-full border border-amber-500/20 shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-6">
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-amber-200/70 text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white placeholder-amber-200/30 focus:outline-none focus:border-amber-500/50"
                  placeholder="e.g., Complete project proposal"
                />
              </div>

              <div>
                <label className="block text-amber-200/70 text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white placeholder-amber-200/30 focus:outline-none focus:border-amber-500/50 h-24 resize-none"
                  placeholder="Describe the task..."
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-amber-200/70 text-sm font-medium mb-2">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                    className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500/50"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-amber-200/70 text-sm font-medium mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500/50"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-amber-200/70 text-sm font-medium mb-2">Deadline</label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-amber-200/70 text-sm font-medium mb-2">
                  Link to Goal (Optional)
                </label>
                <select
                  value={formData.goal_id || ''}
                  onChange={(e) => setFormData({ ...formData, goal_id: e.target.value || null })}
                  className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500/50"
                >
                  <option value="">No goal</option>
                  {goals.map((goal) => (
                    <option key={goal.id} value={goal.id}>
                      {goal.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingTask(null);
                    resetForm();
                  }}
                  className="flex-1 bg-white/5 hover:bg-white/10 text-white font-medium px-6 py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-amber-400 hover:bg-amber-500 text-black font-medium px-6 py-3 rounded-xl transition-colors shadow-lg shadow-amber-500/30"
                >
                  {editingTask ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

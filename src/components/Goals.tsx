import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Target, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Goal = Database['public']['Tables']['goals']['Row'];
type GoalInsert = Database['public']['Tables']['goals']['Insert'];

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [formData, setFormData] = useState<Partial<GoalInsert>>({
    title: '',
    description: '',
    category: 'personal',
    progress: 0,
    deadline: '',
  });

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setGoals(data);
    } catch (error) {
      console.error('Error loading goals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingGoal) {
        const { error } = await supabase
          .from('goals')
          .update(formData)
          .eq('id', editingGoal.id);

        if (error) throw error;

        if (formData.progress === 100) {
          await supabase
            .from('rewards')
            .update({ is_unlocked: true })
            .eq('goal_id', editingGoal.id);
        }
      } else {
        const { error } = await supabase
          .from('goals')
          .insert([formData as GoalInsert]);

        if (error) throw error;
      }

      setShowModal(false);
      setEditingGoal(null);
      resetForm();
      loadGoals();
    } catch (error) {
      console.error('Error saving goal:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this goal?')) return;

    try {
      const { error } = await supabase.from('goals').delete().eq('id', id);
      if (error) throw error;
      loadGoals();
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setFormData({
      title: goal.title,
      description: goal.description,
      category: goal.category,
      progress: goal.progress,
      deadline: goal.deadline || '',
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: 'personal',
      progress: 0,
      deadline: '',
    });
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      finance: 'emerald',
      health: 'rose',
      career: 'blue',
      skill: 'purple',
      personal: 'amber',
    };
    return colors[category as keyof typeof colors] || 'amber';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-amber-200/60">Loading goals...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Goals</h2>
          <p className="text-amber-200/60 mt-1">Track and achieve your life goals</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingGoal(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-black font-medium px-6 py-3 rounded-xl transition-colors shadow-lg shadow-amber-500/30"
        >
          <Plus size={20} />
          New Goal
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-12 text-center border border-amber-500/10">
          <Target size={48} className="text-amber-400/50 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No goals yet</h3>
          <p className="text-amber-200/60 mb-6">Start your growth journey by creating your first goal</p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-amber-400 hover:bg-amber-500 text-black font-medium px-6 py-3 rounded-xl transition-colors"
          >
            Create Your First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => {
            const color = getCategoryColor(goal.category);
            return (
              <div
                key={goal.id}
                className="bg-black/20 backdrop-blur-sm rounded-2xl p-6 border border-amber-500/10 hover:border-amber-500/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <span className={`text-xs px-3 py-1 rounded-full bg-${color}-400/20 text-${color}-200 capitalize`}>
                    {goal.category}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(goal)}
                      className="text-amber-400 hover:text-amber-300 transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(goal.id)}
                      className="text-rose-400 hover:text-rose-300 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3 className="text-xl font-semibold text-white mb-2">{goal.title}</h3>
                {goal.description && (
                  <p className="text-amber-200/60 text-sm mb-4 line-clamp-2">{goal.description}</p>
                )}

                {goal.deadline && (
                  <div className="flex items-center gap-2 text-amber-200/60 text-sm mb-4">
                    <Calendar size={14} />
                    <span>{new Date(goal.deadline).toLocaleDateString()}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-amber-200/60">Progress</span>
                    <span className="text-white font-medium">{goal.progress}%</span>
                  </div>
                  <div className="h-2 bg-black/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-500"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </div>

                {goal.progress === 100 && (
                  <div className="mt-4 bg-emerald-500/20 border border-emerald-500/30 rounded-lg p-3 text-center">
                    <span className="text-emerald-200 text-sm font-medium">Completed!</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-stone-900 rounded-2xl p-8 max-w-2xl w-full border border-amber-500/20 shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-6">
              {editingGoal ? 'Edit Goal' : 'Create New Goal'}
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
                  placeholder="e.g., Save $10,000"
                />
              </div>

              <div>
                <label className="block text-amber-200/70 text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white placeholder-amber-200/30 focus:outline-none focus:border-amber-500/50 h-24 resize-none"
                  placeholder="Describe your goal..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-amber-200/70 text-sm font-medium mb-2">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500/50"
                  >
                    <option value="finance">Finance</option>
                    <option value="health">Health</option>
                    <option value="career">Career</option>
                    <option value="skill">Skill</option>
                    <option value="personal">Personal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-amber-200/70 text-sm font-medium mb-2">Progress (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.progress}
                    onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) || 0 })}
                    className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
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

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingGoal(null);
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
                  {editingGoal ? 'Update Goal' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

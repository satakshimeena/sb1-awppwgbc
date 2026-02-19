import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Award, Lock, Unlock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Reward = Database['public']['Tables']['rewards']['Row'];
type RewardInsert = Database['public']['Tables']['rewards']['Insert'];
type Goal = Database['public']['Tables']['goals']['Row'];

export default function Rewards() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);
  const [formData, setFormData] = useState<Partial<RewardInsert>>({
    title: '',
    description: '',
    goal_id: null,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [rewardsRes, goalsRes] = await Promise.all([
        supabase.from('rewards').select('*').order('created_at', { ascending: false }),
        supabase.from('goals').select('*'),
      ]);

      if (rewardsRes.data) setRewards(rewardsRes.data);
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
      if (editingReward) {
        const { error } = await supabase
          .from('rewards')
          .update(formData)
          .eq('id', editingReward.id);

        if (error) throw error;
      } else {
        const goalId = formData.goal_id;
        if (goalId) {
          const goal = goals.find((g) => g.id === goalId);
          const isUnlocked = goal ? goal.progress === 100 : false;

          const { error } = await supabase
            .from('rewards')
            .insert([{ ...formData, is_unlocked: isUnlocked } as RewardInsert]);

          if (error) throw error;
        }
      }

      setShowModal(false);
      setEditingReward(null);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error saving reward:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this reward?')) return;

    try {
      const { error } = await supabase.from('rewards').delete().eq('id', id);
      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error deleting reward:', error);
    }
  };

  const handleEdit = (reward: Reward) => {
    setEditingReward(reward);
    setFormData({
      title: reward.title,
      description: reward.description,
      goal_id: reward.goal_id,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      goal_id: null,
    });
  };

  const getGoalInfo = (goalId: string | null) => {
    if (!goalId) return null;
    return goals.find((g) => g.id === goalId);
  };

  const unlockedRewards = rewards.filter((r) => r.is_unlocked);
  const lockedRewards = rewards.filter((r) => !r.is_unlocked);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-amber-200/60">Loading rewards...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Rewards</h2>
          <p className="text-amber-200/60 mt-1">Celebrate your achievements</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingReward(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-black font-medium px-6 py-3 rounded-xl transition-colors shadow-lg shadow-amber-500/30"
        >
          <Plus size={20} />
          New Reward
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-amber-500/20 to-amber-600/10 backdrop-blur-sm rounded-2xl p-6 border border-amber-500/20">
          <div className="flex items-center gap-3 mb-2">
            <Award size={24} className="text-amber-400" />
            <h3 className="text-amber-200/70 font-medium">Total Rewards</h3>
          </div>
          <p className="text-3xl font-bold text-white">{rewards.length}</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 backdrop-blur-sm rounded-2xl p-6 border border-emerald-500/20">
          <div className="flex items-center gap-3 mb-2">
            <Unlock size={24} className="text-emerald-400" />
            <h3 className="text-emerald-200/70 font-medium">Unlocked</h3>
          </div>
          <p className="text-3xl font-bold text-white">{unlockedRewards.length}</p>
        </div>

        <div className="bg-gradient-to-br from-rose-500/20 to-rose-600/10 backdrop-blur-sm rounded-2xl p-6 border border-rose-500/20">
          <div className="flex items-center gap-3 mb-2">
            <Lock size={24} className="text-rose-400" />
            <h3 className="text-rose-200/70 font-medium">Locked</h3>
          </div>
          <p className="text-3xl font-bold text-white">{lockedRewards.length}</p>
        </div>
      </div>

      {rewards.length === 0 ? (
        <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-12 text-center border border-amber-500/10">
          <Award size={48} className="text-amber-400/50 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No rewards yet</h3>
          <p className="text-amber-200/60 mb-6">Create rewards to motivate yourself</p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-amber-400 hover:bg-amber-500 text-black font-medium px-6 py-3 rounded-xl transition-colors"
          >
            Create Your First Reward
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {unlockedRewards.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Unlock size={20} className="text-emerald-400" />
                Unlocked Rewards
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {unlockedRewards.map((reward) => {
                  const goal = getGoalInfo(reward.goal_id);
                  return (
                    <div
                      key={reward.id}
                      className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 backdrop-blur-sm rounded-2xl p-6 border border-emerald-500/30"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="bg-emerald-400 rounded-xl p-3">
                          <Award size={24} className="text-black" />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(reward)}
                            className="text-emerald-300 hover:text-emerald-200 transition-colors"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(reward.id)}
                            className="text-rose-400 hover:text-rose-300 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <h4 className="text-lg font-semibold text-white mb-2">{reward.title}</h4>
                      {reward.description && (
                        <p className="text-emerald-200/70 text-sm mb-3">{reward.description}</p>
                      )}

                      {goal && (
                        <div className="bg-black/20 rounded-lg p-2">
                          <p className="text-xs text-emerald-200/60">Earned from: {goal.title}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {lockedRewards.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Lock size={20} className="text-rose-400" />
                Locked Rewards
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {lockedRewards.map((reward) => {
                  const goal = getGoalInfo(reward.goal_id);
                  return (
                    <div
                      key={reward.id}
                      className="bg-black/20 backdrop-blur-sm rounded-2xl p-6 border border-rose-500/20 relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
                        <Lock size={48} className="text-rose-400/50" />
                      </div>

                      <div className="relative">
                        <div className="flex items-start justify-between mb-4">
                          <div className="bg-rose-400/20 rounded-xl p-3">
                            <Award size={24} className="text-rose-400" />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(reward)}
                              className="text-amber-400 hover:text-amber-300 transition-colors"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(reward.id)}
                              className="text-rose-400 hover:text-rose-300 transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>

                        <h4 className="text-lg font-semibold text-white mb-2">{reward.title}</h4>
                        {reward.description && (
                          <p className="text-amber-200/60 text-sm mb-3">{reward.description}</p>
                        )}

                        {goal && (
                          <div className="bg-black/20 rounded-lg p-2">
                            <p className="text-xs text-amber-200/60 mb-1">Complete: {goal.title}</p>
                            <div className="h-1.5 bg-black/30 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-amber-400 to-amber-500"
                                style={{ width: `${goal.progress}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-stone-900 rounded-2xl p-8 max-w-2xl w-full border border-amber-500/20 shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-6">
              {editingReward ? 'Edit Reward' : 'Create New Reward'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-amber-200/70 text-sm font-medium mb-2">Reward Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white placeholder-amber-200/30 focus:outline-none focus:border-amber-500/50"
                  placeholder="e.g., Weekend trip to the beach"
                />
              </div>

              <div>
                <label className="block text-amber-200/70 text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white placeholder-amber-200/30 focus:outline-none focus:border-amber-500/50 h-24 resize-none"
                  placeholder="Describe your reward..."
                />
              </div>

              <div>
                <label className="block text-amber-200/70 text-sm font-medium mb-2">
                  Link to Goal (Required)
                </label>
                <select
                  required
                  value={formData.goal_id || ''}
                  onChange={(e) => setFormData({ ...formData, goal_id: e.target.value || null })}
                  className="w-full bg-black/30 border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500/50"
                >
                  <option value="">Select a goal</option>
                  {goals.map((goal) => (
                    <option key={goal.id} value={goal.id}>
                      {goal.title} ({goal.progress}%)
                    </option>
                  ))}
                </select>
                <p className="text-amber-200/40 text-xs mt-2">
                  Reward unlocks when the goal reaches 100% progress
                </p>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingReward(null);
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
                  {editingReward ? 'Update Reward' : 'Create Reward'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

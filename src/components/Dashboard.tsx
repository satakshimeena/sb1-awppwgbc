import { useEffect, useState, useRef } from 'react';
import { Target, CheckSquare, Award, TrendingUp, Calendar, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Goal = Database['public']['Tables']['goals']['Row'];
type Task = Database['public']['Tables']['tasks']['Row'];
type Reward = Database['public']['Tables']['rewards']['Row'];
type Tip = Database['public']['Tables']['tips']['Row'];

interface CardHoverState {
  goals?: boolean;
  tasks?: boolean;
  rewards?: boolean;
  progress?: boolean;
}

export default function Dashboard() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [tipOfTheDay, setTipOfTheDay] = useState<Tip | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoverState, setHoverState] = useState<CardHoverState>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [goalsRes, tasksRes, rewardsRes, tipsRes] = await Promise.all([
        supabase.from('goals').select('*').eq('status', 'active').order('created_at', { ascending: false }),
        supabase.from('tasks').select('*').eq('status', 'pending').order('deadline', { ascending: true }),
        supabase.from('rewards').select('*').eq('is_unlocked', false),
        supabase.from('tips').select('*').limit(10),
      ]);

      if (goalsRes.data) setGoals(goalsRes.data);
      if (tasksRes.data) setTasks(tasksRes.data);
      if (rewardsRes.data) setRewards(rewardsRes.data);
      if (tipsRes.data && tipsRes.data.length > 0) {
        const randomTip = tipsRes.data[Math.floor(Math.random() * tipsRes.data.length)];
        setTipOfTheDay(randomTip);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>, cardKey: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;
    e.currentTarget.style.setProperty('--mouse-x', `${xPercent}%`);
    e.currentTarget.style.setProperty('--mouse-y', `${yPercent}%`);
  };

  const averageProgress = goals.length > 0
    ? Math.round(goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length)
    : 0;

  const highPriorityTasks = tasks.filter(t => t.priority === 'high');
  const tasksWithDeadline = tasks.filter(t => t.deadline).sort((a, b) =>
    new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime()
  );

  const todaysTasks = tasks.filter(task => {
    if (!task.deadline) return false;
    const today = new Date().toISOString().split('T')[0];
    return task.deadline === today;
  });

  const completedGoals = goals.filter(g => g.progress === 100).length;
  const getProgressStatus = (avg: number) => {
    if (avg >= 80) return { label: 'Excellent Progress', color: 'emerald' };
    if (avg >= 50) return { label: 'On Track', color: 'amber' };
    return { label: 'Needs Attention', color: 'rose' };
  };

  const progressStatus = getProgressStatus(averageProgress);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-amber-200/60">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl backdrop-blur-xl premium-card metallic-border p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-stone-900 to-black -z-10" />
        <h2 className="text-5xl font-extralight text-white mb-3 tracking-tight">Welcome Back!</h2>
        <p className="text-amber-200/70 text-lg leading-relaxed">Ready to elevate your growth journey?</p>
        <div className="flex items-center gap-2 mt-6 text-amber-200/60">
          <Calendar size={16} />
          <span className="text-sm">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          ref={(el) => (cardRefs.current.goals = el)}
          onMouseMove={(e) => handleCardMouseMove(e, 'goals')}
          onMouseEnter={() => setHoverState({ ...hoverState, goals: true })}
          onMouseLeave={() => setHoverState({ ...hoverState, goals: false })}
          className="relative overflow-hidden rounded-2xl backdrop-blur-xl premium-card metallic-border p-6 premium-card-hover group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-stone-900 to-black -z-10" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gradient-to-br from-amber-400/40 to-amber-500/30 rounded-xl p-3 group-hover:from-amber-400/60 group-hover:to-amber-500/50 transition-all duration-300">
                <Target size={22} className="text-amber-200" />
              </div>
              <div>
                <h3 className="text-amber-200/70 text-xs font-semibold uppercase tracking-widest">Active Goals</h3>
                <p className="text-amber-200/40 text-xs mt-0.5">In Progress</p>
              </div>
            </div>
            <p className="text-4xl font-light text-white mb-4 tracking-tight">{goals.length}</p>

            {hoverState.goals && (
              <div className="popout-base">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-200/70 text-sm">Total Active</span>
                    <span className="text-white font-medium">{goals.length}</span>
                  </div>
                  {goals.length > 0 && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-amber-200/70 text-sm">Completed</span>
                        <span className="text-emerald-400 font-medium">{completedGoals}</span>
                      </div>
                      {goals.length > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-amber-200/70 text-sm">Next Deadline</span>
                          <span className="text-white text-sm font-medium">
                            {goals
                              .filter(g => g.deadline)
                              .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())[0]
                              ?.deadline
                              ? new Date(
                                  goals
                                    .filter(g => g.deadline)
                                    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())[0]
                                    .deadline!
                                ).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                              : 'No deadline'}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                  <button className="w-full mt-4 flex items-center justify-center gap-2 text-amber-200 text-sm hover:text-amber-100 transition-colors">
                    View Goals <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div
          ref={(el) => (cardRefs.current.tasks = el)}
          onMouseMove={(e) => handleCardMouseMove(e, 'tasks')}
          onMouseEnter={() => setHoverState({ ...hoverState, tasks: true })}
          onMouseLeave={() => setHoverState({ ...hoverState, tasks: false })}
          className="relative overflow-hidden rounded-2xl backdrop-blur-xl premium-card metallic-border p-6 premium-card-hover group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-stone-900 to-black -z-10" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gradient-to-br from-emerald-400/40 to-emerald-500/30 rounded-xl p-3 group-hover:from-emerald-400/60 group-hover:to-emerald-500/50 transition-all duration-300">
                <CheckSquare size={22} className="text-emerald-200" />
              </div>
              <div>
                <h3 className="text-emerald-200/70 text-xs font-semibold uppercase tracking-widest">Pending Tasks</h3>
                <p className="text-emerald-200/40 text-xs mt-0.5">To Complete</p>
              </div>
            </div>
            <p className="text-4xl font-light text-white mb-4 tracking-tight">{tasks.length}</p>

            {hoverState.tasks && (
              <div className="popout-base">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-200/70 text-sm">Total Pending</span>
                    <span className="text-white font-medium">{tasks.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-amber-200/70 text-sm">High Priority</span>
                    <span className="text-rose-300 font-medium">{highPriorityTasks.length}</span>
                  </div>
                  {tasksWithDeadline.length > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-amber-200/70 text-sm">Due Soon</span>
                      <span className="text-amber-200 text-sm font-medium">
                        {new Date(tasksWithDeadline[0].deadline!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  )}
                  <button className="w-full mt-4 flex items-center justify-center gap-2 text-emerald-200 text-sm hover:text-emerald-100 transition-colors">
                    View Tasks <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div
          ref={(el) => (cardRefs.current.rewards = el)}
          onMouseMove={(e) => handleCardMouseMove(e, 'rewards')}
          onMouseEnter={() => setHoverState({ ...hoverState, rewards: true })}
          onMouseLeave={() => setHoverState({ ...hoverState, rewards: false })}
          className="relative overflow-hidden rounded-2xl backdrop-blur-xl premium-card metallic-border p-6 premium-card-hover group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-stone-900 to-black -z-10" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gradient-to-br from-rose-400/40 to-rose-500/30 rounded-xl p-3 group-hover:from-rose-400/60 group-hover:to-rose-500/50 transition-all duration-300">
                <Award size={22} className="text-rose-200" />
              </div>
              <div>
                <h3 className="text-rose-200/70 text-xs font-semibold uppercase tracking-widest">Locked Rewards</h3>
                <p className="text-rose-200/40 text-xs mt-0.5">Awaiting Completion</p>
              </div>
            </div>
            <p className="text-4xl font-light text-white mb-4 tracking-tight">{rewards.length}</p>

            {hoverState.rewards && (
              <div className="popout-base">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-200/70 text-sm">Locked Rewards</span>
                    <span className="text-white font-medium">{rewards.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-amber-200/70 text-sm">Tied to Goals</span>
                    <span className="text-blue-300 font-medium">{new Set(rewards.map(r => r.goal_id)).size}</span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10">
                    <p className="text-amber-200/70 text-xs italic">
                      Complete your goals to unlock these rewards
                    </p>
                  </div>
                  <button className="w-full mt-4 flex items-center justify-center gap-2 text-rose-200 text-sm hover:text-rose-100 transition-colors">
                    View Rewards <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div
          ref={(el) => (cardRefs.current.progress = el)}
          onMouseMove={(e) => handleCardMouseMove(e, 'progress')}
          onMouseEnter={() => setHoverState({ ...hoverState, progress: true })}
          onMouseLeave={() => setHoverState({ ...hoverState, progress: false })}
          className="relative overflow-hidden rounded-2xl backdrop-blur-xl premium-card metallic-border p-6 premium-card-hover group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-stone-900 to-black -z-10" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gradient-to-br from-blue-400/40 to-blue-500/30 rounded-xl p-3 group-hover:from-blue-400/60 group-hover:to-blue-500/50 transition-all duration-300">
                <TrendingUp size={22} className="text-blue-200" />
              </div>
              <div>
                <h3 className="text-blue-200/70 text-xs font-semibold uppercase tracking-widest">Avg Progress</h3>
                <p className="text-blue-200/40 text-xs mt-0.5">Overall Growth</p>
              </div>
            </div>
            <p className="text-4xl font-light text-white mb-4 tracking-tight">{averageProgress}%</p>

            {hoverState.progress && (
              <div className="popout-base">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-amber-200/70 text-sm">Overall Progress</span>
                      <span className="text-white font-medium">{averageProgress}%</span>
                    </div>
                    <div className="h-1.5 bg-stone-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500"
                        style={{ width: `${averageProgress}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <span className="text-amber-200/70 text-sm">Status</span>
                    <span className={`text-${progressStatus.color}-300 font-medium text-sm`}>
                      {progressStatus.label}
                    </span>
                  </div>
                  <button className="w-full mt-3 flex items-center justify-center gap-2 text-blue-200 text-sm hover:text-blue-100 transition-colors">
                    View Insights <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="relative overflow-hidden rounded-2xl backdrop-blur-xl premium-card metallic-border p-6">
          <div className="absolute inset-0 bg-gradient-to-br from-stone-900 to-black -z-10" />
          <h3 className="text-xl font-light text-white mb-6 flex items-center gap-3 tracking-tight">
            <div className="w-1 h-6 bg-gradient-to-b from-amber-400 to-amber-600" />
            Active Goals
          </h3>
          {goals.length === 0 ? (
            <p className="text-amber-200/60 text-sm">No active goals. Start by creating one!</p>
          ) : (
            <div className="space-y-3">
              {goals.slice(0, 3).map((goal) => (
                <div key={goal.id} className="group/item bg-white/[0.03] hover:bg-white/[0.06] rounded-xl p-4 transition-all duration-200 border border-white/5 hover:border-amber-500/20">
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="font-medium text-white group-hover/item:text-amber-200 transition-colors">{goal.title}</h4>
                    <span className="text-xs px-2 py-1 rounded-full bg-amber-400/15 text-amber-200 capitalize">
                      {goal.category}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-amber-200/60">
                      <span>Progress</span>
                      <span className="text-amber-200/80">{goal.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-stone-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 transition-all duration-500"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="relative overflow-hidden rounded-2xl backdrop-blur-xl premium-card metallic-border p-6">
          <div className="absolute inset-0 bg-gradient-to-br from-stone-900 to-black -z-10" />
          <h3 className="text-xl font-light text-white mb-6 flex items-center gap-3 tracking-tight">
            <div className="w-1 h-6 bg-gradient-to-b from-emerald-400 to-emerald-600" />
            Today's Tasks
          </h3>
          {todaysTasks.length === 0 ? (
            <p className="text-amber-200/60 text-sm">No tasks due today. Great job staying ahead!</p>
          ) : (
            <div className="space-y-2">
              {todaysTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="group/item bg-white/[0.03] hover:bg-white/[0.06] rounded-xl p-3 transition-all duration-200 border border-white/5 hover:border-emerald-500/20">
                  <div className="flex items-center gap-3">
                    <div className={`w-1.5 h-1.5 rounded-full ${
                      task.priority === 'high' ? 'bg-rose-400 group-hover/item:shadow-lg group-hover/item:shadow-rose-500/50' :
                      task.priority === 'medium' ? 'bg-amber-400 group-hover/item:shadow-lg group-hover/item:shadow-amber-500/50' :
                      'bg-emerald-400 group-hover/item:shadow-lg group-hover/item:shadow-emerald-500/50'
                    } transition-all duration-200`} />
                    <span className="text-white text-sm group-hover/item:text-amber-200 transition-colors">{task.title}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {tipOfTheDay && (
        <div className="relative overflow-hidden rounded-2xl backdrop-blur-xl p-8 group">
          <div className="absolute inset-0 bg-gradient-to-r from-amber-900/20 via-amber-800/20 to-amber-900/20 -z-10" />
          <div className="absolute inset-0 border border-amber-500/30 rounded-2xl -z-10 group-hover:border-amber-500/50 transition-colors duration-300" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/5 to-transparent -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <h3 className="text-sm font-semibold uppercase tracking-widest text-amber-200/70 mb-3">Tip of the Day</h3>
          <p className="text-white text-lg leading-relaxed mb-4 font-light">{tipOfTheDay.content}</p>
          <span className="inline-block text-xs px-3 py-1 rounded-full bg-amber-400/15 text-amber-200 capitalize border border-amber-500/20">
            {tipOfTheDay.category}
          </span>
        </div>
      )}
    </div>
  );
}

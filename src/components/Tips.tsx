import { useEffect, useState } from 'react';
import { Lightbulb, Sparkles, Target, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Tip = Database['public']['Tables']['tips']['Row'];

export default function Tips() {
  const [tips, setTips] = useState<Tip[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    loadTips();
  }, []);

  const loadTips = async () => {
    try {
      const { data, error } = await supabase
        .from('tips')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setTips(data);
    } catch (error) {
      console.error('Error loading tips:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: 'all', label: 'All Tips' },
    { id: 'general', label: 'General' },
    { id: 'finance', label: 'Finance' },
    { id: 'health', label: 'Health' },
    { id: 'career', label: 'Career' },
    { id: 'skill', label: 'Skill' },
    { id: 'personal', label: 'Personal' },
  ];

  const filteredTips = selectedCategory === 'all'
    ? tips
    : tips.filter((tip) => tip.category === selectedCategory);

  const getTipIcon = (type: string) => {
    switch (type) {
      case 'motivation':
        return Sparkles;
      case 'insight':
        return TrendingUp;
      default:
        return Lightbulb;
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      finance: 'emerald',
      health: 'rose',
      career: 'blue',
      skill: 'purple',
      personal: 'amber',
      general: 'slate',
    };
    return colors[category as keyof typeof colors] || 'amber';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-amber-200/60">Loading tips...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white">Smart Tips & Insights</h2>
        <p className="text-amber-200/60 mt-1">Guidance for your growth journey</p>
      </div>

      <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-4 border border-amber-500/10">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                selectedCategory === category.id
                  ? 'bg-amber-400 text-black shadow-lg shadow-amber-500/30'
                  : 'text-amber-200/70 hover:text-amber-200 hover:bg-white/5'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {filteredTips.length === 0 ? (
        <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-12 text-center border border-amber-500/10">
          <Lightbulb size={48} className="text-amber-400/50 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No tips found</h3>
          <p className="text-amber-200/60">Try selecting a different category</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTips.map((tip) => {
            const Icon = getTipIcon(tip.type);
            const color = getCategoryColor(tip.category);

            return (
              <div
                key={tip.id}
                className="bg-black/20 backdrop-blur-sm rounded-2xl p-6 border border-amber-500/10 hover:border-amber-500/30 transition-all hover:scale-[1.02]"
              >
                <div className="flex items-start gap-4">
                  <div className={`bg-${color}-400/20 rounded-xl p-3 shrink-0`}>
                    <Icon size={24} className={`text-${color}-400`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`text-xs px-3 py-1 rounded-full bg-${color}-400/20 text-${color}-200 capitalize`}>
                        {tip.category}
                      </span>
                      <span className="text-xs px-3 py-1 rounded-full bg-white/5 text-amber-200/60 capitalize">
                        {tip.type}
                      </span>
                    </div>
                    <p className="text-white leading-relaxed">{tip.content}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-gradient-to-r from-amber-500/20 via-amber-600/20 to-amber-500/20 backdrop-blur-sm rounded-2xl p-8 border border-amber-500/20">
        <div className="flex items-start gap-4">
          <div className="bg-amber-400 rounded-xl p-3">
            <Target size={28} className="text-black" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">Your Growth Insight</h3>
            <p className="text-amber-200/80 leading-relaxed">
              Remember: Growth is not linear. Every small step forward counts, even when progress feels slow.
              Stay consistent, trust the process, and celebrate your wins along the way.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

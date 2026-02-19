import { Users, Briefcase, DollarSign, Heart, Code, MessageCircle } from 'lucide-react';

interface Mentor {
  id: string;
  name: string;
  expertise: string;
  category: string;
  description: string;
  icon: any;
}

export default function Mentors() {
  const mentors: Mentor[] = [
    {
      id: '1',
      name: 'Sarah Johnson',
      expertise: 'Career Development',
      category: 'career',
      description: 'Former Fortune 500 executive helping professionals navigate career transitions and leadership growth.',
      icon: Briefcase,
    },
    {
      id: '2',
      name: 'Michael Chen',
      expertise: 'Financial Planning',
      category: 'finance',
      description: 'Certified financial advisor specializing in wealth building and investment strategies for young professionals.',
      icon: DollarSign,
    },
    {
      id: '3',
      name: 'Dr. Emma Rodriguez',
      expertise: 'Health & Wellness',
      category: 'health',
      description: 'Integrative health coach focusing on sustainable lifestyle changes and holistic well-being.',
      icon: Heart,
    },
    {
      id: '4',
      name: 'David Park',
      expertise: 'Technical Skills',
      category: 'skill',
      description: 'Senior software engineer and educator helping others master programming and tech skills.',
      icon: Code,
    },
    {
      id: '5',
      name: 'Lisa Anderson',
      expertise: 'Personal Growth',
      category: 'personal',
      description: 'Life coach and mindfulness expert guiding individuals through personal transformation journeys.',
      icon: Users,
    },
    {
      id: '6',
      name: 'James Wilson',
      expertise: 'Communication',
      category: 'skill',
      description: 'Public speaking coach and communication expert helping professionals enhance their influence.',
      icon: MessageCircle,
    },
  ];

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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white">Mentors</h2>
        <p className="text-amber-200/60 mt-1">Connect with expert mentors to accelerate your growth</p>
      </div>

      <div className="bg-gradient-to-r from-amber-500/20 via-amber-600/20 to-amber-500/20 backdrop-blur-sm rounded-2xl p-6 border border-amber-500/20">
        <h3 className="text-lg font-semibold text-white mb-2">Coming Soon</h3>
        <p className="text-amber-200/70">
          This feature is in development. Soon you'll be able to connect with experienced mentors
          who can guide you on your growth journey across different areas of life.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mentors.map((mentor) => {
          const Icon = mentor.icon;
          const color = getCategoryColor(mentor.category);

          return (
            <div
              key={mentor.id}
              className="bg-black/20 backdrop-blur-sm rounded-2xl p-6 border border-amber-500/10 hover:border-amber-500/30 transition-all"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className={`bg-${color}-400/20 rounded-xl p-3`}>
                  <Icon size={24} className={`text-${color}-400`} />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-white mb-1">{mentor.name}</h3>
                  <p className={`text-sm text-${color}-200`}>{mentor.expertise}</p>
                </div>
              </div>

              <p className="text-amber-200/70 text-sm mb-4 leading-relaxed">
                {mentor.description}
              </p>

              <div className="flex items-center justify-between">
                <span className={`text-xs px-3 py-1 rounded-full bg-${color}-400/20 text-${color}-200 capitalize`}>
                  {mentor.category}
                </span>
                <button
                  disabled
                  className="text-sm px-4 py-2 rounded-xl bg-white/5 text-amber-200/40 cursor-not-allowed"
                >
                  Connect Soon
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-8 border border-amber-500/10 text-center">
        <Users size={48} className="text-amber-400/50 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">Want to become a mentor?</h3>
        <p className="text-amber-200/60 mb-4">
          Share your expertise and help others grow. Mentorship opportunities will be available soon.
        </p>
        <button
          disabled
          className="bg-white/5 text-amber-200/40 font-medium px-6 py-3 rounded-xl cursor-not-allowed"
        >
          Apply as Mentor (Coming Soon)
        </button>
      </div>
    </div>
  );
}

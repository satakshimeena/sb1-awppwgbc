import { Home, Target, CheckSquare, Award, Lightbulb, Users } from 'lucide-react';

type Page = 'dashboard' | 'goals' | 'tasks' | 'rewards' | 'tips' | 'mentors';

interface NavigationProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export default function Navigation({ currentPage, onNavigate }: NavigationProps) {
  const navItems = [
    { id: 'dashboard' as Page, label: 'Dashboard', icon: Home },
    { id: 'goals' as Page, label: 'Goals', icon: Target },
    { id: 'tasks' as Page, label: 'Tasks', icon: CheckSquare },
    { id: 'rewards' as Page, label: 'Rewards', icon: Award },
    { id: 'tips' as Page, label: 'Tips', icon: Lightbulb },
    { id: 'mentors' as Page, label: 'Mentors', icon: Users },
  ];

  return (
    <nav className="bg-black/20 backdrop-blur-sm rounded-2xl p-2">
      <ul className="flex flex-wrap gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <li key={item.id}>
              <button
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                  isActive
                    ? 'bg-amber-400 text-black shadow-lg shadow-amber-500/50'
                    : 'text-amber-200/70 hover:text-amber-200 hover:bg-white/5'
                }`}
              >
                <Icon size={18} />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

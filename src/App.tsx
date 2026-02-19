import { useState } from 'react';
import Dashboard from './components/Dashboard';
import Goals from './components/Goals';
import Tasks from './components/Tasks';
import Rewards from './components/Rewards';
import Tips from './components/Tips';
import Mentors from './components/Mentors';
import Navigation from './components/Navigation';

type Page = 'dashboard' | 'goals' | 'tasks' | 'rewards' | 'tips' | 'mentors';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'goals':
        return <Goals />;
      case 'tasks':
        return <Tasks />;
      case 'rewards':
        return <Rewards />;
      case 'tips':
        return <Tips />;
      case 'mentors':
        return <Mentors />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-stone-800 to-neutral-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-amber-400">ASCENT</h1>
              <p className="text-amber-200/60 text-sm">Your Growth Journey</p>
            </div>
          </div>
        </header>

        <div className="mb-6">
          <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
        </div>

        <main>{renderPage()}</main>
      </div>
    </div>
  );
}

export default App;

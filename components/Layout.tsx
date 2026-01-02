import React from 'react';
import { Home, Leaf, User, Settings as SettingsIcon } from 'lucide-react';
import { UserStats, ViewState } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  userStats: UserStats;
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, userStats, currentView, onNavigate }) => {
  // Calculate progress to next level
  const nextLevelXp = Math.pow(userStats.level, 2) * 100;
  const currentLevelBaseXp = Math.pow(userStats.level - 1, 2) * 100;
  const progressPercent = Math.min(100, Math.max(0, ((userStats.xp - currentLevelBaseXp) / (nextLevelXp - currentLevelBaseXp)) * 100));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-emerald-100">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 fixed inset-y-0 left-0 bg-white border-r border-slate-100 z-50">
        <div className="p-6 pt-12 flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
            <Leaf size={20} fill="currentColor" />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800">Bloom</span>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          <button
            onClick={() => onNavigate({ type: 'dashboard' })}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              currentView.type === 'dashboard'
                ? 'bg-emerald-50 text-emerald-700 font-medium'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <Home size={20} />
            Dashboard
          </button>
          
          <button
            onClick={() => onNavigate({ type: 'settings' })}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              currentView.type === 'settings'
                ? 'bg-emerald-50 text-emerald-700 font-medium'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <SettingsIcon size={20} />
            Data & Settings
          </button>
        </nav>

        {/* User Stats Widget */}
        <div className="p-4 m-4 bg-slate-50 rounded-2xl border border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-amber-500">
              <User size={20} />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Level {userStats.level}</div>
              <div className="font-bold text-slate-700">{userStats.xp} XP</div>
            </div>
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-1000 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="md:ml-64 pb-24 md:pb-8 min-h-screen transition-all duration-300">
        <div className="max-w-4xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-100 pb-safe z-50 px-6 py-3 flex justify-around items-center shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
        <button
          onClick={() => onNavigate({ type: 'dashboard' })}
          className={`flex flex-col items-center gap-1 transition-colors ${
            currentView.type === 'dashboard' ? 'text-emerald-600' : 'text-slate-400'
          }`}
        >
          <Home size={24} />
          <span className="text-[10px] font-medium">Home</span>
        </button>
        
        <button
          onClick={() => onNavigate({ type: 'settings' })}
          className={`flex flex-col items-center gap-1 transition-colors ${
            currentView.type === 'settings' ? 'text-emerald-600' : 'text-slate-400'
          }`}
        >
          <SettingsIcon size={24} />
          <span className="text-[10px] font-medium">Data</span>
        </button>
        
        {/* Simple visual indicator of level in mobile nav */}
        <div className="flex flex-col items-center gap-1 text-amber-500">
           <div className="w-8 h-8 rounded-full border-2 border-amber-100 flex items-center justify-center font-bold text-xs bg-amber-50">
             {userStats.level}
           </div>
        </div>
      </nav>
    </div>
  );
};

export default Layout;

import React, { useState } from 'react';
import { Habit, Entry } from '../types';
import { 
  ChevronRight, Book, Brain, Zap, CheckCircle2, Code, Layers, Plus, X, 
  Calendar, Clock, Target, Heart, Coffee, Dumbbell, Music, Camera,
  Palette, Headphones, Gamepad2, Laptop, Smartphone, Globe,
  Star, Sun, Moon, Flower, Trees, Mountain
} from 'lucide-react';
import { MOTIVATIONAL_QUOTES } from '../constants';

interface DashboardProps {
  habits: Habit[];
  entries: Entry[];
  onSelectHabit: (id: string) => void;
  onAddHabit?: (habit: Omit<Habit, 'id' | 'createdDates'>) => void;
}

const availableIcons = [
  { name: 'book', icon: <Book size={20} />, label: 'Book' },
  { name: 'brain', icon: <Brain size={20} />, label: 'Brain' },
  { name: 'code', icon: <Code size={20} />, label: 'Code' },
  { name: 'layers', icon: <Layers size={20} />, label: 'Layers' },
  { name: 'zap', icon: <Zap size={20} />, label: 'Energy' },
  { name: 'calendar', icon: <Calendar size={20} />, label: 'Calendar' },
  { name: 'clock', icon: <Clock size={20} />, label: 'Clock' },
  { name: 'target', icon: <Target size={20} />, label: 'Target' },
  { name: 'heart', icon: <Heart size={20} />, label: 'Heart' },
  { name: 'coffee', icon: <Coffee size={20} />, label: 'Coffee' },
  { name: 'dumbbell', icon: <Dumbbell size={20} />, label: 'Fitness' },
  { name: 'music', icon: <Music size={20} />, label: 'Music' },
  { name: 'camera', icon: <Camera size={20} />, label: 'Camera' },
  { name: 'palette', icon: <Palette size={20} />, label: 'Art' },
  { name: 'headphones', icon: <Headphones size={20} />, label: 'Audio' },
  { name: 'gamepad2', icon: <Gamepad2 size={20} />, label: 'Gaming' },
  { name: 'laptop', icon: <Laptop size={20} />, label: 'Laptop' },
  { name: 'smartphone', icon: <Smartphone size={20} />, label: 'Phone' },
  { name: 'globe', icon: <Globe size={20} />, label: 'Global' },
  { name: 'star', icon: <Star size={20} />, label: 'Star' },
  { name: 'sun', icon: <Sun size={20} />, label: 'Sun' },
  { name: 'moon', icon: <Moon size={20} />, label: 'Moon' },
  { name: 'flower', icon: <Flower size={20} />, label: 'Flower' },
  { name: 'tree', icon: <Trees size={20} />, label: 'Tree' },
  { name: 'mountain', icon: <Mountain size={20} />, label: 'Mountain' }
];

const getIcon = (name: string) => {
  const iconData = availableIcons.find(icon => icon.name === name);
  return iconData ? iconData.icon : <Zap size={20} />;
};

const Dashboard: React.FC<DashboardProps> = ({ habits, entries, onSelectHabit, onAddHabit }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: 'book',
    goalTimeMinutes: 30,
    goalItemsCount: 1,
    itemLabel: 'items',
    color: '#10b981'
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const quote = React.useMemo(() => MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)], []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddHabit && formData.name.trim()) {
      onAddHabit(formData);
      setFormData({
        name: '',
        description: '',
        icon: 'book',
        goalTimeMinutes: 30,
        goalItemsCount: 1,
        itemLabel: 'items',
        color: '#10b981'
      });
      setShowAddForm(false);
    }
  };

  // Helper to check status for today
  const getHabitStatus = (habit: Habit) => {
    const todaysEntry = entries.find(e => e.habitId === habit.id && e.date === todayStr);
    const timeProgress = todaysEntry ? (todaysEntry.timeSpent / habit.goalTimeMinutes) * 100 : 0;
    const itemProgress = todaysEntry ? (todaysEntry.itemsCompleted / habit.goalItemsCount) * 100 : 0;
    
    // Use the higher of the two metrics for the preview bar
    const progress = Math.min(100, Math.max(timeProgress, itemProgress));
    return { progress, completed: progress >= 100 };
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <header className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800">Today's Focus</h1>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition-colors"
          >
            <Plus size={20} />
            Add Habit
          </button>
        </div>
        <p className="text-slate-500 font-medium">{quote}</p>
      </header>

      {/* Add Habit Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-800">Create New Habit</h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Habit Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="e.g., Read books"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Brief description..."
                />
              </div>

              {/* Icon Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Choose Icon</label>
                <div className="grid grid-cols-5 gap-2 max-h-48 overflow-y-auto border border-slate-200 rounded-lg p-3">
                  {availableIcons.map((iconData) => (
                    <button
                      key={iconData.name}
                      type="button"
                      onClick={() => setFormData({...formData, icon: iconData.name})}
                      className={`p-3 rounded-lg transition-colors ${
                        formData.icon === iconData.name
                          ? 'bg-emerald-100 text-emerald-600 border-2 border-emerald-500'
                          : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-2 border-transparent'
                      }`}
                      title={iconData.label}
                    >
                      {iconData.icon}
                    </button>
                  ))}
                </div>
              </div>

              {/* Goals */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Daily Time Goal (min)</label>
                  <input
                    type="number"
                    value={formData.goalTimeMinutes}
                    onChange={(e) => setFormData({...formData, goalTimeMinutes: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Daily Item Goal</label>
                  <input
                    type="number"
                    value={formData.goalItemsCount}
                    onChange={(e) => setFormData({...formData, goalItemsCount: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    min="1"
                  />
                </div>
              </div>

              {/* Item Label */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Item Label</label>
                <input
                  type="text"
                  value={formData.itemLabel}
                  onChange={(e) => setFormData({...formData, itemLabel: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="e.g., pages, reps, glasses"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors"
              >
                Create Habit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {habits.map((habit) => {
          const { progress, completed } = getHabitStatus(habit);
          
          return (
            <div key={habit.id} className="group relative">
              <button
                onClick={() => onSelectHabit(habit.id)}
                className="w-full group relative overflow-hidden bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 text-left hover:-translate-y-1"
              >
                {/* Progress Background Hint */}
                <div 
                  className="absolute left-0 bottom-0 top-0 bg-emerald-50/50 transition-all duration-700 ease-out"
                  style={{ width: `${progress}%`, opacity: 0.3 }}
                />

                <div className="relative z-10 flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-2xl ${completed ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-50 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-500'} transition-colors`}>
                    {completed ? <CheckCircle2 size={24} /> : getIcon(habit.icon)}
                  </div>
                  <div className="text-slate-300 group-hover:text-slate-400 transition-colors">
                    <ChevronRight size={24} />
                  </div>
                </div>

                <div className="relative z-10">
                  <h3 className="text-xl font-bold text-slate-800 mb-1">{habit.name}</h3>
                  <p className="text-sm text-slate-500 line-clamp-1">{habit.description}</p>
                </div>

                {/* Mini status text */}
                <div className="relative z-10 mt-6 flex items-center gap-2">
                  <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${completed ? 'bg-emerald-500' : 'bg-slate-300 group-hover:bg-indigo-400'}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-400">
                    {Math.round(progress)}%
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;
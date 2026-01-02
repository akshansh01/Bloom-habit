import { useState, useEffect } from 'react';
import { StorageService } from './services/storage';
import { Habit, Entry, UserStats, ViewState } from './types';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import HabitDetail from './components/HabitDetail';
import Settings from './components/Settings';

function App() {
  // Global State
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({ xp: 0, level: 1, totalTime: 0, totalItems: 0 });
  
  // App State
  const [isLoading, setIsLoading] = useState(true);
  const [currentView, setCurrentView] = useState<ViewState>({ type: 'dashboard' });

  // Initial Load
  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      await StorageService.init(); // Initialize FS if handle exists
      const data = await StorageService.loadAll();
      setHabits(data.habits);
      setEntries(data.entries);
      setUserStats(data.userStats);
      setIsLoading(false);
    };
    load();
  }, []);

  // Handlers
  const today = new Date();
 const handleLogEntry = async (habitId: string, addedTime: number, addedItems: number) => {
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    // Find existing entry for today
    const existingEntryIndex = entries.findIndex(e => e.habitId === habitId && e.date === todayStr);
    let updatedEntries;
    
    if (existingEntryIndex !== -1) {
      // Update existing entry
      const existingEntry = entries[existingEntryIndex];
      const updatedEntry: Entry = {
        ...existingEntry,
        timeSpent: existingEntry.timeSpent + addedTime,
        itemsCompleted: existingEntry.itemsCompleted + addedItems,
        timestamp: Date.now(),
      };
      
      updatedEntries = [...entries];
      updatedEntries[existingEntryIndex] = updatedEntry;
    } else {
      // Create new entry
      const newEntry: Entry = {
        id: crypto.randomUUID(),
        habitId,
        date: todayStr,
        timeSpent: addedTime,
        itemsCompleted: addedItems,
        timestamp: Date.now(),
      };
      
      updatedEntries = [...entries, newEntry];
    }

    // Update state with new entries array
    setEntries(updatedEntries);
    
    // Save to Storage
    if (existingEntryIndex !== -1) {
      await StorageService.saveEntry(updatedEntries[existingEntryIndex], habits, userStats, updatedEntries);
    } else {
      await StorageService.saveEntry(updatedEntries[updatedEntries.length - 1], habits, userStats, updatedEntries);
    }

    // Update Gamification Stats
    // Formula: 1 min = 1 XP, 1 item = 5 XP
    const xpGained = addedTime + (addedItems * 5);
    const newStats = {
      xp: userStats.xp + xpGained,
      level: Math.floor(Math.sqrt((userStats.xp + xpGained) / 100)) + 1,
      totalTime: userStats.totalTime + addedTime,
      totalItems: userStats.totalItems + addedItems,
    };
    
    setUserStats(newStats);
    await StorageService.updateUserStats(newStats, habits, updatedEntries);
  };

  const handleAddHabit = async (habitData: Omit<Habit, 'id' | 'createdDates'>) => {
    const newHabit: Habit = {
      ...habitData,
      id: crypto.randomUUID(),
      createdDates: new Date().toISOString()
    };

    const updatedHabits = [...habits, newHabit];
    setHabits(updatedHabits);
    
    // Save to storage
    await StorageService.saveAll({
      habits: updatedHabits,
      entries: entries,
      userStats: userStats
    });
  };

  const handleDeleteHabit = async (habitId: string) => {
    // Remove habit and all its entries
    const updatedHabits = habits.filter(h => h.id !== habitId);
    const updatedEntries = entries.filter(e => e.habitId !== habitId);
    
    setHabits(updatedHabits);
    setEntries(updatedEntries);
    
    // Save to storage
    await StorageService.saveAll({
      habits: updatedHabits,
      entries: updatedEntries,
      userStats: userStats
    });
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="h-[50vh] flex flex-col items-center justify-center text-slate-400 animate-pulse">
           <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-emerald-500 animate-spin mb-4"></div>
           <p>Loading your space...</p>
        </div>
      );
    }

    if (currentView.type === 'dashboard') {
      return (
        <Dashboard 
          habits={habits} 
          entries={entries} 
          onSelectHabit={(id) => setCurrentView({ type: 'habit', habitId: id })} 
          onAddHabit={handleAddHabit}
        />
      );
    }

    if (currentView.type === 'habit') {
      const habit = habits.find(h => h.id === currentView.habitId);
      if (!habit) return <div>Habit not found</div>;

      return (
        <HabitDetail 
          habit={habit}
          entries={entries}
          onBack={() => setCurrentView({ type: 'dashboard' })}
          onLog={(time, items) => handleLogEntry(habit.id, time, items)}
          onDelete={handleDeleteHabit}
        />
      );
    }

    if (currentView.type === 'settings') {
      return <Settings />;
    }
    
    return null;
  };

  return (
    <Layout 
      userStats={userStats} 
      currentView={currentView} 
      onNavigate={setCurrentView}
    >
      {renderContent()}
    </Layout>
  );
}

export default App;

import React, { useState, useMemo } from 'react';
import { Habit, Entry } from '../types';
import { 
  ArrowLeft, Plus, Minus, Timer, Layers, 
  PartyPopper, TrendingUp 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine 
} from 'recharts';

interface HabitDetailProps {
  habit: Habit;
  entries: Entry[];
  onBack: () => void;
  onLog: (time: number, items: number) => void;
  onDelete?: (habitId: string) => void;
}

const HabitDetail: React.FC<HabitDetailProps> = ({ habit, entries, onBack, onLog, onDelete }) => {
  const [activeTab, setActiveTab] = useState<'time' | 'items'>('time');
  const [inputTime, setInputTime] = useState(0);
  const [inputItems, setInputItems] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // Prepare chart data (Last 14 days)
  const chartData = useMemo(() => {
    console.log('Recalculating chart data. Entries count:', entries.length);
    console.log('Entries for this habit:', entries.filter(e => e.habitId === habit.id));
    
    const days = [];
    const now = new Date();
    const todayDateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      
      // Use local date to avoid timezone issues
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const entry = entries.find(e => e.habitId === habit.id && e.date === dateStr);
      
      // Check if this is today by comparing date strings
      const isToday = dateStr === todayDateStr;
      const dateLabel = isToday ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
      
      days.push({
        date: dateLabel,
        fullDate: dateStr,
        displayDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        time: entry ? entry.timeSpent : 0,
        items: entry ? entry.itemsCompleted : 0,
        goalTime: habit.goalTimeMinutes,
        goalItems: habit.goalItemsCount,
        isToday: isToday,
      });
    }
    
    return days;
  }, [entries, habit, activeTab]);

  // Calculate max value for Y-axis scaling
  const maxValue = useMemo(() => {
    const dataValues = chartData.map(d => activeTab === 'time' ? d.time : d.items);
    const goalValue = activeTab === 'time' ? habit.goalTimeMinutes : habit.goalItemsCount;
    const maxDataValue = Math.max(...dataValues, 0);
    // Set Y-axis max to be at least 20% higher than the maximum of goal or data
    return Math.max(maxDataValue, goalValue) * 1.2;
  }, [chartData, activeTab, habit]);

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const todayEntry = entries.find(e => e.habitId === habit.id && e.date === todayStr);
  
  const currentProgress = activeTab === 'time' 
    ? (todayEntry?.timeSpent || 0) 
    : (todayEntry?.itemsCompleted || 0);
  
  const goal = activeTab === 'time' ? habit.goalTimeMinutes : habit.goalItemsCount;
  const isGoalMet = currentProgress >= goal;

  const handleQuickAdd = (type: 'time' | 'items', amount: number) => {
    setIsSubmitting(true);
    
    // Calculate defaults based on type
    const timeToAdd = type === 'time' ? amount : 0;
    const itemsToAdd = type === 'items' ? amount : 0;

    onLog(timeToAdd, itemsToAdd);
    
    // Trigger delight if this pushes over goal
    const newTotal = currentProgress + amount;
    if (newTotal >= goal && !isGoalMet) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }

    setTimeout(() => setIsSubmitting(false), 500);
  };

  return (
    <div className="animate-fade-in-up pb-20">
      {/* Nav */}
      <button 
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-slate-400 hover:text-slate-600 transition-colors"
      >
        <ArrowLeft size={20} />
        <span className="font-medium">Back to Habits</span>
      </button>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            {habit.name}
            {isGoalMet && <PartyPopper className="text-amber-500 animate-bounce" />}
          </h1>
          <p className="text-slate-500 mt-1">{habit.description}</p>
        </div>
        
        {/* Toggle Graph View */}
        <div className="flex bg-slate-100 p-1 rounded-xl self-start">
          <button
            onClick={() => setActiveTab('time')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'time' 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Time Spent
          </button>
          <button
            onClick={() => setActiveTab('items')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'items' 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {habit.itemLabel}
          </button>
        </div>
      </div>

      {/* Main Stats Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-slate-500 font-medium">
            <TrendingUp size={18} />
            Last 14 Days
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Actual
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              Goal
            </div>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart 
              key={activeTab} 
              data={chartData} 
              margin={{ top: 5, right: 20, left: -25, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 12 }} 
                dy={10}
                interval={0}
                tickFormatter={(value) => value === 'Today' ? 'Today' : value}
              />
              <YAxis 
                domain={[0, maxValue]}
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 12 }} 
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '12px', 
                  border: 'none', 
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  fontSize: '12px'
                }}
                cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                formatter={(value: any) => {
                  const displayValue = activeTab === 'time' ? `${value} min` : `${value} items`;
                  return [displayValue, activeTab === 'time' ? 'Time Spent' : habit.itemLabel];
                }}
                labelFormatter={(label: any, payload: any) => {
                  if (payload && payload[0]) {
                    const data = payload[0].payload;
                    return data.isToday ? `Today (${data.displayDate})` : `${label} (${data.displayDate})`;
                  }
                  return label;
                }}
              />
              <ReferenceLine 
                y={activeTab === 'time' ? habit.goalTimeMinutes : habit.goalItemsCount} 
                stroke="#fbbf24" 
                strokeDasharray="3 3" 
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                dataKey={activeTab === 'time' ? 'time' : 'items'} 
                stroke="#10b981" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorActual)" 
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Action Area */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Quick Add Time */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4 text-slate-700">
              <div className="p-2 bg-indigo-50 text-indigo-500 rounded-xl">
                <Timer size={20} />
              </div>
              <h3 className="font-bold text-lg">Log Time</h3>
            </div>
            
            <div className="flex gap-2 mb-4">
              {[15, 30, 60].map(mins => (
                <button
                  key={mins}
                  onClick={() => handleQuickAdd('time', mins)}
                  disabled={isSubmitting}
                  className="flex-1 py-3 px-2 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 font-semibold rounded-xl transition-colors text-sm"
                >
                  +{mins}m
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setInputTime(Math.max(0, inputTime - 5))}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <Minus size={16} />
              </button>
              <div className="flex-1 text-center font-mono text-2xl text-slate-700 bg-slate-50 py-2 rounded-xl border-slate-100 border">
                {inputTime} <span className="text-sm text-slate-400">min</span>
              </div>
              <button 
                onClick={() => setInputTime(inputTime + 5)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <Plus size={16} />
              </button>
            </div>
            
            <button
              onClick={() => {
                if(inputTime > 0) {
                  handleQuickAdd('time', inputTime);
                  setInputTime(0);
                }
              }}
              disabled={inputTime === 0 || isSubmitting}
              className={`w-full mt-4 py-3 rounded-xl font-bold transition-all ${
                inputTime > 0 
                  ? 'bg-slate-800 text-white hover:bg-slate-700 shadow-lg hover:shadow-xl' 
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              Add Custom Time
            </button>
          </div>
        </div>

        {/* Quick Add Items */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100">
          <div className="flex items-center gap-3 mb-4 text-slate-700">
            <div className="p-2 bg-teal-50 text-teal-500 rounded-xl">
              <Layers size={20} />
            </div>
            <h3 className="font-bold text-lg">Log {habit.itemLabel}</h3>
          </div>

          <div className="flex gap-2 mb-4">
            {[1, 5, 10].map(amt => (
              <button
                key={amt}
                onClick={() => handleQuickAdd('items', amt)}
                disabled={isSubmitting}
                className="flex-1 py-3 px-2 bg-slate-50 hover:bg-teal-50 text-slate-600 hover:text-teal-600 font-semibold rounded-xl transition-colors text-sm"
              >
                +{amt}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => setInputItems(Math.max(0, inputItems - 1))}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
            >
              <Minus size={16} />
            </button>
            <div className="flex-1 text-center font-mono text-2xl text-slate-700 bg-slate-50 py-2 rounded-xl border-slate-100 border">
              {inputItems} <span className="text-sm text-slate-400">units</span>
            </div>
            <button 
              onClick={() => setInputItems(inputItems + 1)}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
            >
              <Plus size={16} />
            </button>
          </div>

          <button
            onClick={() => {
              if(inputItems > 0) {
                handleQuickAdd('items', inputItems);
                setInputItems(0);
              }
            }}
            disabled={inputItems === 0 || isSubmitting}
            className={`w-full mt-4 py-3 rounded-xl font-bold transition-all ${
              inputItems > 0 
                ? 'bg-slate-800 text-white hover:bg-slate-700 shadow-lg hover:shadow-xl' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            Add Custom Amount
          </button>
        </div>

      </div>
      
      {/* Motivation Section */}
      <div className="mt-8 text-center bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100/50">
        <p className="text-indigo-900 font-medium">
          {isGoalMet 
            ? "Fantastic work! You've hit your daily target. Everything else is bonus!" 
            : "Keep going! Every minute counts towards your mastery."}
        </p>
      </div>

      {/* Delete Section */}
      {onDelete && (
        <div className="mt-8 pt-8 border-t border-slate-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-slate-700 mb-2">Danger Zone</h3>
            <p className="text-sm text-slate-500 mb-4">
              Delete this habit permanently. This action cannot be undone.
            </p>
            <button
              onClick={() => {
                if (confirm(`Are you sure you want to delete "${habit.name}"? This will remove all associated data and cannot be undone.`)) {
                  onDelete(habit.id);
                  onBack(); // Navigate back to dashboard
                }
              }}
              className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-colors"
            >
              Delete This Habit
            </button>
          </div>
        </div>
      )}

      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-[100]">
           <div className="text-6xl animate-bounce">🎉</div>
        </div>
      )}
    </div>
  );
};

export default HabitDetail;

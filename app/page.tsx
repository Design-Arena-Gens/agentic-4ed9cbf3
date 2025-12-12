'use client';

import { useState, useEffect, useCallback } from 'react';
import { Dumbbell, Droplets, Eye, Bell, Check, X, Play, Pause } from 'lucide-react';

interface Reminder {
  id: string;
  type: 'exercise' | 'water' | 'eye';
  message: string;
  timestamp: number;
}

interface Stats {
  waterCount: number;
  exerciseCount: number;
  eyeRestCount: number;
}

export default function Home() {
  const [isActive, setIsActive] = useState(false);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [stats, setStats] = useState<Stats>({ waterCount: 0, exerciseCount: 0, eyeRestCount: 0 });
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  // Load stats from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('healthStats');
    if (saved) {
      setStats(JSON.parse(saved));
    }
  }, []);

  // Save stats to localStorage
  useEffect(() => {
    localStorage.setItem('healthStats', JSON.stringify(stats));
  }, [stats]);

  // Request notification permission
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationsEnabled(permission === 'granted');
    }
  };

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'granted') {
      setNotificationsEnabled(true);
    }
  }, []);

  const showNotification = useCallback((title: string, body: string) => {
    if (notificationsEnabled && 'Notification' in window) {
      new Notification(title, { body, icon: '/icon.png' });
    }
  }, [notificationsEnabled]);

  const addReminder = useCallback((type: 'exercise' | 'water' | 'eye', message: string) => {
    const reminder: Reminder = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: Date.now(),
    };
    setReminders(prev => [reminder, ...prev]);

    // Show notification
    const titles = {
      exercise: '💪 Time to Exercise!',
      water: '💧 Drink Water!',
      eye: '👁️ Eye Rest Time!'
    };
    showNotification(titles[type], message);
  }, [showNotification]);

  // Timer logic
  useEffect(() => {
    if (!isActive) return;

    // Water reminder every 30 minutes
    const waterInterval = setInterval(() => {
      addReminder('water', 'Drink a glass of water to stay hydrated!');
    }, 30 * 60 * 1000);

    // Exercise reminder every 2 hours
    const exerciseInterval = setInterval(() => {
      addReminder('exercise', 'Time to stretch or do some light exercise!');
    }, 2 * 60 * 60 * 1000);

    // Eye rest reminder every 20 minutes (20-20-20 rule)
    const eyeInterval = setInterval(() => {
      addReminder('eye', 'Look away from screen for 20 seconds at something 20 feet away!');
    }, 20 * 60 * 1000);

    return () => {
      clearInterval(waterInterval);
      clearInterval(exerciseInterval);
      clearInterval(eyeInterval);
    };
  }, [isActive, addReminder]);

  const toggleActive = () => {
    setIsActive(!isActive);
    if (!isActive && !notificationsEnabled) {
      requestNotificationPermission();
    }
  };

  const dismissReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const completeReminder = (id: string, type: 'exercise' | 'water' | 'eye') => {
    setStats(prev => ({
      ...prev,
      [`${type}Count`]: prev[`${type}Count` as keyof Stats] + 1,
    }));
    dismissReminder(id);
  };

  const resetStats = () => {
    setStats({ waterCount: 0, exerciseCount: 0, eyeRestCount: 0 });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center py-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            Health Buddy 💪
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Maintain your body with timely reminders
          </p>
        </header>

        {/* Control Panel */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
                Reminder System
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {isActive ? 'Active - You\'ll receive reminders' : 'Paused - Start to receive reminders'}
              </p>
            </div>
            <button
              onClick={toggleActive}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all ${
                isActive
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isActive ? (
                <>
                  <Pause size={20} /> Pause
                </>
              ) : (
                <>
                  <Play size={20} /> Start
                </>
              )}
            </button>
          </div>

          {/* Schedule Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border-2 border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-3 mb-2">
                <Droplets className="text-blue-500" size={24} />
                <h3 className="font-semibold text-gray-800 dark:text-white">Water</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Every 30 minutes</p>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg border-2 border-orange-200 dark:border-orange-800">
              <div className="flex items-center gap-3 mb-2">
                <Dumbbell className="text-orange-500" size={24} />
                <h3 className="font-semibold text-gray-800 dark:text-white">Exercise</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Every 2 hours</p>
            </div>
            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg border-2 border-purple-200 dark:border-purple-800">
              <div className="flex items-center gap-3 mb-2">
                <Eye className="text-purple-500" size={24} />
                <h3 className="font-semibold text-gray-800 dark:text-white">Eye Rest</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Every 20 minutes</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
              Today's Progress
            </h2>
            <button
              onClick={resetStats}
              className="text-sm text-red-500 hover:text-red-600 font-medium"
            >
              Reset
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <Droplets className="mx-auto mb-2 text-blue-500" size={32} />
              <div className="text-3xl font-bold text-gray-800 dark:text-white">{stats.waterCount}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Glasses</div>
            </div>
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <Dumbbell className="mx-auto mb-2 text-orange-500" size={32} />
              <div className="text-3xl font-bold text-gray-800 dark:text-white">{stats.exerciseCount}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Sessions</div>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <Eye className="mx-auto mb-2 text-purple-500" size={32} />
              <div className="text-3xl font-bold text-gray-800 dark:text-white">{stats.eyeRestCount}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Breaks</div>
            </div>
          </div>
        </div>

        {/* Active Reminders */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="text-yellow-500" size={24} />
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
              Active Reminders
            </h2>
            {reminders.length > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                {reminders.length}
              </span>
            )}
          </div>

          {reminders.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">
              No active reminders. {!isActive && 'Start the system to receive reminders!'}
            </p>
          ) : (
            <div className="space-y-3">
              {reminders.map(reminder => (
                <div
                  key={reminder.id}
                  className={`p-4 rounded-lg border-2 flex items-center justify-between ${
                    reminder.type === 'water'
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                      : reminder.type === 'exercise'
                      ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                      : 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800'
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1">
                    {reminder.type === 'water' && <Droplets className="text-blue-500" size={24} />}
                    {reminder.type === 'exercise' && <Dumbbell className="text-orange-500" size={24} />}
                    {reminder.type === 'eye' && <Eye className="text-purple-500" size={24} />}
                    <div>
                      <p className="font-medium text-gray-800 dark:text-white">{reminder.message}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(reminder.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => completeReminder(reminder.id, reminder.type)}
                      className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-full transition-colors"
                      title="Mark as done"
                    >
                      <Check size={20} />
                    </button>
                    <button
                      onClick={() => dismissReminder(reminder.id)}
                      className="p-2 bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-700 text-gray-700 dark:text-white rounded-full transition-colors"
                      title="Dismiss"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="text-center py-8 text-gray-600 dark:text-gray-400">
          <p className="text-sm">
            Stay healthy! Remember: Small consistent actions lead to big results. 🌟
          </p>
        </footer>
      </div>
    </div>
  );
}

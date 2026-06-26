import React, { useState, useEffect } from 'react';
import { Palette, CloudOff, Cloud, Bell, LogIn, LogOut, Menu } from 'lucide-react';
import { useColoringStore } from '../../store/useColoringStore';
import { auth, signInWithGoogle, logOut } from '../../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';

export default function TopBar() {
  const { isOffline } = useColoringStore();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [user, setUser] = useState(auth.currentUser);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "granted") {
      setNotificationsEnabled(true);
    }
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    
    return () => unsubscribe();
  }, []);

  const requestNotifications = async () => {
    if (!("Notification" in window)) {
      alert("This browser does not support desktop notification");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setNotificationsEnabled(true);
      new Notification("Notifications Enabled!", {
        body: "We will remind you to color daily.",
      });
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 relative z-50">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400">
          <Palette className="w-6 h-6" />
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Mandala Zen</span>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="text-sm">
            {isOffline ? <CloudOff className="w-5 h-5 text-amber-500" /> : <Cloud className="w-5 h-5 text-green-500" />}
          </div>
          <button 
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
          >
            {user && user.photoURL ? (
              <img src={user.photoURL} alt="avatar" className="w-7 h-7 rounded-full" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="absolute top-14 right-0 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg rounded-bl-xl p-4 flex flex-col space-y-4">
          {/* Auth section */}
          <div className="flex flex-col space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800 text-sm">
            {user ? (
              <div className="flex flex-col space-y-3">
                <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-300 truncate">
                  <span className="truncate font-medium">{user.displayName || user.email}</span>
                </div>
                <button 
                  onClick={() => { logOut(); setMenuOpen(false); }}
                  className="flex items-center space-x-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button 
                onClick={() => { signInWithGoogle(); setMenuOpen(false); }}
                className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl transition-colors w-full"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign in with Google</span>
              </button>
            )}
          </div>
          
          {!notificationsEnabled && (
            <button 
              onClick={() => { requestNotifications(); setMenuOpen(false); }}
              className="w-full flex items-center justify-center space-x-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2.5 rounded-xl text-sm transition-colors"
            >
              <Bell className="w-4 h-4" />
              <span>Enable Reminders</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

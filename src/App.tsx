import React, { useState, useEffect } from 'react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, User, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { AnimatePresence, motion } from 'motion/react';
import { User as UserIcon, ShieldCheck, Lock, Moon, Sun, Book, PenLine, History, PieChart, LogOut, Sparkles } from 'lucide-react';
import { UserProfile } from './types';
import Editor from './components/Editor';
import Timeline from './components/Timeline';
import Stats from './components/Stats';
import { cn } from './lib/utils';
import PinLock from './components/PinLock';
import { PinLockProvider, usePinLock } from './components/PinLockProvider';
import Settings from './components/Settings';

import Home from './components/Home';

export default function App() {
  return (
    <PinLockProvider>
      <PinLock>
        <AppContent />
      </PinLock>
    </PinLockProvider>
  );
}

function AppContent() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'write' | 'timeline' | 'stats' | 'settings'>('home');

  const { savedPin, setIsSettingPin, setIsLocked, clearPin } = usePinLock();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (!userDoc.exists()) {
          const newProfile: UserProfile = {
            userId: user.uid,
            email: user.email || '',
            nickname: user.displayName || '',
            photoURL: user.photoURL || '',
            streak: 0,
            lastWroteAt: null,
            settings: {
              notificationTime: '21:00',
              darkMode: true,
            },
            createdAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'users', user.uid), newProfile);
          setProfile(newProfile);
        } else {
          setProfile(userDoc.data() as UserProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const logout = () => signOut(auth);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-night-950">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Sparkles className="text-copper w-12 h-12" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md"
        >
          <div className="mb-8 flex justify-center">
            <div className="w-20 h-20 bg-copper/20 rounded-full flex items-center justify-center">
              <Book className="w-10 h-10 text-copper" />
            </div>
          </div>
          <h1 className="text-5xl font-serif font-bold mb-4 bg-gradient-to-r from-stone-100 to-stone-400 bg-clip-text text-transparent">
            StoryDiary
          </h1>
          <p className="text-stone-400 text-lg mb-12">
            Turn your daily reflections into beautiful stories. Build a writing habit, improve your craft, and track your personal growth.
          </p>
          <button
            onClick={login}
            className="w-full py-4 px-6 bg-stone-100 text-night-950 font-semibold rounded-2xl flex items-center justify-center gap-3 hover:bg-white transition-colors"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Continue with Google
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pl-24 bg-transparent">
      {/* Navigation Rail */}
      <nav className="fixed bottom-0 left-0 right-0 md:top-0 md:bottom-0 md:w-24 bg-night-900/80 backdrop-blur-xl border-t md:border-t-0 md:border-r border-white/10 z-50 flex md:flex-col justify-around md:justify-center items-center py-4 md:gap-12">
        <button
          onClick={() => setActiveTab('home')}
          className={cn(
            "p-3 rounded-2xl transition-all duration-300",
            activeTab === 'home' ? "bg-copper text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]" : "text-stone-500 hover:text-stone-300"
          )}
        >
          <Book size={24} />
        </button>
        <button
          onClick={() => setActiveTab('write')}
          className={cn(
            "p-3 rounded-2xl transition-all duration-300",
            activeTab === 'write' ? "bg-copper text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]" : "text-stone-500 hover:text-stone-300"
          )}
        >
          <PenLine size={24} />
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={cn(
            "p-3 rounded-2xl transition-all duration-300",
            activeTab === 'timeline' ? "bg-copper text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]" : "text-stone-500 hover:text-stone-300"
          )}
        >
          <History size={24} />
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={cn(
            "p-3 rounded-2xl transition-all duration-300",
            activeTab === 'stats' ? "bg-copper text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]" : "text-stone-500 hover:text-stone-300"
          )}
        >
          <PieChart size={24} />
        </button>
        
        <button
          onClick={() => setActiveTab('settings')}
          className={cn(
            "p-3 rounded-2xl transition-all duration-300",
            activeTab === 'settings' ? "bg-copper text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]" : "text-stone-500 hover:text-stone-300"
          )}
        >
          <UserIcon size={24} />
        </button>

        <button 
          onClick={() => {
            if (savedPin) setIsLocked(true);
            else setIsSettingPin(true);
          }}
          className={cn(
            "p-3 rounded-2xl transition-all duration-300",
            savedPin ? "bg-copper/20 text-copper border border-copper/30" : "text-stone-500 hover:text-stone-300"
          )}
          title={savedPin ? "Lock App Now" : "Set Security PIN"}
        >
          {savedPin ? <Lock size={24} /> : <ShieldCheck size={24} />}
        </button>
        
        <div className="hidden md:flex flex-col mt-auto pb-4">
          <button onClick={logout} className="p-3 text-stone-500 hover:text-red-400 transition-colors">
            <LogOut size={24} />
          </button>
        </div>
      </nav>

        {/* Main Content Area */}
        <main className="max-w-4xl mx-auto p-4 md:p-12">
          <header className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-sm uppercase tracking-widest text-copper font-semibold mb-1">
                {activeTab === 'home' ? "Sanctuary" : activeTab === 'write' ? "Compose" : activeTab === 'timeline' ? "Archive" : activeTab === 'stats' ? "Progress" : "Settings"}
              </h2>
              <h1 className="text-3xl font-serif italic text-stone-100 flex items-center gap-4">
                {profile?.photoURL && (
                   <img 
                    src={profile.photoURL} 
                    className="w-10 h-10 rounded-full border border-white/10 cursor-pointer hover:scale-110 transition-transform" 
                    alt="Profile" 
                    onClick={() => setActiveTab('settings')}
                   />
                )}
                {profile?.nickname || profile?.email?.split('@')[0]}'s Sanctuary
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full">
                <Sparkles size={16} className="text-gold" />
                <span className="text-sm font-medium">{profile?.streak || 0} Day Streak</span>
              </div>
              <button onClick={logout} className="md:hidden p-2 text-stone-400">
                <LogOut size={20} />
              </button>
            </div>
          </header>

          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
              >
                <Home 
                  userName={profile?.nickname || profile?.email?.split('@')[0] || 'Writer'} 
                  onStart={() => setActiveTab('write')} 
                  onViewHistory={() => setActiveTab('timeline')}
                  onViewStats={() => setActiveTab('stats')}
                />
              </motion.div>
            )}
            {activeTab === 'write' && (
              <motion.div
                key="write"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
              >
                <Editor userId={user.uid} profile={profile} />
              </motion.div>
            )}
            {activeTab === 'timeline' && (
              <motion.div
                key="timeline"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Timeline userId={user.uid} />
              </motion.div>
            )}
            {activeTab === 'stats' && (
              <motion.div
                key="stats"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Stats profile={profile} />
              </motion.div>
            )}
            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Settings profile={profile} onUpdate={(newProfile) => setProfile(newProfile)} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    );
}

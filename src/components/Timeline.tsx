import React, { useState, useMemo } from 'react';
import { useEntries } from '../hooks/useEntries';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, ChevronRight, MessageSquare, Star, ArrowLeft, Search, Bell, X, Info } from 'lucide-react';
import { getFullDisplayDate, cn } from '../lib/utils';
import { DiaryEntry } from '../types';

interface TimelineProps {
  userId: string;
}

export default function Timeline({ userId }: TimelineProps) {
  const { entries, loading } = useEntries(userId);
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    { id: 1, title: 'Streak Milestone!', message: 'You have maintained a 3-day writing streak. Keep it up!', type: 'milestone' },
    { id: 2, title: 'New Story Analysis', message: 'Your latest entry has been analyzed. View your creative score now.', type: 'update' }
  ];

  const filteredEntries = useMemo(() => {
    return entries.filter(entry => 
      entry.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (entry.mood && entry.mood.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [entries, searchQuery]);

  if (loading) {
    return <div className="text-center py-20 text-stone-500">Opening the archives...</div>;
  }

  if (entries.length === 0) {
    return (
      <div className="text-center py-20 bg-white/5 border border-white/5 rounded-3xl">
        <h3 className="text-xl text-stone-300 font-serif mb-2">No stories yet.</h3>
        <p className="text-stone-500">Your journey hasn't begun. Start by writing your first story.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 relative">
      <AnimatePresence mode="wait">
        {selectedEntry ? (
          <motion.div
            key="details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <button
              onClick={() => setSelectedEntry(null)}
              className="flex items-center gap-2 text-stone-500 hover:text-stone-300 mb-4 transition-colors"
            >
              <ArrowLeft size={18} />
              Back to Archive
            </button>
            {/* ... rest of entry details ... */}
            <div className="glass-card p-8 md:p-12 space-y-8">
              <header className="border-b border-white/5 pb-8">
                <div className="text-copper font-medium tracking-widest text-xs uppercase mb-2">
                  {getFullDisplayDate(selectedEntry.date)}
                </div>
                <h2 className="text-4xl font-serif italic text-stone-100">
                  Reflections of {selectedEntry.mood || 'the day'}
                </h2>
              </header>

              <div className="text-xl font-serif leading-relaxed text-stone-300 whitespace-pre-wrap">
                {selectedEntry.content}
              </div>

              {selectedEntry.feedback && (
                <div className="mt-12 pt-12 border-t border-white/5">
                   <div className="flex items-center gap-4 mb-6">
                      <div className="text-3xl font-black text-copper">{selectedEntry.feedback.score}</div>
                      <div className="text-xs uppercase tracking-tighter text-stone-500">Writing Score</div>
                   </div>
                   <div className="grid md:grid-cols-2 gap-8">
                     <div className="space-y-2">
                        <h4 className="text-xs font-bold text-stone-500 uppercase">Analysis</h4>
                        <p className="text-stone-300 text-sm italic">"{selectedEntry.feedback.creativity}"</p>
                     </div>
                     <div className="bg-white/5 p-6 rounded-2xl">
                        <h4 className="text-xs font-bold text-gold uppercase mb-3">AI Suggestions</h4>
                        <ul className="space-y-2">
                          {selectedEntry.feedback.suggestions.map((s, i) => (
                            <li key={i} className="text-xs text-stone-400 flex gap-2">
                              <span className="text-copper">•</span> {s}
                            </li>
                          ))}
                        </ul>
                     </div>
                   </div>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            {/* Header with Search and Notifications */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
              <div className="relative w-full md:max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" size={18} />
                <input 
                  type="text"
                  placeholder="Search your memories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-stone-200 outline-none focus:border-copper transition-all"
                />
              </div>

              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={cn(
                    "p-3 rounded-2xl transition-all border",
                    showNotifications ? "bg-copper text-white border-copper" : "bg-white/5 border-white/10 text-stone-500 hover:text-stone-300"
                  )}
                >
                  <Bell size={20} />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-night-950"></span>
                </button>

                <AnimatePresence>
                  {showNotifications && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 top-14 w-80 bg-night-900 border border-white/10 rounded-3xl shadow-2xl p-6 z-[100]"
                    >
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-sm font-bold text-stone-200 uppercase tracking-widest">Postbox</h4>
                        <button onClick={() => setShowNotifications(false)} className="text-stone-500 hover:text-stone-300">
                          <X size={16} />
                        </button>
                      </div>
                      <div className="space-y-4">
                        {notifications.map(n => (
                          <div key={n.id} className="p-3 bg-white/5 rounded-xl border border-white/5 hover:bg-white/[0.08] transition-colors group">
                            <div className="flex gap-3">
                              <div className="p-2 bg-copper/10 rounded-lg text-copper shrink-0 h-fit">
                                <Info size={14} />
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-bold text-stone-200">{n.title}</p>
                                <p className="text-[10px] text-stone-500 leading-tight">{n.message}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="grid gap-6">
              {filteredEntries.length > 0 ? filteredEntries.map((entry) => (
                <motion.button
                  key={entry.id}
                  onClick={() => setSelectedEntry(entry)}
                  whileHover={{ scale: 1.01 }}
                  className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 text-left hover:bg-white/[0.08] transition-colors"
                >
                  <div className="flex gap-6 items-start">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 flex flex-col items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-copper uppercase">
                        {new Date(entry.date).toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                      <span className="text-2xl font-serif font-black text-stone-100 italic">
                        {new Date(entry.date).getDate()}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-1">
                        {entry.mood || 'Diary Entry'}
                      </h3>
                      <p className="text-stone-300 font-serif italic text-lg line-clamp-1 max-w-lg">
                        {entry.content}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    {entry.feedback && (
                      <div className="flex items-center gap-2 px-3 py-1 bg-copper/10 rounded-full border border-copper/20">
                        <Star size={12} className="text-copper fill-copper" />
                        <span className="text-xs font-bold text-copper">{entry.feedback.score}</span>
                      </div>
                    )}
                    <ChevronRight className="text-stone-700 md:block hidden" />
                  </div>
                </motion.button>
              )) : (
                <div className="text-center py-20 text-stone-500 border border-dashed border-white/10 rounded-3xl">
                  No entries found matching "{searchQuery}"
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

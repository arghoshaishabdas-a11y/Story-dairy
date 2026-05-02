import React from 'react';
import { motion } from 'motion/react';
import { PenLine, History, PieChart, Sparkles, Book, ArrowRight } from 'lucide-react';

interface HomeProps {
  userName: string;
  onStart: () => void;
  onViewHistory: () => void;
  onViewStats: () => void;
}

export default function Home({ userName, onStart, onViewHistory, onViewStats }: HomeProps) {
  return (
    <div className="space-y-12 py-8">
      {/* Hero Welcome */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <span className="text-copper font-medium tracking-[0.3em] uppercase text-xs">Welcome Back</span>
        <h1 className="text-5xl md:text-6xl font-serif italic text-stone-100">
          Hello, {userName}
        </h1>
        <p className="text-stone-400 text-lg max-w-xl mx-auto italic font-serif">
          "The historian will tell you what happened. The novelist will tell you how it felt."
        </p>
      </motion.div>

      {/* Main Actions Grid */}
      <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
        <motion.button
          whileHover={{ scale: 1.02, y: -5 }}
          whileTap={{ scale: 0.98 }}
          onClick={onStart}
          className="group relative overflow-hidden glass-card p-10 text-left border-copper/30 bg-copper/5 hover:bg-copper/10 transition-all duration-500 flex flex-col justify-between min-h-[280px]"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <PenLine size={120} />
          </div>
          <div>
            <div className="w-14 h-14 bg-copper text-white rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
              <PenLine size={28} />
            </div>
            <h3 className="text-2xl font-serif text-stone-100 mb-2">New Chapter</h3>
            <p className="text-stone-400 text-sm leading-relaxed">
              Pour your thoughts onto the digital parchment. Capture today's feelings forever.
            </p>
          </div>
          <div className="flex items-center gap-2 text-copper font-bold text-sm uppercase tracking-widest mt-6">
            Start Writing <ArrowRight size={16} />
          </div>
        </motion.button>

        <div className="grid gap-6">
          <motion.button
            whileHover={{ scale: 1.02, x: 5 }}
            whileTap={{ scale: 0.98 }}
            onClick={onViewHistory}
            className="glass-card p-6 flex items-center gap-6 text-left hover:bg-white/5 transition-all"
          >
            <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-stone-300">
              <History size={24} />
            </div>
            <div>
              <h4 className="text-stone-100 font-medium">Memory Lane</h4>
              <p className="text-stone-500 text-xs mt-0.5">Relive your past entries</p>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, x: 5 }}
            whileTap={{ scale: 0.98 }}
            onClick={onViewStats}
            className="glass-card p-6 flex items-center gap-6 text-left hover:bg-white/5 transition-all"
          >
            <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-stone-300">
              <PieChart size={24} />
            </div>
            <div>
              <h4 className="text-stone-100 font-medium">Writing Pulse</h4>
              <p className="text-stone-500 text-xs mt-0.5">View your growth analytics</p>
            </div>
          </motion.button>

          <div className="glass-card p-6 flex items-center justify-between border-stone-800/50">
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gold/10 rounded-full flex items-center justify-center text-gold">
                  <Sparkles size={20} />
                </div>
                <span className="text-sm text-stone-400">AI remains ready...</span>
             </div>
             <div className="text-[10px] uppercase tracking-widest text-stone-600 font-black">Connected</div>
          </div>
        </div>
      </div>

      {/* Quote/Motivation */}
      <motion.div 
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         transition={{ delay: 0.5 }}
         className="text-center pt-8 border-t border-white/5"
      >
        <div className="flex items-center justify-center gap-3 text-stone-600 mb-2">
           <Book size={14} />
           <span className="text-[10px] uppercase tracking-[0.2em] font-bold">Today is a blank page</span>
        </div>
        <p className="text-xs text-stone-500">You've written 12 chapters so far this season.</p>
      </motion.div>
    </div>
  );
}

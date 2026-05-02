import React from 'react';
import { UserProfile } from '../types';
import { useEntries } from '../hooks/useEntries';
import { motion } from 'motion/react';
import { Flame, Star, BookOpen, Clock, Target, Award } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Stats({ profile }: { profile: UserProfile | null }) {
  const { entries } = useEntries(profile?.userId || '');

  const averageScore = entries.length > 0 
    ? (entries.reduce((acc, curr) => acc + (curr.feedback?.score || 0), 0) / entries.length).toFixed(1)
    : 0;

  const totalWords = entries.reduce((acc, curr) => acc + curr.content.split(/\s+/).length, 0);

  return (
    <div className="space-y-8">
      <div className="grid md:grid-cols-3 gap-6">
        <StatCard 
          icon={Flame} 
          label="Current Streak" 
          value={`${profile?.streak || 0} Days`} 
          color="text-orange-500" 
        />
        <StatCard 
          icon={Star} 
          label="Avg Writing Score" 
          value={`${averageScore}/10`} 
          color="text-copper" 
        />
        <StatCard 
          icon={BookOpen} 
          label="Total Volume" 
          value={`${totalWords} Words`} 
          color="text-indigo-400" 
        />
      </div>

      <div className="glass-card p-8">
        <h3 className="text-xl font-serif italic text-stone-100 flex items-center gap-3 mb-8">
          <Award className="text-gold" />
          Writing Journey Goals
        </h3>
        
        <div className="space-y-6 text-sm">
           <GoalItem 
             label="Beginner Narrator" 
             description="Write 5 entries to unlock initial styling" 
             progress={(entries.length / 5) * 100} 
           />
           <GoalItem 
             label="Storytelling Apprentice" 
             description="Reach a writing score of 8.0" 
             progress={(Number(averageScore) / 8) * 100} 
           />
           <GoalItem 
             label="Consistent Keeper" 
             description="Maintain a 7-day streak" 
             progress={((profile?.streak || 0) / 7) * 100} 
           />
        </div>
      </div>

      <div className="bg-white/5 p-8 rounded-3xl border border-white/5">
        <h3 className="text-sm uppercase tracking-widest text-stone-500 font-bold mb-6">Growth Over Time</h3>
        <div className="flex items-end gap-2 h-32">
          {entries.slice(0, 14).reverse().map((entry, i) => (
             <motion.div 
               key={entry.id}
               initial={{ height: 0 }}
               animate={{ height: `${(entry.feedback?.score || 1) * 10}%` }}
               transition={{ delay: i * 0.05 }}
               className="flex-1 bg-gradient-to-t from-copper/20 to-copper rounded-t-lg"
             />
          ))}
          {Array.from({ length: Math.max(0, 14 - entries.length) }).map((_, i) => (
            <div key={i} className="flex-1 bg-white/5 rounded-t-lg h-4" />
          ))}
        </div>
        <div className="flex justify-between mt-4 text-[10px] uppercase text-stone-600 font-bold">
           <span>14 Days Ago</span>
           <span>Today</span>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any, label: string, value: string, color: string }) {
  return (
    <div className="glass-card p-6 border-white/5 hover:border-white/10 transition-colors">
      <div className={cn("w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-4", color)}>
        <Icon size={20} />
      </div>
      <h4 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-1">{label}</h4>
      <p className="text-2xl font-serif font-black text-stone-100 italic">{value}</p>
    </div>
  );
}

function GoalItem({ label, description, progress }: { label: string, description: string, progress: number }) {
  const clampedProgress = Math.min(100, Math.max(0, progress));
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <div>
          <h4 className="font-semibold text-stone-300">{label}</h4>
          <p className="text-xs text-stone-500">{description}</p>
        </div>
        <span className="text-[10px] font-bold text-copper">{Math.round(clampedProgress)}%</span>
      </div>
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${clampedProgress}%` }}
          className="h-full bg-copper"
        />
      </div>
    </div>
  );
}

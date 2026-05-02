import React, { useState, useEffect, useRef } from 'react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, CheckCircle2, AlertCircle, Wand2, ArrowRight, Save, Smile, LucideIcon, Heart, Cloud, Moon, Zap, Flame, Mic, MicOff, Ghost, Coffee, Sun } from 'lucide-react';
import { analyzeStory } from '../lib/gemini';
import { DiaryEntry, Feedback, GrammarCorrection, UserProfile } from '../types';
import { cn, formatDate } from '../lib/utils';
import ReactMarkdown from 'react-markdown';

interface EditorProps {
  userId: string;
  profile: UserProfile | null;
}

const moods: { label: string, icon: LucideIcon, color: string }[] = [
  { label: 'Peaceful', icon: Moon, color: 'text-indigo-400' },
  { label: 'Happy', icon: Sun, color: 'text-yellow-400' },
  { label: 'Inspired', icon: Zap, color: 'text-purple-400' },
  { label: 'Grateful', icon: Heart, color: 'text-pink-400' },
  { label: 'Wistful', icon: Cloud, color: 'text-blue-400' },
  { label: 'Tired', icon: Coffee, color: 'text-stone-500' },
  { label: 'Solitary', icon: Ghost, color: 'text-stone-400' },
  { label: 'Stressed', icon: Flame, color: 'text-orange-400' },
];

export default function Editor({ userId, profile }: EditorProps) {
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('Peaceful');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<{ feedback: Feedback, grammarCorrections: GrammarCorrection[] } | null>(null);
  const [saved, setSaved] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [content]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: any) => {
          const transcript = Array.from(event.results)
            .map((result: any) => result[0])
            .map((result: any) => result.transcript)
            .join('');
          setContent(prev => prev + ' ' + transcript);
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleAnalyze = async () => {
    if (content.length < 50) {
      alert("Please write a bit more (at least 50 characters) to get a helpful analysis.");
      return;
    }
    setAnalyzing(true);
    try {
      const data = await analyzeStory(content);
      setAnalysis(data);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFixAll = () => {
    if (!analysis) return;
    let newContent = content;
    // Simple replacement - in a real app, you'd want something more robust
    analysis.grammarCorrections.forEach(corr => {
      if (newContent.includes(corr.error)) {
        newContent = newContent.replace(corr.error, corr.suggestion);
      }
    });
    setContent(newContent);
    // Clear corrections after fixing
    setAnalysis({ ...analysis, grammarCorrections: [] });
  };

  const handleSave = async () => {
    try {
      const today = formatDate(new Date());
      const entryData: Partial<DiaryEntry> = {
        userId,
        content,
        date: today,
        mood,
        rating: analysis?.feedback.score || 0,
        feedback: analysis?.feedback || undefined,
        grammarCorrections: analysis?.grammarCorrections || [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'users', userId, 'entries'), entryData);
      
      // Update streak if needed
      const userRef = doc(db, 'users', userId);
      const todayDate = new Date().toDateString();
      const lastWroteAt = profile?.lastWroteAt ? new Date(profile.lastWroteAt).toDateString() : '';

      if (lastWroteAt !== todayDate) {
        await updateDoc(userRef, {
          streak: increment(1),
          lastWroteAt: todayDate
        });
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      setContent('');
      setAnalysis(null);
    } catch (error) {
      console.error("Save failed", error);
    }
  };

  return (
    <div className="space-y-8 pb-32">
      {/* Date Display */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end gap-2 md:gap-4 mb-4"
      >
        <span className="text-6xl md:text-7xl font-serif font-black text-stone-100 italic leading-none">
          {new Date().getDate()}
        </span>
        <div className="flex flex-col">
          <span className="text-copper font-bold uppercase tracking-[0.2em] text-xs">
            {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
          </span>
          <span className="text-stone-400 font-serif italic text-xl">
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
        </div>
      </motion.div>

      <div className="glass-card p-4 md:p-8">
        <div className="flex flex-wrap gap-3 mb-8">
          {moods.map((m) => (
            <button
              key={m.label}
              onClick={() => setMood(m.label)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full border transition-all",
                mood === m.label 
                  ? "bg-white/10 border-white/20 text-white" 
                  : "bg-transparent border-white/5 text-stone-500 hover:border-white/10"
              )}
            >
              <m.icon size={16} className={cn(mood === m.label ? m.color : "text-current")} />
              <span className="text-sm font-medium">{m.label}</span>
            </button>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Tonight, I'd like to tell a story about..."
          className="w-full bg-transparent border-none focus:ring-0 text-xl font-serif leading-relaxed text-stone-200 placeholder:text-stone-700 min-h-[300px] resize-none overflow-hidden"
        />

        <div className="flex justify-end mt-4">
           {recognitionRef.current && (
             <button
               onClick={toggleListening}
               className={cn(
                 "p-4 rounded-full transition-all",
                 isListening ? "bg-red-500/20 text-red-500 animate-pulse" : "bg-white/5 text-stone-500 hover:text-stone-300"
               )}
               title={isListening ? "Stop Listening" : "Voice to Text"}
             >
               {isListening ? <MicOff size={24} /> : <Mic size={24} />}
             </button>
           )}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 pt-8 border-t border-white/5">
          <div className="flex gap-4">
            <button
              onClick={handleAnalyze}
              disabled={analyzing || !content}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-2xl hover:bg-indigo-600/30 transition-all disabled:opacity-50"
            >
              {analyzing ? (
                 <motion.div
                 animate={{ rotate: 360 }}
                 transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
               >
                 <Sparkles size={18} />
               </motion.div>
              ) : <Wand2 size={18} />}
              Analyze with AI
            </button>
            
            {analysis && analysis.grammarCorrections.length > 0 && (
              <button
                onClick={handleFixAll}
                className="flex items-center gap-2 px-6 py-3 bg-green-600/20 text-green-400 border border-green-500/30 rounded-2xl hover:bg-green-600/30 transition-all font-medium"
              >
                <CheckCircle2 size={18} />
                Fix {analysis.grammarCorrections.length} Errors
              </button>
            )}
          </div>

          <button
            onClick={handleSave}
            disabled={!content || analyzing}
            className="flex items-center gap-2 px-8 py-3 bg-copper text-white rounded-2xl hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all font-semibold disabled:opacity-50"
          >
            {saved ? <CheckCircle2 size={18} /> : <Save size={18} />}
            {saved ? "Story Saved" : "Save Story"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="space-y-6"
          >
            <div className="glass-card p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-serif italic text-stone-100 flex items-center gap-3">
                  <Sparkles className="text-gold" />
                  Your Story Analysis
                </h3>
                <div className="flex flex-col items-end">
                   <span className="text-4xl font-serif font-black text-copper">{analysis.feedback.score}/10</span>
                   <span className="text-xs uppercase tracking-tighter text-stone-500">Writing Score</span>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <AnalysisItem label="Creativity" value={analysis.feedback.creativity} />
                  <AnalysisItem label="Emotional Depth" value={analysis.feedback.emotionalDepth} />
                  <AnalysisItem label="Clarity" value={analysis.feedback.clarity} />
                  <AnalysisItem label="Vocabulary" value={analysis.feedback.vocabulary} />
                </div>
                
                <div className="bg-white/5 rounded-2xl p-6">
                   <h4 className="text-xs uppercase tracking-widest text-gold font-bold mb-4">Suggestions for Growth</h4>
                   <ul className="space-y-3">
                     {analysis.feedback.suggestions.map((s, i) => (
                       <li key={i} className="flex gap-3 text-stone-300 text-sm leading-relaxed">
                         <div className="w-1.5 h-1.5 rounded-full bg-copper mt-1.5 shrink-0" />
                         {s}
                       </li>
                     ))}
                   </ul>
                </div>
              </div>

              {analysis.grammarCorrections.length > 0 && (
                <div className="mt-12">
                  <h4 className="text-xs uppercase tracking-widest text-red-400 font-bold mb-6">Writing Refinements</h4>
                  <div className="space-y-4">
                    {analysis.grammarCorrections.map((corr, i) => (
                      <div key={i} className="flex gap-4 p-4 rounded-xl bg-red-400/5 border border-red-400/10">
                        <AlertCircle className="text-red-400 shrink-0" size={20} />
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="line-through text-stone-500 text-sm italic">"{corr.error}"</span>
                            <ArrowRight size={14} className="text-stone-600" />
                            <span className="text-green-400 font-medium">"{corr.suggestion}"</span>
                          </div>
                          <p className="text-stone-400 text-xs">{corr.explanation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AnalysisItem({ label, value }: { label: string, value: string }) {
  return (
    <div>
      <h4 className="text-xs uppercase font-bold text-stone-500 mb-1">{label}</h4>
      <p className="text-stone-200 text-sm leading-relaxed">{value}</p>
    </div>
  );
}

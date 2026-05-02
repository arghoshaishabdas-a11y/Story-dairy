import React, { useState } from 'react';
import { UserProfile } from '../types';
import { db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Camera, Save, User as UserIcon, CheckCircle2, ShieldOff, ShieldAlert } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { usePinLock } from './PinLockProvider';

interface SettingsProps {
  profile: UserProfile | null;
  onUpdate: (profile: UserProfile) => void;
}

export default function Settings({ profile, onUpdate }: SettingsProps) {
  const { savedPin, clearPin, setIsSettingPin } = usePinLock();
  const [nickname, setNickname] = useState(profile?.nickname || '');
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Resize to max 200x200 for Firestore storage
        const maxDim = 200;
        if (width > height) {
          if (width > maxDim) {
            height *= maxDim / width;
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width *= maxDim / height;
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Convert to quality-compressed JPEG Base64
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        setPhotoURL(dataUrl);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      const userRef = doc(db, 'users', profile.userId);
      const updates = { nickname, photoURL };
      await updateDoc(userRef, updates);
      onUpdate({ ...profile, ...updates });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Update failed", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="glass-card p-8">
        <div className="flex flex-col items-center mb-12">
           <div className="relative group">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white/5 group-hover:border-copper transition-all">
                {photoURL ? (
                  <img src={photoURL} className="w-full h-full object-cover" alt="Profile" />
                ) : (
                  <div className="w-full h-full bg-white/5 flex items-center justify-center text-stone-500">
                    <UserIcon size={48} />
                  </div>
                )}
              </div>
              <input 
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
              <button 
                className="absolute bottom-0 right-0 p-2 bg-copper text-white rounded-full shadow-lg hover:scale-110 active:scale-95 transition-transform"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={18} />
              </button>
           </div>
           <h3 className="mt-4 text-stone-400 text-sm font-medium">Profile Personalization</h3>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Nickname</label>
            <input 
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="What should we call you?"
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-stone-100 placeholder:text-stone-700 focus:border-copper outline-none transition-all"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={saving}
            className="w-full py-4 bg-copper text-white font-bold rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-copper/20 hover:shadow-copper/40 transition-all disabled:opacity-50"
          >
            {saved ? <CheckCircle2 size={20} /> : <Save size={20} />}
            {saving ? "Saving Changes..." : saved ? "Profile Updated" : "Save Settings"}
          </motion.button>
        </div>
      </div>

      <div className="p-8 border border-white/5 rounded-3xl bg-white/5">
        <h4 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-4">Security</h4>
        <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
          <div className="flex items-center gap-4">
             <div className={cn("p-3 rounded-xl", savedPin ? "bg-green-500/10 text-green-500" : "bg-white/5 text-stone-600")}>
                {savedPin ? <ShieldAlert size={20} /> : <ShieldOff size={20} />}
             </div>
             <div>
                <p className="text-sm font-bold text-stone-200">{savedPin ? "PIN Protection Active" : "No PIN Protection"}</p>
                <p className="text-xs text-stone-500">{savedPin ? "Your diary is locked with a 4-digit code." : "Enable a PIN to protect your entries."}</p>
             </div>
          </div>
          <button 
            type="button"
            onClick={() => {
               if (savedPin) {
                 if (confirm("Disable PIN protection?")) clearPin();
               } else {
                 setIsSettingPin(true);
               }
            }}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all",
              savedPin ? "bg-red-500/10 text-red-500 hover:bg-red-500/20" : "bg-copper text-white shadow-lg"
            )}
          >
            {savedPin ? "Disable" : "Enable"}
          </button>
        </div>
      </div>

      <div className="p-8 border border-white/5 rounded-3xl bg-white/5 opacity-50">
        <h4 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-4">Account Privacy</h4>
        <p className="text-stone-400 text-sm leading-relaxed mb-6">
          Your nickname and profile picture are only visible to you in this session. All data is securely stored in your personal cloud repository.
        </p>
      </div>
    </div>
  );
}

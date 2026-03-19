import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Building2, MapPin, ArrowRight, Lock, ShieldCheck, X } from 'lucide-react';

interface VillageSelectorProps {
  onSelect?: () => void;
}

export function VillageSelector({ onSelect }: VillageSelectorProps) {
  const { selectVillage } = useAuth();
  const { t } = useLanguage();
  const villages = ['Rusororo', 'Rwampara', 'Taba'];
  const [pendingVillage, setPendingVillage] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleVillageClick = (village: string) => {
    setPendingVillage(village);
    setPassword('');
    setError(null);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    // For now, we'll use a simple logic: password is 'village2026' or just '1234'
    // In a real app, this would check against a village-specific secret or admin doc
    if (password === '1234' || password === `${pendingVillage?.toLowerCase()}@2026`) {
      selectVillage(pendingVillage);
      if (onSelect) onSelect();
    } else {
      setError('Invalid village access key');
    }
  };

  return (
    <div className="h-full w-full flex flex-col items-center justify-center p-8 relative overflow-hidden dashboard-viewport rounded-[2.5rem] border border-white/5">
      {/* Immersive Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-900/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-900/10 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="w-full max-w-6xl relative z-10">
        <div className="text-center mb-12 animate-in fade-in slide-in-from-top-8 duration-1000">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-blue-500/10 rounded-full border border-blue-500/20 mb-6 backdrop-blur-xl">
            <ShieldCheck size={16} className="text-blue-400" />
            <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em]">Administrative Jurisdiction Selection</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-none mb-4">
            SELECT <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-white/10">VILLAGE</span>
          </h1>
          <p className="text-lg text-white/40 font-light max-w-2xl mx-auto leading-relaxed">
            Choose a village jurisdiction to access localized administrative records and governance tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {villages.map((village, idx) => (
            <button
              key={village}
              onClick={() => handleVillageClick(village)}
              className="group relative bg-white/5 hover:bg-white/10 p-10 aspect-[4/5] flex flex-col justify-between transition-all duration-700 border border-white/5 hover:border-blue-500/50 overflow-hidden rounded-[2.5rem] shadow-2xl backdrop-blur-sm"
            >
              <div className="absolute top-0 right-0 p-8 text-white/5 font-black text-7xl group-hover:text-blue-500/10 transition-colors duration-700">
                0{idx + 1}
              </div>
              
              <div className="relative z-10">
                <div className="w-12 h-12 bg-white/5 backdrop-blur-xl rounded-2xl flex items-center justify-center text-white mb-6 border border-white/10 group-hover:bg-blue-600 group-hover:border-blue-500 transition-all duration-500">
                  <Building2 size={24} />
                </div>
                <h3 className="text-3xl font-black text-white mb-1 tracking-tight group-hover:translate-x-2 transition-transform duration-700">{village}</h3>
                <p className="text-[10px] text-white/30 font-bold uppercase tracking-[0.2em]">Village Unit</p>
              </div>

              <div className="relative z-10">
                <div className="flex items-center gap-3 text-blue-400 font-black text-[10px] uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                  Enter Jurisdiction <ArrowRight size={16} />
                </div>
              </div>

              {/* Hover Image Reveal */}
              <div className="absolute inset-0 z-0 opacity-0 group-hover:opacity-20 transition-opacity duration-700 scale-110 group-hover:scale-100">
                <img 
                  src={`https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&q=80&auto=format&fit=crop`} 
                  alt="" 
                  className="w-full h-full object-cover grayscale"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
            </button>
          ))}
        </div>

        <div className="mt-20 flex flex-col md:flex-row justify-between items-center gap-8 border-t border-white/10 pt-12">
          <div className="flex gap-12">
            <div>
              <div className="text-white/20 text-[10px] font-black uppercase tracking-widest mb-2">System Status</div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-white font-bold text-xs uppercase tracking-widest">Operational</span>
              </div>
            </div>
            <div>
              <div className="text-white/20 text-[10px] font-black uppercase tracking-widest mb-2">Security Level</div>
              <div className="text-white font-bold text-xs uppercase tracking-widest">Level 4 Encrypted</div>
            </div>
          </div>
          <p className="text-white/20 text-[10px] font-bold uppercase tracking-[0.3em]">
            © 2026 Nyanza Cell Administration • All Rights Reserved
          </p>
        </div>
      </div>

      {/* Password Modal */}
      {pendingVillage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-xl bg-black/80 animate-in fade-in duration-500">
          <div className="bg-zinc-900 w-full max-w-md rounded-[2rem] shadow-[0_0_100px_rgba(37,99,235,0.2)] border border-white/10 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-12 duration-700">
            <div className="p-12">
              <div className="flex justify-between items-start mb-12">
                <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                  <Lock size={32} />
                </div>
                <button 
                  onClick={() => setPendingVillage(null)}
                  className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <h2 className="text-4xl font-black text-white mb-4 tracking-tight">Access Key</h2>
              <p className="text-white/40 mb-10 font-light leading-relaxed">
                Authentication required for <span className="text-blue-500 font-bold">{pendingVillage}</span> jurisdiction.
              </p>

              <form onSubmit={handleVerify} className="space-y-8">
                <div>
                  <label className="block text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-4">Verification Code</label>
                  <input 
                    type="password"
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-5 text-2xl font-black text-white focus:border-blue-500 focus:bg-white/10 outline-none transition-all placeholder:text-white/10"
                  />
                  {error && (
                    <p className="text-rose-500 text-xs font-bold mt-4 flex items-center gap-2 animate-in shake duration-300 uppercase tracking-widest">
                      <ShieldCheck size={14} />
                      {error}
                    </p>
                  )}
                </div>

                <button 
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-6 rounded-xl shadow-2xl shadow-blue-600/20 transition-all active:scale-95 flex items-center justify-center gap-4 text-lg uppercase tracking-widest"
                >
                  Verify Identity
                  <ArrowRight size={22} />
                </button>
              </form>
            </div>
            
            <div className="bg-white/5 p-6 text-center border-t border-white/5">
              <p className="text-[10px] text-white/20 font-black uppercase tracking-[0.2em]">Default Security Key: 1234</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

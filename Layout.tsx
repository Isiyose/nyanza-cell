import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { 
  LayoutDashboard, Users, FolderOpen, UserPlus, 
  Repeat, Inbox, Bell, HeartPulse, CheckSquare, 
  ShieldAlert, ScrollText, LogOut, Moon, Sun, Palette,
  Check, Building2, Map as MapIcon, BellRing, MessageSquare,
  ChevronDown, ChevronRight, Baby, Search
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export function Layout({ children, activeTab, setActiveTab }: { children: React.ReactNode, activeTab: string, setActiveTab: (t: string) => void }) {
  const { user, logout, selectedVillage, selectVillage } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const { isDark, toggleDark, accentColor, setAccentColor } = useTheme();
  const [showTheme, setShowTheme] = useState(false);
  const [showLanguage, setShowLanguage] = useState(false);
  const [showVillages, setShowVillages] = useState(false);
  const [notifications, setNotifications] = useState<{ id: string, type: string, title: string }[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (!user) return;

    const unsubMessages = onSnapshot(
      query(collection(db, 'messages'), where('isRead', '==', false)),
      (snapshot) => {
        const msgs = snapshot.docs.map(doc => ({ id: doc.id, type: 'message', title: `New message from ${doc.data().from}` }));
        setNotifications(prev => [...prev.filter(n => n.type !== 'message'), ...msgs]);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'messages')
    );

    const unsubTransfers = onSnapshot(
      query(collection(db, 'transfers'), where('status', '==', 'pending')),
      (snapshot) => {
        const trfs = snapshot.docs.map(doc => ({ id: doc.id, type: 'transfer', title: `Pending transfer: ${doc.data().citizenName}` }));
        setNotifications(prev => [...prev.filter(n => n.type !== 'transfer'), ...trfs]);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'transfers')
    );

    return () => {
      unsubMessages();
      unsubTransfers();
    };
  }, [user]);

  if (!user) return null;

  const accentColors: { id: 'blue' | 'emerald' | 'rose' | 'amber' | 'indigo' | 'violet', class: string }[] = [
    { id: 'blue', class: 'bg-blue-500' },
    { id: 'emerald', class: 'bg-emerald-500' },
    { id: 'rose', class: 'bg-rose-500' },
    { id: 'amber', class: 'bg-amber-500' },
    { id: 'indigo', class: 'bg-indigo-500' },
    { id: 'violet', class: 'bg-violet-500' },
  ];

  const navCategories = [
    {
      title: 'Main',
      items: [
        { id: 'home', icon: LayoutDashboard, label: t('sd_dash'), roles: ['superadmin', 'admin', 'viewer'] },
        { id: 'switch-village', icon: Building2, label: 'Select Village', roles: ['superadmin', 'admin'] },
      ]
    },
    {
      title: 'Settings',
      items: [
        { id: 'theme', icon: Palette, label: 'Theme Color', roles: ['superadmin', 'admin', 'viewer'] },
        { id: 'language', icon: MessageSquare, label: 'Language', roles: ['superadmin', 'admin', 'viewer'] },
        { id: 'dark-mode', icon: isDark ? Sun : Moon, label: isDark ? 'Light Mode' : 'Dark Mode', roles: ['superadmin', 'admin', 'viewer'] },
      ]
    }
  ];

  const [collapsedCats, setCollapsedCats] = useState<Record<number, boolean>>({});

  const toggleCat = (idx: number) => {
    setCollapsedCats(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 font-sans overflow-hidden transition-colors duration-200">
      {/* Sidebar */}
      <div className="sidebar w-64 shrink-0 h-full">
        <div className="p-8 text-center border-b border-white/5 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-b from-blue-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10">
            <h2 className="m-0 text-2xl font-black uppercase tracking-tighter text-white">Nyanza <span className="text-blue-500">Cell</span></h2>
            <div className="flex items-center justify-center gap-2 mt-2">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <p className="text-[10px] text-white/40 font-black uppercase tracking-[0.2em]">{selectedVillage || 'Cell Level'}</p>
            </div>
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 text-[10px] font-bold text-white/60 uppercase tracking-widest">
              <ShieldAlert size={12} className="text-blue-500" />
              {user.role}
            </div>
          </div>
        </div>
        <div className="flex-grow pt-4 flex flex-col overflow-y-auto pb-8">
          {navCategories.map((category, catIdx) => {
            const visibleItems = category.items.filter(item => item.roles?.includes(user.role));
            if (visibleItems.length === 0) return null;

            const isCollapsed = collapsedCats[catIdx];

            return (
              <div key={catIdx} className="mb-2">
                <button 
                  onClick={() => toggleCat(catIdx)}
                  className="w-full px-6 py-2 flex items-center justify-between group hover:bg-white/5 transition-colors rounded-lg"
                >
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 group-hover:text-white/60 transition-colors">
                    {category.title}
                  </span>
                  <div className="text-white/20 group-hover:text-white/40 transition-colors">
                    {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                  </div>
                </button>
                
                {!isCollapsed && (
                  <div className="animate-in slide-in-from-top-1 duration-200 space-y-0.5">
                    {visibleItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      
                      return (
                        <div key={item.id}>
                          <button
                            onClick={() => {
                              if (item.id === 'dark-mode') {
                                toggleDark();
                              } else if (item.id === 'theme') {
                                setShowTheme(!showTheme);
                                setShowLanguage(false);
                                setShowVillages(false);
                              } else if (item.id === 'language') {
                                setShowLanguage(!showLanguage);
                                setShowTheme(false);
                                setShowVillages(false);
                              } else if (item.id === 'switch-village') {
                                setActiveTab('switch-village');
                                setShowVillages(false);
                                setShowTheme(false);
                                setShowLanguage(false);
                              } else {
                                setActiveTab(item.id);
                                setShowTheme(false);
                                setShowLanguage(false);
                                setShowVillages(false);
                              }
                            }}
                            className={twMerge(
                              "nav-link w-full",
                              (activeTab === item.id || (item.id === 'theme' && showTheme) || (item.id === 'language' && showLanguage)) && "active",
                              item.id === 'manage-admins' && !isActive && "text-amber-500"
                            )}
                          >
                            <Icon size={18} className={(isActive || (item.id === 'theme' && showTheme) || (item.id === 'language' && showLanguage)) ? "icon" : ""} />
                            <span>{item.label}</span>
                          </button>
                          
                          {/* Village Picker */}
                          {item.id === 'switch-village' && showVillages && (
                            <div className="px-2 py-2 mx-2 mt-1 bg-white/5 rounded-xl border border-white/5 space-y-1 animate-in slide-in-from-top-1 duration-200">
                              {['Rusororo', 'Rwampara', 'Taba'].map(v => (
                                <button
                                  key={v}
                                  onClick={() => {
                                    selectVillage(v);
                                    setActiveTab('home');
                                    setShowVillages(false);
                                  }}
                                  className={twMerge(
                                    "w-full text-left px-4 py-2 rounded-lg text-xs font-bold transition-all",
                                    selectedVillage === v ? "bg-white/20 text-white" : "text-white/40 hover:bg-white/5 hover:text-white/60"
                                  )}
                                >
                                  {v}
                                </button>
                              ))}
                            </div>
                          )}
                          
                          {/* Theme Picker */}
                          {item.id === 'theme' && showTheme && (
                            <div className="px-5 py-4 mx-2 mt-1 bg-white/5 rounded-xl border border-white/5 animate-in slide-in-from-top-1 duration-200">
                              <div className="flex flex-wrap gap-2">
                                {accentColors.map(color => (
                                  <button
                                    key={color.id}
                                    onClick={() => setAccentColor(color.id)}
                                    className={twMerge(
                                      "w-6 h-6 rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95 border border-white/10",
                                      color.class
                                    )}
                                  >
                                    {accentColor === color.id && <Check size={12} className="text-white" />}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Language Picker */}
                          {item.id === 'language' && showLanguage && (
                            <div className="px-2 py-2 mx-2 mt-1 bg-white/5 rounded-xl border border-white/5 space-y-1 animate-in slide-in-from-top-1 duration-200">
                              {[
                                { id: 'en', label: 'English' },
                                { id: 'fr', label: 'French' },
                                { id: 'sw', label: 'Kiswahili' },
                                { id: 'rw', label: 'Kinyarwanda' }
                              ].map(l => (
                                <button
                                  key={l.id}
                                  onClick={() => setLang(l.id)}
                                  className={twMerge(
                                    "w-full text-left px-4 py-2 rounded-lg text-xs font-bold transition-all",
                                    lang === l.id ? "bg-white/20 text-white" : "text-white/40 hover:bg-white/5 hover:text-white/60"
                                  )}
                                >
                                  {l.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <button 
          onClick={logout}
          className="bg-rose-700 hover:bg-rose-800 text-white border-none p-4 text-sm cursor-pointer transition-colors font-semibold uppercase flex items-center justify-center gap-2"
        >
          <LogOut size={18} />
          {t('sd_out')}
        </button>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Topbar removed as requested */}

        {/* Page Content */}
        <div className="content-section flex-grow">
          {children}
        </div>
      </div>
    </div>
  );
}

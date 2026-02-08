
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import InternalTransfer from './components/InternalTransfer';
import ExternalTransfer from './components/ExternalTransfer';
import IncomingExternal from './components/IncomingExternal';
import BirthPrediction from './components/BirthPrediction';
import ServicePurchase from './components/ServicePurchase';
import UnpaidLeave from './components/UnpaidLeave';
import Assignment from './components/Assignment';
import Death from './components/Death';
import Resignation from './components/Resignation';
import JobLoss from './components/JobLoss';
import Retirees from './components/Retirees';
import Dashboard from './components/Dashboard';
import { MenuCategory } from './types';
import { Search, Bell, Settings, X, Moon, Sun, Check, ChevronDown, Users, ArrowLeftRight, Calendar, Layers, CheckCircle } from 'lucide-react';

const ACCENT_COLORS = [
  { id: 'indigo', label: 'نيلي', color: '#4f46e5', light: '#eef2ff', dark: '#3730a3' },
  { id: 'emerald', label: 'زمردي', color: '#10b981', light: '#ecfdf5', dark: '#065f46' },
  { id: 'rose', label: 'وردي', color: '#f43f5e', light: '#fff1f2', dark: '#9f1239' },
  { id: 'amber', label: 'كهرماني', color: '#f59e0b', light: '#fffbeb', dark: '#92400e' },
  { id: 'blue', label: 'أزرق', color: '#3b82f6', light: '#eff6ff', dark: '#1e40af' },
];

const SEARCH_CATEGORIES = [
  { id: 'all', label: 'الكل', icon: <Layers size={14} /> },
  { id: 'employees', label: 'الموظفين', icon: <Users size={14} /> },
  { id: 'transfers', label: 'النقل', icon: <ArrowLeftRight size={14} /> },
  { id: 'leaves', label: 'الإجازات', icon: <Calendar size={14} /> },
];

const App: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('dashboard');
  const [showSettings, setShowSettings] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [accentColor, setAccentColor] = useState(() => localStorage.getItem('accent') || 'blue');
  const [searchContext, setSearchContext] = useState('all');
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);
  const [globalSearchTerm, setGlobalSearchTerm] = useState("");
  
  // نظام التنبيهات العالمي
  const [toast, setToast] = useState<{show: boolean, message: string}>({ show: false, message: "" });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const config = ACCENT_COLORS.find(c => c.id === accentColor) || ACCENT_COLORS[4];
    document.documentElement.style.setProperty('--primary-color', config.color);
    document.documentElement.style.setProperty('--primary-light', config.light);
    document.documentElement.style.setProperty('--primary-dark', config.dark);
    localStorage.setItem('accent', accentColor);
  }, [accentColor]);

  // الاستماع لحدث الحفظ من أي مكون
  useEffect(() => {
    const handleSaveNotify = (e: any) => {
      setToast({ show: true, message: e.detail?.message || "تم حفظ البيانات بنجاح" });
      const timer = setTimeout(() => setToast({ show: false, message: "" }), 3500);
      return () => clearTimeout(timer);
    };

    window.addEventListener('hr-data-saved', handleSaveNotify);
    return () => window.removeEventListener('hr-data-saved', handleSaveNotify);
  }, []);

  const renderContent = () => {
    switch (activeCategory) {
      case 'dashboard': return <Dashboard onNavigate={setActiveCategory} globalSearch={globalSearchTerm} />;
      case 'internal_transfer': return <InternalTransfer globalSearch={globalSearchTerm} />;
      case 'external_transfer': return <ExternalTransfer globalSearch={globalSearchTerm} />;
      case 'incoming_external': return <IncomingExternal globalSearch={globalSearchTerm} />;
      case 'birth_prediction': return <BirthPrediction globalSearch={globalSearchTerm} />;
      case 'service_purchase': return <ServicePurchase globalSearch={globalSearchTerm} />;
      case 'unpaid_leave': return <UnpaidLeave globalSearch={globalSearchTerm} />;
      case 'assignment': return <Assignment globalSearch={globalSearchTerm} />;
      case 'death': return <Death globalSearch={globalSearchTerm} />;
      case 'resignation': return <Resignation globalSearch={globalSearchTerm} />;
      case 'job_loss': return <JobLoss globalSearch={globalSearchTerm} />;
      case 'retirees': return <Retirees globalSearch={globalSearchTerm} />;
      default: return null;
    }
  };

  const getPageTitle = (id: MenuCategory) => {
    const titles: Record<string, string> = {
      dashboard: 'شؤون موظفين القصر',
      internal_transfer: 'إدارة النقل الداخلي',
      external_transfer: 'إدارة النقل الخارجي',
      incoming_external: 'إدارة القادمين من الخارج',
      birth_prediction: 'إدارة توقعات الولادة',
      service_purchase: 'شراء سنوات الخدمة',
      unpaid_leave: 'الإجازات بدون راتب',
      assignment: 'سجل الانتدابات',
      death: 'حالات الوفاة',
      resignation: 'طلبات الاستقالة',
      job_loss: 'فاقد وظيفة',
      retirees: 'سجل المتقاعدين'
    };
    return titles[id] || 'شؤون موظفين القصر';
  };

  const currentSearchCat = SEARCH_CATEGORIES.find(c => c.id === searchContext) || SEARCH_CATEGORIES[0];

  return (
    <div className="min-h-screen bg-[#FDFDFF] dark:bg-slate-950 flex font-sans transition-colors duration-300 app-container" dir="rtl">
      
      {/* Global Save Toast */}
      {toast.show && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[999] animate-in slide-in-from-top-4 duration-500 no-print">
          <div className="bg-emerald-600 dark:bg-emerald-500 text-white px-8 py-4 rounded-[2rem] shadow-2xl flex items-center gap-4 border border-emerald-400/30 backdrop-blur-xl ring-8 ring-emerald-500/5">
            <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center animate-pulse">
              <CheckCircle size={22} />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-black leading-tight">تحديث ناجح</span>
              <span className="text-[10px] opacity-90 font-bold uppercase tracking-widest">{toast.message}</span>
            </div>
            <button 
              onClick={() => setToast({ show: false, message: "" })} 
              className="mr-6 p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="no-print">
        <Sidebar activeCategory={activeCategory} onSelect={setActiveCategory} />
      </div>
      
      <main className="flex-1 mr-72 transition-all duration-300">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md h-20 border-b dark:border-slate-800 flex items-center justify-between px-10 no-print sticky top-0 z-40">
          <div className="flex items-center gap-6 flex-1">
            <h2 className="text-xl font-black text-gray-800 dark:text-white whitespace-nowrap min-w-[140px]">
              {getPageTitle(activeCategory)}
            </h2>
            
            <div className="max-w-xl w-full flex items-center bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl focus-within:bg-white dark:focus-within:bg-slate-700 focus-within:ring-4 focus-within:ring-primary/10 transition-all no-print">
              <div className="relative shrink-0 border-l dark:border-slate-700">
                <button 
                  onClick={() => setIsSearchDropdownOpen(!isSearchDropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2.5 text-xs font-black text-gray-500 hover:text-primary transition-colors h-full rounded-r-2xl"
                >
                  <span className="text-primary">{currentSearchCat.icon}</span>
                  <span className="hidden sm:inline">{currentSearchCat.label}</span>
                  <ChevronDown size={14} className={`transition-transform duration-200 ${isSearchDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isSearchDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsSearchDropdownOpen(false)}></div>
                    <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-xl shadow-2xl z-50 p-1 animate-in fade-in zoom-in duration-150">
                      {SEARCH_CATEGORIES.map(cat => (
                        <button
                          key={cat.id}
                          onClick={() => {
                            setSearchContext(cat.id);
                            setIsSearchDropdownOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
                            searchContext === cat.id 
                            ? 'bg-primary/10 text-primary font-bold' 
                            : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span className={searchContext === cat.id ? 'text-primary' : 'text-gray-400'}>{cat.icon}</span>
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="relative flex-1 group">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                <input 
                  type="text" 
                  value={globalSearchTerm}
                  onChange={(e) => setGlobalSearchTerm(e.target.value)}
                  placeholder={`ابحث عن أي اسم أو رقم وزاري...`} 
                  className="w-full bg-transparent py-2.5 pr-12 pl-4 outline-none text-sm dark:text-white font-black"
                />
                {globalSearchTerm && (
                  <button 
                    onClick={() => setGlobalSearchTerm("")}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2.5 text-gray-400 hover:text-primary hover:bg-primary-light dark:hover:bg-slate-800 rounded-xl transition-all"
            >
              <Settings size={20} />
            </button>
          </div>
        </header>

        <div className="p-10 max-w-screen-2xl mx-auto">
          {renderContent()}
        </div>
      </main>

      {showSettings && (
        <div className="fixed inset-0 z-[100] no-print">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setShowSettings(false)}></div>
          <div className="absolute top-0 left-0 bottom-0 w-80 bg-white dark:bg-slate-900 shadow-2xl border-r dark:border-slate-800 p-8 animate-in slide-in-from-left duration-300">
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-xl font-black text-gray-800 dark:text-white">إعدادات المظهر</h3>
              <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            <div className="space-y-10">
              <div className="space-y-4">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest block">وضع العرض</label>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setIsDarkMode(false)} className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${!isDarkMode ? 'border-primary bg-primary-light text-primary' : 'border-gray-100 dark:border-slate-800 text-gray-400'}`}>
                    <Sun size={24} />
                    <span className="text-xs font-bold">نهاري</span>
                  </button>
                  <button onClick={() => setIsDarkMode(true)} className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${isDarkMode ? 'border-primary bg-slate-800 text-primary' : 'border-gray-100 dark:border-slate-800 text-gray-400'}`}>
                    <Moon size={24} />
                    <span className="text-xs font-bold">ليلي</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;

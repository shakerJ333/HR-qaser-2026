
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  ArrowLeftRight, 
  PlaneTakeoff,
  ShoppingCart,
  Download,
  Printer,
  ChevronRight,
  Search,
  ExternalLink,
  User,
  History,
  FileText,
  AlertCircle,
  PlaneLanding,
  Baby,
  CalendarOff,
  Briefcase,
  UserMinus,
  LogOut,
  SearchX,
  UserCheck
} from 'lucide-react';
import { MenuCategory } from '../types';

interface DashboardProps {
  onNavigate: (category: MenuCategory) => void;
  globalSearch?: string;
}

const CATEGORY_CONFIG: Record<string, { label: string, icon: React.ReactNode, color: string, storageKey: string, bgColor: string }> = {
  internal_transfer: { label: 'النقل الداخلي', icon: <ArrowLeftRight size={20} />, color: 'text-indigo-500', bgColor: 'bg-indigo-500', storageKey: 'hr_internal_transfer_data' },
  external_transfer: { label: 'النقل الخارجي', icon: <PlaneTakeoff size={20} />, color: 'text-blue-500', bgColor: 'bg-blue-500', storageKey: 'hr_external_transfer_data' },
  incoming_external: { label: 'القادمون خارجي', icon: <PlaneLanding size={20} />, color: 'text-sky-500', bgColor: 'bg-sky-500', storageKey: 'hr_incoming_external_data' },
  birth_prediction: { label: 'توقع الولادة', icon: <Baby size={20} />, color: 'text-pink-500', bgColor: 'bg-pink-500', storageKey: 'hr_birth_prediction_data' },
  service_purchase: { label: 'شراء الخدمات', icon: <ShoppingCart size={20} />, color: 'text-emerald-500', bgColor: 'bg-emerald-500', storageKey: 'hr_service_purchase_data' },
  unpaid_leave: { label: 'إجازة بدون راتب', icon: <CalendarOff size={20} />, color: 'text-orange-500', bgColor: 'bg-orange-500', storageKey: 'hr_unpaid_leave_data' },
  assignment: { label: 'الانتداب', icon: <Briefcase size={20} />, color: 'text-slate-500', bgColor: 'bg-slate-500', storageKey: 'hr_assignment_data' },
  death: { label: 'الوفاة', icon: <UserMinus size={20} />, color: 'text-red-500', bgColor: 'bg-red-500', storageKey: 'hr_death_data' },
  resignation: { label: 'الاستقالة', icon: <LogOut size={20} />, color: 'text-rose-500', bgColor: 'bg-rose-500', storageKey: 'hr_resignation_data' },
  job_loss: { label: 'فاقد وظيفة', icon: <SearchX size={20} />, color: 'text-gray-500', bgColor: 'bg-gray-500', storageKey: 'hr_job_loss_data' },
  retirees: { label: 'المتقاعدون', icon: <UserCheck size={20} />, color: 'text-teal-600', bgColor: 'bg-teal-600', storageKey: 'hr_retirees_data' },
};

const getRealCount = (storageKey: string): number => {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return 0;
  try {
    const data = JSON.parse(saved);
    if (!Array.isArray(data)) return 0;
    // نحسب فقط الصفوف التي تحتوي على بيانات فعلية (على الأقل حقل واحد غير فارغ بعيداً عن المعرف)
    return data.filter(row => 
      Object.entries(row).some(([key, val]) => key !== 'id' && val !== "" && val !== null)
    ).length;
  } catch (e) {
    return 0;
  }
};

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, globalSearch = "" }) => {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const newCounts: Record<string, number> = {};
    Object.keys(CATEGORY_CONFIG).forEach(key => {
      newCounts[key] = getRealCount(CATEGORY_CONFIG[key].storageKey);
    });
    setCounts(newCounts);
  }, []);

  // البحث العالمي المتقدم
  const searchResults = useMemo(() => {
    const term = globalSearch.toLowerCase().trim();
    if (!term) return [];

    const results: any[] = [];
    Object.entries(CATEGORY_CONFIG).forEach(([catId, config]) => {
      const saved = localStorage.getItem(config.storageKey);
      if (saved) {
        try {
          const data = JSON.parse(saved);
          const matches = data.filter((item: any) => 
            Object.entries(item).some(([k, v]) => k !== 'id' && v?.toString().toLowerCase().includes(term))
          );
          matches.forEach((m: any) => {
            results.push({ ...m, _category: catId });
          });
        } catch(e) {}
      }
    });
    return results;
  }, [globalSearch]);

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Hero Section */}
      <div className="bg-slate-900 rounded-[3rem] p-10 lg:p-12 text-white flex flex-col lg:flex-row items-center justify-between gap-12 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-10 right-10 w-64 h-64 bg-primary rounded-full blur-[120px]"></div>
            <div className="absolute bottom-10 left-10 w-64 h-64 bg-indigo-500 rounded-full blur-[120px]"></div>
        </div>
        
        <div className="z-10 flex flex-col md:flex-row items-center gap-10 text-center md:text-right">
          <div className="relative group/logo">
            <div className="absolute -inset-2 bg-white/10 rounded-[2.5rem] blur-xl group-hover/logo:bg-white/20 transition-all"></div>
            <div className="relative w-24 h-24 bg-white rounded-3xl p-3 flex items-center justify-center shadow-2xl border border-white/20">
               <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Ministry_of_Education_Jordan_Logo.png/600px-Ministry_of_Education_Jordan_Logo.png" alt="شعار الوزارة" className="w-full h-full object-contain" />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl lg:text-5xl font-black leading-tight tracking-tight">شؤون موظفين القصر</h1>
            <p className="text-slate-400 font-bold text-lg max-w-xl">المنصة الذكية لإدارة الكوادر البشرية - لواء القصر</p>
          </div>
        </div>
        
        <div className="z-10 flex flex-wrap justify-center gap-4 no-print">
          <button onClick={() => window.print()} className="bg-white text-slate-900 px-8 py-5 rounded-2xl font-black text-sm hover:bg-slate-50 transition-all flex items-center gap-3 shadow-xl active:scale-95">
            <Printer size={20} />
            طباعة التقارير الرسمية
          </button>
          <button className="bg-indigo-600 text-white px-8 py-5 rounded-2xl font-black text-sm hover:bg-indigo-700 transition-all flex items-center gap-3 shadow-xl active:scale-95">
            <Download size={20} />
            تصدير قواعد البيانات
          </button>
        </div>
      </div>

      {/* Global Search Results Panel */}
      {globalSearch && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between px-4">
            <h3 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                <Search size={20} />
              </div>
              نتائج البحث الشامل عن: <span className="text-primary">"{globalSearch}"</span>
            </h3>
            <span className="bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-xl text-sm font-black text-slate-500">
              تم العثور على {searchResults.length.toLocaleString('ar-EG')} سجل
            </span>
          </div>

          {searchResults.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map((res, idx) => {
                const config = CATEGORY_CONFIG[res._category];
                return (
                  <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-[2rem] shadow-sm hover:shadow-xl hover:border-primary/30 transition-all group relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-xl bg-slate-50 dark:bg-slate-800 ${config.color}`}>
                          {config.icon}
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">موجود في سجل</p>
                          <p className={`text-xs font-black ${config.color}`}>{config.label}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => onNavigate(res._category as MenuCategory)}
                        className="p-2 text-slate-300 hover:text-primary transition-colors"
                        title="انتقال للسجل"
                      >
                        <ExternalLink size={18} />
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary">
                          <User size={16} />
                        </div>
                        <h4 className="text-lg font-black text-slate-800 dark:text-white truncate">{res.name || 'موظف غير مسمى'}</h4>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {res.ministerialId && (
                          <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg flex items-center gap-2">
                             <FileText size={12} className="text-primary" />
                             <span>وزاري: {res.ministerialId}</span>
                          </div>
                        )}
                        {(res.jobTitle || res.job) && (
                          <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg flex items-center gap-2">
                             <Briefcase size={12} className="text-indigo-500" />
                             <span className="truncate">{res.jobTitle || res.job}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t dark:border-slate-800 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button 
                        onClick={() => onNavigate(res._category as MenuCategory)}
                        className="w-full py-2.5 bg-primary/5 text-primary text-xs font-black rounded-xl hover:bg-primary hover:text-white transition-all"
                       >
                         الانتقال الكامل للبيانات
                       </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 p-20 rounded-[3rem] text-center">
              <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                <AlertCircle size={40} />
              </div>
              <h4 className="text-xl font-black text-slate-800 dark:text-white mb-2">لا توجد نتائج مطابقة</h4>
              <p className="text-slate-400 font-bold">لم نتمكن من العثور على "{globalSearch}" في أي من سجلات المديرية.</p>
            </div>
          )}
        </div>
      )}

      {/* Real-time Statistics Grid (All Categories) */}
      <div className="space-y-6">
        <div className="flex items-center gap-4 px-4">
          <div className="w-2 h-8 bg-primary rounded-full"></div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white">الإحصائيات الحقيقية لكافة الأقسام</h2>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Object.entries(CATEGORY_CONFIG).map(([key, config], i) => (
            <div 
              key={key} 
              onClick={() => onNavigate(key as MenuCategory)} 
              className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-all"></div>
              
              <div className="flex justify-between items-start mb-6">
                <div className={`p-4 bg-gray-50 dark:bg-slate-800 ${config.color} rounded-2xl group-hover:${config.bgColor} group-hover:text-white transition-all shadow-inner`}>
                  {config.icon}
                </div>
                <div className="bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full text-[10px] font-black">محدث</div>
              </div>

              <div className="space-y-1 text-right">
                <p className="text-slate-400 text-[10px] font-black tracking-widest uppercase">{config.label}</p>
                <h3 className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">
                  {(counts[key] || 0).toLocaleString('ar-EG')}
                </h3>
              </div>

              <div className="mt-6 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-all">
                <span className={`text-[10px] font-black ${config.color} uppercase`}>عرض السجل الكامل</span>
                <div className={`w-6 h-6 bg-slate-100 dark:bg-slate-800 ${config.color} rounded-full flex items-center justify-center`}>
                  <ChevronRight size={14} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

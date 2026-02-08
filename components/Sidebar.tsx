
import React from 'react';
import { 
  LayoutDashboard,
  ArrowLeftRight, 
  PlaneTakeoff, 
  PlaneLanding,
  Baby, 
  ShoppingCart, 
  CalendarOff, 
  Briefcase, 
  UserMinus, 
  LogOut, 
  SearchX,
  UserCheck,
  ChevronLeft
} from 'lucide-react';
import { MenuCategory, MenuItem } from '../types';

interface SidebarProps {
  activeCategory: MenuCategory;
  onSelect: (category: MenuCategory) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeCategory, onSelect }) => {
  const menuItems: MenuItem[] = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: <LayoutDashboard size={20} /> },
    { id: 'internal_transfer', label: 'النقل الداخلي', icon: <ArrowLeftRight size={20} /> },
    { id: 'external_transfer', label: 'النقل الخارجي', icon: <PlaneTakeoff size={20} /> },
    { id: 'incoming_external', label: 'القادمون خارجي', icon: <PlaneLanding size={20} /> },
    { id: 'birth_prediction', label: 'توقع الولادة', icon: <Baby size={20} /> },
    { id: 'service_purchase', label: 'شراء الخدمات', icon: <ShoppingCart size={20} /> },
    { id: 'unpaid_leave', label: 'إجازة بدون راتب', icon: <CalendarOff size={20} /> },
    { id: 'assignment', label: 'الانتداب', icon: <Briefcase size={20} /> },
    { id: 'death', label: 'الوفاة', icon: <UserMinus size={20} /> },
    { id: 'resignation', label: 'الاستقالة', icon: <LogOut size={20} /> },
    { id: 'job_loss', label: 'فاقد وظيفة', icon: <SearchX size={20} /> },
    { id: 'retirees', label: 'المتقاعدون', icon: <UserCheck size={20} /> },
  ];

  return (
    <div className="w-72 bg-slate-900 text-white h-screen flex flex-col fixed right-0 top-0 shadow-2xl z-50 no-print">
      <div className="p-8 border-b border-slate-800 flex items-center gap-4">
        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center p-2 shadow-lg">
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Ministry_of_Education_Jordan_Logo.png/600px-Ministry_of_Education_Jordan_Logo.png" 
            alt="Logo" 
            className="w-full h-full object-contain"
          />
        </div>
        <div>
          <h1 className="text-lg font-black leading-tight">شؤون الموظفين</h1>
          <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">لواء القصر</p>
        </div>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1 custom-scrollbar">
        {menuItems.map((item) => {
          const isActive = activeCategory === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className={`
                flex items-center justify-center transition-all duration-300 
                group-hover:scale-110 group-hover:rotate-6
                ${isActive ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]' : 'text-slate-500 group-hover:text-blue-400'}
              `}>
                {item.icon}
              </div>
              <span className="text-sm font-bold truncate">
                {item.label}
              </span>
              {isActive && <ChevronLeft size={16} className="mr-auto text-blue-200 animate-pulse" />}
            </button>
          );
        })}
      </nav>

      <div className="p-6 border-t border-slate-800 bg-slate-900/50">
        <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_#10b981]" />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">النظام نشط وآمن</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

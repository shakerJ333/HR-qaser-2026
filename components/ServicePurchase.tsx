
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Printer, 
  Plus, 
  Trash2, 
  ShoppingCart,
  Upload,
  Save,
  FileDown,
  AlertTriangle,
  Info,
  Filter
} from 'lucide-react';
import * as XLSX from 'xlsx';

const STORAGE_KEY = 'hr_service_purchase_data';
const MAX_DAYS_LIMIT = 240;

interface ServicePurchaseProps {
  globalSearch?: string;
}

const ServicePurchase: React.FC<ServicePurchaseProps> = ({ globalSearch = "" }) => {
  const [columns, setColumns] = useState([
    { id: 'id', label: 'الرقم', width: 70 },
    { id: 'name', label: 'الاسم', width: 200 },
    { id: 'residence', label: 'مكان السكن', width: 150 },
    { id: 'phone', label: 'رقم التلفون', width: 130 },
    { id: 'school', label: 'المدرسة', width: 180 },
    { id: 'startDate', label: 'تاريخ المباشرة', width: 150 },
    { id: 'endDate', label: 'تاريخ الانفكاك', width: 150 },
    { id: 'serviceDuration', label: 'مدة الخدمة (بالأيام)', width: 180 },
  ]);

  const [data, setData] = useState<any[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedResidence, setSelectedResidence] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resizingRef = useRef<{ index: number; startX: number; startWidth: number } | null>(null);

  const uniqueResidences = useMemo(() => {
    const vals = data.map(i => i.residence?.trim()).filter(v => v && v !== "");
    return Array.from(new Set(vals)).sort();
  }, [data]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const getDaysCount = (startStr: string, endStr: string): number => {
    if (!startStr || !endStr) return 0;
    const start = new Date(startStr);
    const end = new Date(endStr);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 0;
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateDurationInDays = (startStr: string, endStr: string): string => {
    const days = getDaysCount(startStr, endStr);
    if (!startStr || !endStr) return "";
    return `${days} يوم`;
  };

  const handlePaste = (recordId: number, colId: string, e: React.ClipboardEvent) => {
    const pasteData = e.clipboardData.getData('text');
    if (!pasteData.includes('\t') && !pasteData.includes('\n')) return;
    e.preventDefault();
    const rows = pasteData.split(/\r?\n/).filter(row => row.trim().length > 0);
    const startRecordIdx = data.findIndex(d => d.id === recordId);
    const startColIdx = columns.findIndex(c => c.id === colId);
    const newData = [...data];
    rows.forEach((rowText, rowOffset) => {
      const targetRowIdx = startRecordIdx + rowOffset;
      if (targetRowIdx >= newData.length) return;
      const cellValues = rowText.split('\t');
      cellValues.forEach((value, colOffset) => {
        const targetColIdx = startColIdx + colOffset;
        if (targetColIdx < columns.length && columns[targetColIdx].id !== 'id' && columns[targetColIdx].id !== 'serviceDuration') {
          const targetColId = columns[targetColIdx].id;
          const updatedRow = { ...newData[targetRowIdx], [targetColId]: value.trim() };
          if (targetColId === 'startDate' || targetColId === 'endDate') {
             updatedRow.serviceDuration = calculateDurationInDays(updatedRow.startDate, updatedRow.endDate);
          }
          newData[targetRowIdx] = updatedRow;
        }
      });
    });
    setData(newData);
  };

  const handleCellChange = (id: number, col: string, val: string) => {
    setData(prev => prev.map(r => {
      if (r.id === id) {
        const next = { ...r, [col]: val };
        if (col === 'startDate' || col === 'endDate') {
          next.serviceDuration = calculateDurationInDays(next.startDate, next.endDate);
        }
        return next;
      }
      return r;
    }));
  };

  const filteredData = useMemo(() => {
    const term = globalSearch.toLowerCase().trim();
    return data.filter(item => {
      const matchesGlobal = !term || Object.entries(item).some(([k, v]) => k !== 'id' && v?.toString().toLowerCase().includes(term));
      const matchesResidence = !selectedResidence || item.residence === selectedResidence;
      return matchesGlobal && matchesResidence;
    });
  }, [data, globalSearch, selectedResidence]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 no-print">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <ShoppingCart className="text-emerald-500" />
            شراء سنوات الخدمة
          </h2>
          <div className="flex items-center gap-2 text-slate-500 text-xs font-bold"><Info size={14} className="text-blue-500" /><span>الحد الأقصى {MAX_DAYS_LIMIT} يوماً.</span></div>
        </div>
        <div className="flex flex-wrap gap-3 items-center w-full xl:w-auto">
          <div className="relative min-w-[200px] flex-1 sm:flex-none">
            <Filter className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500" size={16} />
            <select
              value={selectedResidence}
              onChange={(e) => setSelectedResidence(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-white py-3 pr-11 pl-4 rounded-2xl text-sm font-bold appearance-none focus:border-emerald-500 outline-none transition-all"
            >
              <option value="">جميع أماكن السكن</option>
              {uniqueResidences.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <button onClick={() => window.print()} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-700 text-white px-5 py-3 rounded-2xl font-black"><Printer size={18} /><span>طباعة</span></button>
          <button onClick={() => setData([{ id: Date.now(), name: "", residence: selectedResidence, phone: "", school: "", startDate: "", endDate: "", serviceDuration: "" }, ...data])} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl font-black shadow-xl"><Plus size={18} /><span>إضافة</span></button>
        </div>
      </div>
      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto max-h-[650px] custom-scrollbar">
          <table className="w-full text-right border-collapse min-w-max table-fixed">
            <thead className="bg-emerald-600 text-white sticky top-0 z-30">
              <tr>
                {columns.map((col) => (
                  <th key={col.id} style={{ width: col.width }} className="px-6 py-5 font-black border border-white/10 text-sm">{col.label}</th>
                ))}
                <th className="w-20 px-6 py-5 text-center no-print">حذف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredData.map((record) => {
                const totalDays = getDaysCount(record.startDate, record.endDate);
                const isExceeded = totalDays > MAX_DAYS_LIMIT;
                return (
                  <tr key={record.id} className={`${isExceeded ? 'bg-red-50/30' : 'hover:bg-slate-50'}`}>
                    {columns.map((col) => (
                      <td key={col.id} className="p-0 border-l border-slate-100">
                        <input 
                          type={(col.id === 'startDate' || col.id === 'endDate') ? 'date' : 'text'}
                          className={`w-full px-6 py-5 bg-transparent border-none outline-none font-bold text-sm text-right ${col.id === 'serviceDuration' && isExceeded ? 'text-red-600' : 'dark:text-white'}`}
                          value={record[col.id] || ''}
                          readOnly={col.id === 'serviceDuration'}
                          onPaste={(e) => handlePaste(record.id, col.id, e)}
                          onChange={(e) => handleCellChange(record.id, col.id, e.target.value)}
                        />
                      </td>
                    ))}
                    <td className="px-6 py-5 text-center no-print">
                      <button onClick={() => setData(data.filter(d => d.id !== record.id))} className="text-slate-300 hover:text-red-500"><Trash2 size={18} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ServicePurchase;

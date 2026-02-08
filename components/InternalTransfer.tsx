
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Printer, 
  Plus, 
  Maximize2,
  X,
  FileDown,
  Save,
  Upload,
  AlertTriangle,
  UserX,
  CheckCircle,
  Bell,
  Filter
} from 'lucide-react';
import * as XLSX from 'xlsx';

const STORAGE_KEY = 'hr_internal_transfer_data';

interface InternalTransferProps {
  globalSearch?: string;
}

const InternalTransfer: React.FC<InternalTransferProps> = ({ globalSearch = "" }) => {
  const [columns, setColumns] = useState([
    { id: 'id', label: 'الرقم', width: 80, visible: true },
    { id: 'name', label: 'الاسم', width: 220, visible: true },
    { id: 'ministerialId', label: 'الرقم الوزاري', width: 140, visible: true },
    { id: 'job', label: 'الوظيفة', width: 160, visible: true },
    { id: 'specialization', label: 'التخصص', width: 160, visible: true },
    { id: 'originSchool', label: 'المدرسة المنقول منها', width: 200, visible: true },
    { id: 'destinationSchool', label: 'المدرسة المنقول اليها', width: 200, visible: true },
    { id: 'startDate', label: 'تاريخ المباشرة', width: 160, visible: true },
  ]);

  const [data, setData] = useState<any[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedSpecialization, setSelectedSpecialization] = useState<string>("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resizingRef = useRef<{ index: number; startX: number; startWidth: number } | null>(null);
  const isFirstMount = useRef(true);

  // استخراج التخصصات الفريدة من البيانات
  const uniqueSpecializations = useMemo(() => {
    const specs = data
      .map(item => item.specialization?.trim())
      .filter(spec => spec && spec !== "");
    return Array.from(new Set(specs)).sort();
  }, [data]);

  // الحفظ التلقائي مع إرسال حدث التنبيه العالمي
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    if (data.length > 0) {
      window.dispatchEvent(new CustomEvent('hr-data-saved', { 
        detail: { message: "تم تحديث سجلات النقل الداخلي وحفظها" } 
      }));
    }
  }, [data]);

  useEffect(() => {
    if (data.length === 0) {
      setData(Array.from({ length: 10 }, (_, i) => ({
        id: i + 1, name: "", ministerialId: "", job: "", specialization: "", originSchool: "", destinationSchool: "", startDate: ""
      })));
    }
  }, []);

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
        if (targetColIdx < columns.length && columns[targetColIdx].id !== 'id') {
          const targetColId = columns[targetColIdx].id;
          newData[targetRowIdx] = { ...newData[targetRowIdx], [targetColId]: value.trim() };
        }
      });
    });

    setData(newData);
  };

  const handleExportExcel = () => {
    const exportData = data.filter(row => Object.values(row).some(v => v !== "" && v !== row.id));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "النقل الداخلي");
    XLSX.writeFile(wb, `النقل_الداخلي_${new Date().toLocaleDateString('ar-EG')}.xlsx`);
  };

  const onMouseDown = (index: number, e: React.MouseEvent) => {
    resizingRef.current = { index, startX: e.clientX, startWidth: columns[index].width };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!resizingRef.current) return;
    const { index, startX, startWidth } = resizingRef.current;
    const delta = startX - e.clientX;
    const newWidth = Math.max(50, startWidth + delta);
    setColumns(prev => {
      const next = [...prev];
      next[index] = { ...next[index], width: newWidth };
      return next;
    });
  };

  const onMouseUp = () => {
    resizingRef.current = null;
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
  };

  const filteredData = useMemo(() => {
    const term = globalSearch.toLowerCase().trim();
    return data.filter(item => {
      const matchesSearch = !term || Object.entries(item).some(([key, val]) => {
        if (key === 'id') return false;
        return val?.toString().toLowerCase().includes(term);
      });
      const matchesSpec = !selectedSpecialization || item.specialization === selectedSpecialization;
      return matchesSearch && matchesSpec;
    });
  }, [data, globalSearch, selectedSpecialization]);

  return (
    <div className="space-y-6 relative">
      <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls" onChange={() => {}} />
      
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 no-print">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <Maximize2 className="text-primary" />
            النقل الداخلي
          </h2>
          <div className="flex items-center gap-2 text-emerald-500 text-[10px] font-black uppercase tracking-widest">
            <Save size={12} />
            <span>الحفظ التلقائي نشط</span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-3 items-center w-full xl:w-auto">
          {/* فلتر التخصص */}
          <div className="relative min-w-[200px] flex-1 sm:flex-none">
            <Filter className="absolute right-4 top-1/2 -translate-y-1/2 text-primary" size={16} />
            <select
              value={selectedSpecialization}
              onChange={(e) => setSelectedSpecialization(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-white py-3 pr-11 pl-4 rounded-2xl text-sm font-bold appearance-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none"
            >
              <option value="">جميع التخصصات</option>
              {uniqueSpecializations.map(spec => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2 flex-1 sm:flex-none">
            <button onClick={() => window.print()} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-700 text-white px-5 py-3 rounded-2xl hover:bg-slate-800 transition-all shadow-xl font-black active:scale-95">
              <Printer size={18} />
              <span>طباعة</span>
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-2xl hover:bg-emerald-700 transition-all shadow-xl font-black active:scale-95"><Upload size={18} /><span>استيراد</span></button>
            <button onClick={handleExportExcel} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-800 text-white px-5 py-3 rounded-2xl hover:bg-slate-900 transition-all font-black shadow-xl"><FileDown size={18} /><span>تصدير</span></button>
            <button onClick={() => {
              const nextId = data.length > 0 ? Math.max(...data.map(d => d.id || 0)) + 1 : 1;
              setData([...data, { id: nextId, name: "", ministerialId: "", job: "", specialization: selectedSpecialization || "", originSchool: "", destinationSchool: "", startDate: "" }]);
            }} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl hover:bg-primary-dark transition-all font-black shadow-xl"><Plus size={18} /><span>إضافة سجل</span></button>
          </div>
        </div>
      </div>

      <div className="bg-white/70 dark:bg-slate-900/80 backdrop-blur-2xl rounded-[2.5rem] shadow-xl overflow-hidden border border-white/40 dark:border-slate-800/50">
        <div className="overflow-x-auto overflow-y-auto max-h-[650px] custom-scrollbar">
          <table className="table-fixed w-full text-right border-collapse border border-slate-200 dark:border-slate-800 min-w-max">
            <thead className="bg-indigo-600/95 text-white text-base sticky top-0 z-30">
              <tr>
                {columns.map((col, idx) => (
                  <th key={col.id} style={{ width: col.width }} className="px-6 py-6 font-black border border-white/10 relative select-none truncate">
                    {col.label}
                    <div onMouseDown={(e) => onMouseDown(idx, e)} className="absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-white/40 active:bg-white z-10" />
                  </th>
                ))}
                <th className="w-20 px-6 py-6 no-print font-black text-center border border-white/10">حذف</th>
              </tr>
            </thead>
            <tbody className="text-slate-800 dark:text-slate-200">
              {filteredData.map((record) => (
                <tr key={record.id} className="hover:bg-primary/5 transition-colors group">
                  {columns.map((col) => (
                    <td key={col.id} className="p-0 border border-slate-100 dark:border-slate-800/60 overflow-hidden">
                      <input 
                        type={col.id === 'startDate' ? 'date' : 'text'}
                        className="w-full px-6 py-5 bg-transparent border-none outline-none text-base font-bold dark:text-white text-right focus:bg-white/50 dark:focus:bg-white/5"
                        value={record[col.id] || ''}
                        onPaste={(e) => handlePaste(record.id, col.id, e)}
                        onChange={(e) => {
                          const newData = [...data];
                          const idx = data.findIndex(d => d.id === record.id);
                          newData[idx][col.id] = e.target.value;
                          setData(newData);
                        }}
                      />
                    </td>
                  ))}
                  <td className="px-6 py-5 no-print text-center border border-slate-100 dark:border-slate-800/60">
                    <button onClick={() => setDeleteId(record.id)} className="text-slate-300 hover:text-red-500 transition-all p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl"><UserX size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredData.length === 0 && (
          <div className="p-20 text-center space-y-4">
            <Filter size={48} className="mx-auto text-slate-200 dark:text-slate-800" />
            <p className="text-slate-400 font-bold">لا توجد بيانات تطابق تصفية التخصص المختارة</p>
          </div>
        )}
      </div>

      {deleteId !== null && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xl no-print animate-in fade-in zoom-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden border border-white/20">
            <div className="p-10 text-center space-y-8">
              <div className="w-24 h-24 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mx-auto animate-bounce"><AlertTriangle size={48} /></div>
              <div className="space-y-3">
                <h3 className="text-3xl font-black text-slate-800 dark:text-white">تأكيد الحذف</h3>
                <p className="text-slate-500 dark:text-slate-400 font-bold leading-relaxed">أنت على وشك حذف هذا السجل بشكل نهائي. هل ترغب في المتابعة؟</p>
              </div>
              <div className="flex gap-4">
                <button onClick={() => { setData(data.filter(d => d.id !== deleteId)); setDeleteId(null); }} className="flex-1 bg-red-600 text-white py-5 rounded-2xl font-black hover:bg-red-700 transition-all active:scale-95">حذف نهائي</button>
                <button onClick={() => setDeleteId(null)} className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 py-5 rounded-2xl font-black hover:bg-slate-200 transition-all active:scale-95">إلغاء</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternalTransfer;

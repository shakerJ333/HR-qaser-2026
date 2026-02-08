
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Plus, 
  CalendarOff,
  X,
  FileDown,
  Save,
  AlertTriangle,
  UserX,
  Upload,
  Printer
} from 'lucide-react';
import * as XLSX from 'xlsx';

const STORAGE_KEY = 'hr_unpaid_leave_data';

interface UnpaidLeaveProps {
  globalSearch?: string;
}

const UnpaidLeave: React.FC<UnpaidLeaveProps> = ({ globalSearch = "" }) => {
  const [columns, setColumns] = useState([
    { id: 'id', label: 'الرقم', width: 80 },
    { id: 'name', label: 'الاسم', width: 220 },
    { id: 'ministerialId', label: 'الرقم الوزاري', width: 140 },
    { id: 'nationalId', label: 'الرقم الوطني', width: 150 },
    { id: 'reason', label: 'سبب الاجازة', width: 180 },
    { id: 'startDate', label: 'تاريخ بدء الاجازة', width: 160 },
    { id: 'duration', label: 'مدة الاجازة', width: 130 },
  ]);

  const [data, setData] = useState<any[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [deleteId, setDeleteId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resizingRef = useRef<{ index: number; startX: number; startWidth: number } | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (data.length === 0) {
      setData(Array.from({ length: 10 }, (_, i) => ({
        id: i + 1, name: "", ministerialId: "", nationalId: "", reason: "", startDate: "", duration: ""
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

  const formatToYYYYMMDD = (val: any): string => {
    if (!val) return "";
    let date: Date;
    if (val instanceof Date) date = val;
    else if (typeof val === 'number') date = new Date((val - 25569) * 86400 * 1000);
    else {
      const parts = String(val).split(/[-/]/);
      if (parts.length === 3) {
        if (parts[0].length === 4) date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        else date = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
      } else date = new Date(val);
    }
    return isNaN(date.getTime()) ? (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : "") : date.toISOString().split('T')[0];
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json: any[] = XLSX.utils.sheet_to_json(ws);
        const imported = json.map(row => {
          const obj: any = {};
          columns.forEach(col => {
            if (col.id === 'id') return;
            let val = row[col.label] || row[col.id];
            if (col.id === 'startDate') val = formatToYYYYMMDD(val);
            obj[col.id] = val || "";
          });
          return obj;
        }).filter(r => Object.values(r).some(v => v !== ""));
        setData(prev => {
          const existing = prev.filter(r => Object.values(r).some(v => v !== "" && v !== r.id));
          let lastId = existing.length > 0 ? Math.max(...existing.map(d => d.id || 0)) : 0;
          return [...existing, ...imported.map(r => ({ ...r, id: ++lastId }))];
        });
      } catch (e) {
        alert("خطأ في الاستيراد");
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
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
    if (!term) return data;
    return data.filter(item => Object.values(item).some(v => v?.toString().toLowerCase().includes(term)));
  }, [data, globalSearch]);

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data.filter(r => Object.values(r).some(v => v !== "" && v !== r.id)));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "إجازات");
    XLSX.writeFile(wb, `إجازة_بدون_راتب_${new Date().toLocaleDateString('ar-EG')}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls" onChange={handleFileUpload} />
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
        <div className="flex flex-col gap-1">
          <h2 className="text-4xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <CalendarOff className="text-orange-500" />
            إجازات بدون راتب
          </h2>
          <div className="flex items-center gap-2 text-orange-500 text-xs font-black"><Save size={14} /><span>اللصق الذكي والحفظ التلقائي نشط</span></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => window.print()} className="flex items-center gap-2 bg-slate-700 text-white px-5 py-3 rounded-2xl hover:bg-slate-800 transition-all shadow-xl font-black active:scale-95"><Printer size={18} /><span>طباعة</span></button>
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-2xl hover:bg-emerald-700 transition-all shadow-xl font-black active:scale-95"><Upload size={18} /><span>استيراد Excel</span></button>
          <button onClick={handleExportExcel} className="flex items-center gap-2 bg-slate-800 text-white px-5 py-3 rounded-2xl hover:bg-slate-900 transition-all shadow-xl font-black active:scale-95"><FileDown size={18} /><span>تصدير</span></button>
          <button onClick={() => setData([...data, { id: data.length+1, name: "", ministerialId: "", nationalId: "", reason: "", startDate: "", duration: "" }])} className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl hover:bg-primary-dark transition-all font-black shadow-xl"><Plus size={18} /><span>إضافة طلب</span></button>
        </div>
      </div>

      <div className="bg-white/70 dark:bg-slate-900/80 backdrop-blur-2xl rounded-[2.5rem] shadow-xl border border-white/40 dark:border-slate-800/50 overflow-hidden">
        <div className="overflow-x-auto max-h-[650px] custom-scrollbar">
          <table className="table-fixed w-full text-right border-collapse min-w-max">
            <thead className="bg-orange-600 text-white text-base sticky top-0 z-30">
              <tr>
                {columns.map((col, idx) => (
                  <th key={col.id} style={{ width: col.width }} className="px-6 py-6 font-black border border-white/10 truncate relative">
                    {col.label}
                    <div onMouseDown={(e) => onMouseDown(idx, e)} className="absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-white/40 z-10" />
                  </th>
                ))}
                <th className="w-20 px-6 py-6 no-print font-black text-center border border-white/10">حذف</th>
              </tr>
            </thead>
            <tbody className="text-slate-800 dark:text-slate-200">
              {filteredData.map((record) => (
                <tr key={record.id} className="hover:bg-orange-500/5 transition-colors group">
                  {columns.map((col) => (
                    <td key={col.id} className="p-0 border border-slate-100 dark:border-slate-800/30 overflow-hidden">
                      <input 
                        type={col.id === 'startDate' ? 'date' : 'text'}
                        className="w-full px-6 py-5 bg-transparent border-none outline-none text-base font-bold dark:text-white text-right focus:bg-white/10"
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
                  <td className="px-6 py-5 no-print text-center border border-slate-100 dark:border-slate-800/30">
                    <button onClick={() => setDeleteId(record.id)} className="text-slate-300 hover:text-red-500 transition-all p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl"><UserX size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {deleteId !== null && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xl no-print animate-in fade-in zoom-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-md rounded-[3rem] shadow-2xl overflow-hidden border border-white/20">
            <div className="p-10 text-center space-y-8">
              <div className="w-24 h-24 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mx-auto animate-bounce"><AlertTriangle size={48} /></div>
              <div className="space-y-3">
                <h3 className="text-3xl font-black text-slate-800 dark:text-white">تأكيد الحذف</h3>
                <p className="text-slate-500 dark:text-slate-400 font-bold leading-relaxed">أنت على وشك حذف سجل الإجازة بشكل نهائي.</p>
              </div>
              <div className="flex gap-4">
                <button onClick={() => { setData(data.filter(d => d.id !== deleteId)); setDeleteId(null); }} className="flex-1 bg-red-600 text-white py-5 rounded-2xl font-black hover:bg-red-700 transition-all active:scale-95">حذف السجل</button>
                <button onClick={() => setDeleteId(null)} className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 py-5 rounded-2xl font-black active:scale-95">إلغاء</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnpaidLeave;

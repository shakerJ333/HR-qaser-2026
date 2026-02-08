
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Printer, 
  Plus, 
  UserX,
  LogOut,
  X,
  AlertTriangle,
  Upload,
  FileDown,
  Save,
  Search,
  Filter
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface ResignationProps {
  globalSearch?: string;
}

const STORAGE_KEY = 'hr_resignation_data';

const Resignation: React.FC<ResignationProps> = ({ globalSearch = "" }) => {
  const [columns, setColumns] = useState([
    { id: 'id', label: 'الرقم', width: 80 },
    { id: 'name', label: 'الاسم', width: 200 },
    { id: 'ministerialId', label: 'الرقم الوزاري', width: 130 },
    { id: 'jobTitle', label: 'المسمى الوظيفي', width: 160 },
    { id: 'specialization', label: 'التخصص', width: 150 },
    { id: 'detachmentReason', label: 'سبب الانفكاك', width: 180 },
    { id: 'resignationDate', label: 'تاريخ الاستقالة', width: 150 },
  ]);

  const [data, setData] = useState<any[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedSpecialization, setSelectedSpecialization] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [localSearch, setLocalSearch] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resizingRef = useRef<{ index: number; startX: number; startWidth: number } | null>(null);

  const uniqueSpecs = useMemo(() => {
    const vals = data.map(i => i.specialization?.trim()).filter(v => v && v !== "");
    return Array.from(new Set(vals)).sort();
  }, [data]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (data.length === 0) {
      setData(Array.from({ length: 10 }, (_, i) => ({
        id: i + 1, name: "", ministerialId: "", jobTitle: "", specialization: "", 
        detachmentReason: "", resignationDate: ""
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
    const gTerm = globalSearch.toLowerCase().trim();
    const lTerm = localSearch.toLowerCase().trim();
    return data.filter(item => {
      const matchesGlobal = !gTerm || Object.values(item).some(v => v?.toString().toLowerCase().includes(gTerm));
      const matchesLocal = !lTerm || Object.values(item).some(v => v?.toString().toLowerCase().includes(lTerm));
      const matchesSpec = !selectedSpecialization || item.specialization === selectedSpecialization;
      return matchesGlobal && matchesLocal && matchesSpec;
    });
  }, [data, globalSearch, localSearch, selectedSpecialization]);

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data.filter(r => Object.values(r).some(v => v !== "" && v !== r.id)));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الاستقالات");
    XLSX.writeFile(wb, `طلبات_الاستقالة_${new Date().toLocaleDateString('ar-EG')}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls" onChange={() => {}} />
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 no-print">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3"><LogOut className="text-emerald-500" />طلبات الاستقالة</h2>
          <div className="flex items-center gap-2 text-emerald-500 text-xs font-black"><Save size={14} /><span>الحفظ التلقائي نشط</span></div>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
          <div className="relative min-w-[200px] flex-1 sm:flex-none">
            <Filter className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500" size={16} />
            <select
              value={selectedSpecialization}
              onChange={(e) => setSelectedSpecialization(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-white py-3 pr-11 pl-4 rounded-2xl text-sm font-bold appearance-none focus:border-emerald-500 transition-all outline-none"
            >
              <option value="">جميع التخصصات</option>
              {uniqueSpecs.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <button onClick={() => window.print()} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-700 text-white px-5 py-3 rounded-2xl font-black shadow-xl"><Printer size={18} /><span>طباعة</span></button>
          <button onClick={() => fileInputRef.current?.click()} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-2xl font-black"><Upload size={18} /><span>استيراد</span></button>
          <button onClick={() => setData([...data, { id: data.length+1, name: "", ministerialId: "", jobTitle: "", specialization: selectedSpecialization, detachmentReason: "", resignationDate: "" }])} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl font-black shadow-xl"><Plus size={18} /><span>إضافة</span></button>
        </div>
      </div>
      <div className="bg-white/70 dark:bg-slate-900/80 rounded-[2.5rem] shadow-xl border dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto max-h-[650px] custom-scrollbar">
          <table className="table-fixed w-full text-right border-collapse min-w-max">
            <thead className="bg-emerald-600 text-white sticky top-0 z-30">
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
            <tbody>
              {filteredData.map((record) => (
                <tr key={record.id} className="hover:bg-emerald-50 transition-colors group">
                  {columns.map((col) => (
                    <td key={col.id} className="p-0 border border-slate-100 dark:border-slate-800/30 overflow-hidden">
                      <input 
                        type={col.id === 'resignationDate' ? 'date' : 'text'}
                        className="w-full px-6 py-5 bg-transparent border-none outline-none text-sm font-bold dark:text-white text-right"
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
    </div>
  );
};

export default Resignation;

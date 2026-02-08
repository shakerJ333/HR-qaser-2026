
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Plus, 
  Baby,
  X,
  FileDown,
  Save,
  AlertTriangle,
  UserX,
  Upload,
  Printer,
  Filter
} from 'lucide-react';
import * as XLSX from 'xlsx';

const STORAGE_KEY = 'hr_birth_prediction_data';

interface BirthPredictionProps {
  globalSearch?: string;
}

const BirthPrediction: React.FC<BirthPredictionProps> = ({ globalSearch = "" }) => {
  const [columns, setColumns] = useState([
    { id: 'id', label: 'الرقم', width: 80 },
    { id: 'name', label: 'الاسم', width: 280 },
    { id: 'ministerialId', label: 'الرقم الوزاري', width: 140 },
    { id: 'school', label: 'المدرسة', width: 250 },
    { id: 'specialization', label: 'التخصص', width: 160 },
    { id: 'arrivalDate', label: 'تاريخ المباشرة', width: 160 },
  ]);

  const [data, setData] = useState<any[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedSpecialization, setSelectedSpecialization] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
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
        id: i + 1, name: "", ministerialId: "", school: "", specialization: "", arrivalDate: ""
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
            obj[col.id] = val || "";
          });
          return obj;
        }).filter(r => Object.values(r).some(v => v !== ""));
        setData(prev => {
          const existing = prev.filter(r => Object.values(r).some(v => v !== "" && v !== r.id));
          let lastId = existing.length > 0 ? Math.max(...existing.map(d => d.id || 0)) : 0;
          return [...existing, ...imported.map(r => ({ ...r, id: ++lastId }))];
        });
      } catch (e) { alert("خطأ في قراءة ملف Excel"); }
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
    return data.filter(item => {
      const matchesGlobal = !term || Object.values(item).some(v => v?.toString().toLowerCase().includes(term));
      const matchesSpec = !selectedSpecialization || item.specialization === selectedSpecialization;
      return matchesGlobal && matchesSpec;
    });
  }, [data, globalSearch, selectedSpecialization]);

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data.filter(r => Object.values(r).some(v => v !== "" && v !== r.id)));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "توقعات الولادة");
    XLSX.writeFile(wb, `توقعات_الولادة_${new Date().toLocaleDateString('ar-EG')}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls" onChange={handleFileUpload} />
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 no-print">
        <div className="flex flex-col gap-1">
          <h2 className="text-4xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <Baby className="text-pink-500" />
            توقعات الولادة
          </h2>
          <div className="flex items-center gap-2 text-pink-500 text-xs font-black"><Save size={14} /><span>الحفظ التلقائي نشط</span></div>
        </div>
        <div className="flex flex-wrap gap-3 items-center w-full xl:w-auto">
          <div className="relative min-w-[200px] flex-1 sm:flex-none">
            <Filter className="absolute right-4 top-1/2 -translate-y-1/2 text-pink-500" size={16} />
            <select
              value={selectedSpecialization}
              onChange={(e) => setSelectedSpecialization(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-white py-3 pr-11 pl-4 rounded-2xl text-sm font-bold appearance-none focus:border-pink-500 transition-all outline-none"
            >
              <option value="">جميع التخصصات</option>
              {uniqueSpecs.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap gap-2 flex-1 sm:flex-none">
            <button onClick={() => window.print()} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-700 text-white px-5 py-3 rounded-2xl hover:bg-slate-800 shadow-xl font-black active:scale-95"><Printer size={18} /><span>طباعة</span></button>
            <button onClick={() => fileInputRef.current?.click()} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-2xl font-black"><Upload size={18} /><span>استيراد</span></button>
            <button onClick={handleExportExcel} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-800 text-white px-5 py-3 rounded-2xl font-black shadow-xl"><FileDown size={18} /><span>تصدير</span></button>
            <button onClick={() => setData([...data, { id: data.length+1, name: "", ministerialId: "", school: "", specialization: selectedSpecialization, arrivalDate: "" }])} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl font-black shadow-xl"><Plus size={18} /><span>إضافة سجل</span></button>
          </div>
        </div>
      </div>
      <div className="bg-white/70 dark:bg-slate-900/80 backdrop-blur-2xl rounded-[2.5rem] shadow-xl border border-white/40 dark:border-slate-800/50 overflow-hidden">
        <div className="overflow-x-auto max-h-[650px] custom-scrollbar">
          <table className="table-fixed w-full text-right border-collapse min-w-max">
            <thead className="bg-pink-600 text-white text-base sticky top-0 z-30">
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
                <tr key={record.id} className="hover:bg-pink-500/5 transition-colors group">
                  {columns.map((col) => (
                    <td key={col.id} className="p-0 border border-slate-100 dark:border-slate-800/30 overflow-hidden">
                      <input 
                        type={col.id === 'arrivalDate' ? 'date' : 'text'}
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
    </div>
  );
};

export default BirthPrediction;

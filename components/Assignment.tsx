
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Plus, 
  Briefcase,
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

const STORAGE_KEY = 'hr_assignment_data';

interface AssignmentProps {
  globalSearch?: string;
}

const Assignment: React.FC<AssignmentProps> = ({ globalSearch = "" }) => {
  const [columns, setColumns] = useState([
    { id: 'id', label: 'الرقم', width: 80 },
    { id: 'name', label: 'الاسم', width: 220 },
    { id: 'ministerialId', label: 'الرقم الوزاري', width: 140 },
    { id: 'jobTitle', label: 'المسمى الوظيفي', width: 160 },
    { id: 'assignmentEntity', label: 'جهة الانتداب', width: 200 },
    { id: 'detachmentDate', label: 'تاريخ الانفكاك', width: 150 },
    { id: 'notes', label: 'الملاحظات', width: 250 },
  ]);

  const [data, setData] = useState<any[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedJob, setSelectedJob] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resizingRef = useRef<{ index: number; startX: number; startWidth: number } | null>(null);

  const uniqueJobs = useMemo(() => {
    const vals = data.map(i => i.jobTitle?.trim()).filter(v => v && v !== "");
    return Array.from(new Set(vals)).sort();
  }, [data]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (data.length === 0) {
      setData(Array.from({ length: 10 }, (_, i) => ({
        id: i + 1, name: "", ministerialId: "", jobTitle: "", assignmentEntity: "", detachmentDate: "", notes: ""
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

  const filteredData = useMemo(() => {
    const term = globalSearch.toLowerCase().trim();
    return data.filter(item => {
      const matchesGlobal = !term || Object.values(item).some(v => v?.toString().toLowerCase().includes(term));
      const matchesJob = !selectedJob || item.jobTitle === selectedJob;
      return matchesGlobal && matchesJob;
    });
  }, [data, globalSearch, selectedJob]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 no-print">
        <div className="flex flex-col gap-1">
          <h2 className="text-4xl font-black text-slate-800 dark:text-white flex items-center gap-3"><Briefcase className="text-indigo-500" />سجل الانتدابات</h2>
          <div className="flex items-center gap-2 text-indigo-500 text-xs font-black"><Save size={14} /><span>الحفظ التلقائي نشط</span></div>
        </div>
        <div className="flex flex-wrap gap-3 items-center w-full xl:w-auto">
          <div className="relative min-w-[200px] flex-1 sm:flex-none">
            <Filter className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-500" size={16} />
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-white py-3 pr-11 pl-4 rounded-2xl text-sm font-bold appearance-none focus:border-indigo-500 transition-all outline-none"
            >
              <option value="">جميع المسميات</option>
              {uniqueJobs.map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <button onClick={() => window.print()} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-700 text-white px-5 py-3 rounded-2xl font-black"><Printer size={18} /><span>طباعة</span></button>
          <button onClick={() => setData([...data, { id: data.length+1, name: "", ministerialId: "", jobTitle: selectedJob, assignmentEntity: "", detachmentDate: "", notes: "" }])} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl font-black shadow-xl"><Plus size={18} /><span>إضافة</span></button>
        </div>
      </div>
      <div className="bg-white/70 dark:bg-slate-900/80 rounded-[2.5rem] shadow-xl overflow-hidden border dark:border-slate-800">
        <div className="overflow-x-auto max-h-[650px] custom-scrollbar">
          <table className="table-fixed w-full text-right border-collapse min-w-max">
            <thead className="bg-indigo-600 text-white sticky top-0 z-30">
              <tr>
                {columns.map((col, idx) => (
                  <th key={col.id} style={{ width: col.width }} className="px-6 py-6 font-black border border-white/10 truncate">{col.label}</th>
                ))}
                <th className="w-20 px-6 py-6 no-print text-center border border-white/10">حذف</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((record) => (
                <tr key={record.id} className="hover:bg-indigo-50 dark:hover:bg-slate-800/50">
                  {columns.map((col) => (
                    <td key={col.id} className="p-0 border border-slate-100 dark:border-slate-800/30">
                      <input 
                        type={col.id === 'detachmentDate' ? 'date' : 'text'}
                        className="w-full px-6 py-5 bg-transparent border-none outline-none text-base font-bold dark:text-white text-right"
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
                  <td className="px-6 py-5 text-center no-print">
                    <button onClick={() => setDeleteId(record.id)} className="text-slate-300 hover:text-red-500"><UserX size={18} /></button>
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

export default Assignment;

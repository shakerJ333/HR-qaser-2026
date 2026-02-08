
import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Sparkles, 
  Wand2, 
  Download, 
  RefreshCcw, 
  Sun, 
  RotateCw, 
  RotateCcw, 
  Trash2, 
  Palette,
  Layers,
  Eye,
  Zap,
  Maximize,
  Image as ImageIcon
} from 'lucide-react';
import { editImageWithGemini } from '../services/geminiService';

const EDITS_STORAGE_KEY = 'hr_image_edits';

const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Basic editing states
  const [brightness, setBrightness] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [sepia, setSepia] = useState(0);
  const [grayscale, setGrayscale] = useState(0);
  const [blur, setBlur] = useState(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        setEditedImage(null);
        setError(null);
        resetAdjustments();
      };
      reader.readAsDataURL(file);
    }
  };

  const resetAdjustments = () => {
    setBrightness(100);
    setRotation(0);
    setSepia(0);
    setGrayscale(0);
    setBlur(0);
  };

  const getFilterString = () => {
    return `brightness(${brightness}%) sepia(${sepia}%) grayscale(${grayscale}%) blur(${blur}px)`;
  };

  const getProcessedImage = (sourceImageUrl: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(sourceImageUrl);

        if (rotation % 180 === 0) {
          canvas.width = img.width;
          canvas.height = img.height;
        } else {
          canvas.width = img.height;
          canvas.height = img.width;
        }

        ctx.filter = getFilterString();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);

        resolve(canvas.toDataURL('image/png'));
      };
      img.src = sourceImageUrl;
    });
  };

  const saveEditToHistory = (imageUrl: string, promptText: string) => {
    const saved = localStorage.getItem(EDITS_STORAGE_KEY);
    const history = saved ? JSON.parse(saved) : [];
    const newEntry = {
      id: Date.now().toString(),
      userName: "أحمد الموظف",
      prompt: promptText,
      imageUrl: imageUrl,
      timestamp: new Date().toISOString()
    };
    // Keep only last 10 edits to save space
    const updatedHistory = [newEntry, ...history].slice(0, 10);
    localStorage.setItem(EDITS_STORAGE_KEY, JSON.stringify(updatedHistory));
  };

  const handleEdit = async () => {
    if (!originalImage || !prompt) return;
    
    setLoading(true);
    setError(null);
    try {
      const processedBase64 = await getProcessedImage(originalImage);
      const result = await editImageWithGemini(processedBase64, prompt);
      
      if (result) {
        setEditedImage(result);
        saveEditToHistory(result, prompt);
        resetAdjustments();
      } else {
        setError("فشل في تحرير الصورة. حاول مرة أخرى.");
      }
    } catch (err: any) {
      if (err.message === "API_KEY_ERROR") {
          setError("مشكلة في مفتاح API. يرجى التأكد من الإعدادات.");
      } else {
          setError("حدث خطأ أثناء الاتصال بـ Gemini.");
      }
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = async () => {
    const activeImage = editedImage || originalImage;
    if (!activeImage) return;

    const finalImage = await getProcessedImage(activeImage);
    const link = document.createElement('a');
    link.href = finalImage;
    link.download = editedImage ? 'gemini_edited_image.png' : 'locally_edited_image.png';
    link.click();
  };

  const rotate = (dir: 'cw' | 'ccw') => {
    setRotation(prev => (dir === 'cw' ? prev + 90 : prev - 90) % 360);
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-black text-gray-800 dark:text-white mb-2 flex items-center justify-center gap-4">
          <div className="p-3 bg-primary rounded-2xl text-white shadow-xl shadow-primary/20">
            <Sparkles size={28} />
          </div>
          محرر الصور المتقدم
        </h2>
        <p className="text-gray-500 dark:text-slate-400 font-bold text-lg">امزج بين الأدوات اليدوية وقوة الذكاء الاصطناعي</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar: Manual Controls */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-xl border border-gray-100 dark:border-slate-800 transition-all hover:shadow-2xl">
            <div className="flex items-center gap-3 mb-8 border-b dark:border-slate-800 pb-4">
              <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-lg flex items-center justify-center">
                <Sun size={18} />
              </div>
              <h3 className="font-black text-gray-800 dark:text-white uppercase tracking-tight text-sm">
                أدوات التعديل اليدوي
              </h3>
            </div>
            
            <div className="space-y-8">
              {/* Custom Styled Sliders */}
              {[
                { label: 'السطوع', value: brightness, setter: setBrightness, min: 0, max: 200, unit: '%', icon: <Sun size={14} /> },
                { label: 'سيبيا (Sepia)', value: sepia, setter: setSepia, min: 0, max: 100, unit: '%', icon: <Palette size={14} /> },
                { label: 'أبيض وأسود', value: grayscale, setter: setGrayscale, min: 0, max: 100, unit: '%', icon: <Layers size={14} /> },
                { label: 'تغبيش (Blur)', value: blur, setter: setBlur, min: 0, max: 20, unit: 'px', icon: <Eye size={14} /> },
              ].map((tool, idx) => (
                <div key={idx} className="group px-1">
                  <div className="flex justify-between items-center mb-3">
                    <label className="text-xs font-black text-gray-600 dark:text-slate-400 flex items-center gap-2 group-hover:text-primary transition-colors">
                      {tool.icon}
                      {tool.label}
                    </label>
                    <span className="text-[10px] font-black bg-gray-50 dark:bg-slate-800 px-2 py-1 rounded-lg text-primary border dark:border-slate-700">
                      {tool.value}{tool.unit}
                    </span>
                  </div>
                  <input 
                    type="range" min={tool.min} max={tool.max} value={tool.value} 
                    onChange={(e) => tool.setter(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-primary-dark transition-all"
                  />
                </div>
              ))}

              <div className="pt-4 space-y-4">
                <label className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest block">التدوير</label>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => rotate('ccw')} className="flex items-center justify-center gap-2 py-3 border-2 border-gray-50 dark:border-slate-800 rounded-2xl hover:border-primary hover:bg-primary-light dark:hover:bg-primary-dark/10 text-gray-600 dark:text-slate-300 hover:text-primary transition-all active:scale-95">
                    <RotateCcw size={16} />
                    <span className="text-xs font-bold">يسار</span>
                  </button>
                  <button onClick={() => rotate('cw')} className="flex items-center justify-center gap-2 py-3 border-2 border-gray-50 dark:border-slate-800 rounded-2xl hover:border-primary hover:bg-primary-light dark:hover:bg-primary-dark/10 text-gray-600 dark:text-slate-300 hover:text-primary transition-all active:scale-95">
                    <RotateCw size={16} />
                    <span className="text-xs font-bold">يمين</span>
                  </button>
                </div>
              </div>

              <button 
                onClick={resetAdjustments}
                className="w-full flex items-center justify-center gap-2 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-2xl transition-all text-xs font-black border border-transparent hover:border-red-100 dark:hover:border-red-900/30"
              >
                <Trash2 size={16} />
                إعادة ضبط الأدوات
              </button>
            </div>
          </div>

          <button 
            onClick={downloadImage}
            disabled={!originalImage && !editedImage}
            className="w-full flex items-center justify-center gap-3 bg-slate-800 dark:bg-slate-700 text-white px-6 py-5 rounded-3xl hover:bg-slate-900 dark:hover:bg-slate-600 transition-all shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed font-black group active:scale-95"
          >
            <Download size={20} className="group-hover:-translate-y-1 transition-transform" />
            حفظ الصورة النهائية
          </button>
        </div>

        {/* Workspace: Image Previews and AI Controls */}
        <div className="lg:col-span-3 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Original Preview Container */}
            <div className="space-y-4 group">
              <div className="flex items-center justify-between px-2">
                <span className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <ImageIcon size={14} />
                  الصورة الحالية
                </span>
                {originalImage && (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[10px] font-black text-primary hover:underline"
                  >
                    تبديل الصورة
                  </button>
                )}
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border-2 border-gray-100 dark:border-slate-800 flex items-center justify-center min-h-[420px] shadow-sm group-hover:shadow-lg transition-all relative overflow-hidden">
                {originalImage ? (
                  <img 
                    src={originalImage} 
                    alt="Original" 
                    className="max-w-full max-h-[380px] object-contain rounded-2xl transition-all duration-300 ease-out shadow-lg"
                    style={{ 
                      filter: getFilterString(),
                      transform: `rotate(${rotation}deg)`
                    }}
                  />
                ) : (
                  <div className="text-center p-12 space-y-6">
                    <div className="w-24 h-24 bg-primary-light dark:bg-slate-800 text-primary rounded-[2.5rem] flex items-center justify-center mx-auto transition-transform hover:scale-110 hover:rotate-6 duration-300 cursor-pointer shadow-inner" onClick={() => fileInputRef.current?.click()}>
                      <Upload size={40} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-gray-800 dark:text-white font-black text-xl">ارفع صورتك للبدء</p>
                      <p className="text-gray-400 dark:text-slate-500 text-sm font-medium">يدعم PNG, JPG, WebP</p>
                    </div>
                    <button onClick={() => fileInputRef.current?.click()} className="bg-primary text-white px-8 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all">
                      تصفح الملفات
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* AI Preview Container */}
            <div className="space-y-4 group">
              <div className="flex items-center px-2">
                <span className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Zap size={14} className="text-yellow-500" />
                  نتيجة الذكاء الاصطناعي
                </span>
              </div>
              <div className={`bg-slate-900/5 dark:bg-slate-800/20 p-6 rounded-[2.5rem] border-2 border-dashed ${loading ? 'border-primary' : 'border-slate-200 dark:border-slate-700'} flex items-center justify-center min-h-[420px] relative overflow-hidden transition-all group-hover:shadow-lg`}>
                {loading ? (
                  <div className="text-center space-y-6">
                    <div className="relative w-20 h-20 mx-auto">
                      <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
                      <div className="absolute inset-4 bg-primary/10 rounded-full animate-pulse"></div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-primary font-black text-xl animate-pulse">Gemini يبدع الآن...</p>
                      <p className="text-slate-400 dark:text-slate-500 text-sm font-medium italic">انتظر قليلاً لرؤية السحر</p>
                    </div>
                  </div>
                ) : editedImage ? (
                  <img 
                    src={editedImage} 
                    alt="Edited" 
                    className="max-w-full max-h-[380px] object-contain rounded-2xl shadow-2xl transition-all duration-500"
                    style={{ 
                      filter: getFilterString(),
                      transform: `rotate(${rotation}deg)`
                    }}
                  />
                ) : (
                  <div className="text-center text-slate-300 dark:text-slate-700 px-12 space-y-6">
                    <Wand2 size={56} className="mx-auto opacity-30 group-hover:scale-110 transition-transform duration-500" />
                    <p className="text-base font-black leading-relaxed">النتائج المولدة ستظهر هنا بعد تنفيذ طلبك</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* AI Prompter Control Panel */}
          <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-2xl border border-gray-100 dark:border-slate-800 relative overflow-hidden group">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all duration-700"></div>
            
            <div className="relative z-10 space-y-8">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <label className="text-2xl font-black text-gray-800 dark:text-white flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 rounded-xl flex items-center justify-center">
                    <Sparkles size={20} />
                  </div>
                  أمر التحرير بالذكاء الاصطناعي
                </label>
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-800 px-4 py-1.5 rounded-full text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <Wand2 size={12} />
                  Gemini Flash-Image
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative group/input">
                  <input
                    type="text"
                    placeholder="مثال: اجعل الصورة بأسلوب فني، أضف عناصر طبيعية..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    disabled={loading || !originalImage}
                    className="w-full px-8 py-6 bg-gray-50 dark:bg-slate-800 border-2 border-transparent rounded-[2rem] focus:bg-white dark:focus:bg-slate-900 focus:border-primary focus:ring-8 focus:ring-primary/5 outline-none text-xl transition-all disabled:opacity-50 font-bold dark:text-white shadow-inner"
                  />
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/input:text-primary transition-colors">
                    <Maximize size={24} />
                  </div>
                </div>
                <button
                  onClick={handleEdit}
                  disabled={loading || !originalImage || !prompt}
                  className="bg-primary text-white px-12 py-6 rounded-[2rem] hover:bg-primary-dark active:scale-95 transition-all disabled:bg-gray-200 dark:disabled:bg-slate-800 disabled:text-gray-400 disabled:shadow-none flex items-center justify-center gap-4 font-black text-xl shadow-2xl shadow-primary/30 group/btn h-full min-w-[220px]"
                >
                  {loading ? (
                    <RefreshCcw className="animate-spin" size={24} />
                  ) : (
                    <>
                      <Wand2 size={24} className="group-hover/btn:rotate-12 transition-transform" />
                      تنفيذ السحر
                    </>
                  )}
                </button>
              </div>

              {error && (
                <div className="flex items-center gap-3 text-red-600 bg-red-50 dark:bg-red-950/20 p-5 rounded-2xl border border-red-100 dark:border-red-900/30 animate-in slide-in-from-top-2">
                  <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></div>
                  <p className="text-sm font-bold">{error}</p>
                </div>
              )}
              
              <div className="flex items-center gap-4 pt-4 overflow-x-auto pb-2 scrollbar-hide">
                <span className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest shrink-0">أفكار سريعة</span>
                {[
                  "أضف لمسة فنية", 
                  "اجعل الألوان زاهية", 
                  "حولها إلى لوحة زيتية", 
                  "أضف خلفية احترافية",
                  "تصحيح الإضاءة تلقائياً"
                ].map((p) => (
                  <button
                    key={p} 
                    onClick={() => setPrompt(p)} 
                    disabled={loading || !originalImage}
                    className="text-xs font-black bg-gray-50 dark:bg-slate-800 hover:bg-primary-light dark:hover:bg-primary-dark/20 text-gray-500 dark:text-slate-400 hover:text-primary transition-all px-6 py-2.5 rounded-full border border-gray-100 dark:border-slate-700 whitespace-nowrap active:scale-95 shadow-sm"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
    </div>
  );
};

export default ImageEditor;

import React, { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { Lock, LogOut, Plus, Trash2, Layout, Grid, ClipboardList, MonitorPlay, Image as ImageIcon, Pencil, Users, ShieldCheck, MessageSquare, TrendingUp, PieChart, FileSpreadsheet, Activity, ArrowLeft, Power, AlertTriangle, X } from 'lucide-react';
import { AppItem, LandingSection, QuestionType, ChartType, ChartDataSource, DashboardChart } from '../types';
import * as XLSX from 'xlsx';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell 
} from 'recharts';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { 
    isAdmin, login, logout, 
    apps, addApp, updateApp, removeApp,
    monevQuestions, addMonevQuestion, removeMonevQuestion,
    monevSubmissions, removeMonevSubmission,
    allowedNips, addAllowedNip, importAllowedNips, removeAllowedNip, toggleNipStatus,
    landingContent, addLandingSection, updateLandingSection, removeLandingSection,
    addHeroSlide, removeHeroSlide,
    addGalleryItem, removeGalleryItem,
    dashboardCharts, addDashboardChart, removeDashboardChart
  } = useData();

  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'landing' | 'apps' | 'monev'>('landing');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sectionFormRef = useRef<HTMLDivElement>(null);

  // Modal State
  const [deleteModal, setDeleteModal] = useState<{show: boolean, type: string, id: string | number, message?: string}>({
      show: false, type: '', id: '', message: ''
  });

  // Form States
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [newApp, setNewApp] = useState<Partial<AppItem>>({ 
    title: '', 
    description: '', 
    status: 'ACTIVE', 
    iconBgColor: 'bg-blue-500',
    link: '',
    logoUrl: '' 
  });
  
  // Question Form State
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionType, setNewQuestionType] = useState<QuestionType>('text');
  const [newQuestionOptions, setNewQuestionOptions] = useState('');

  // Landing Section Form State
  const [editingSectionId, setEditingSectionId] = useState<number | null>(null);
  const [newSection, setNewSection] = useState<Partial<LandingSection>>({ 
    title: '', 
    subtitle: '',
    content: '', 
    title_en: '',
    subtitle_en: '',
    content_en: '',
    linkText_en: '',
    variant: 'default', 
    isVisible: true, 
    videoUrl: '', 
    videoUrl2: '',
    videoUrl3: '',
    linkUrl: '',
    linkText: ''
  });
  
  // NIP Form State
  const [newAllowedNip, setNewAllowedNip] = useState({ nip: '', name: '' });

  // Hero Slide Form State
  const [newSlide, setNewSlide] = useState({ imageUrl: '', title: '' });

  // Gallery Item Form State
  const [newGalleryItem, setNewGalleryItem] = useState({ imageUrl: '', caption: '' });

  // New Chart Form State
  const [newChart, setNewChart] = useState<Partial<DashboardChart>>({
      title: '',
      chartType: 'bar',
      dataSource: 'rating',
      questionId: ''
  });

  // --- STATISTICS CALCULATION ---
  const stats = useMemo(() => {
    const total = monevSubmissions.length;
    const avgRating = total > 0 
      ? (monevSubmissions.reduce((acc, curr) => acc + curr.rating, 0) / total).toFixed(1) 
      : '0.0';
    const satisfiedCount = monevSubmissions.filter(s => s.rating >= 4).length;
    const satisfactionRate = total > 0 ? ((satisfiedCount / total) * 100).toFixed(0) : '0';
    return { total, avgRating, satisfactionRate };
  }, [monevSubmissions]);

  // --- HANDLERS ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(password)) setError('');
    else setError('Password salah!');
  };

  const confirmDelete = (type: string, id: string | number, message: string) => {
      setDeleteModal({ show: true, type, id, message });
  };

  const executeDelete = () => {
      const { type, id } = deleteModal;
      if (type === 'app') removeApp(id as string);
      else if (type === 'question') removeMonevQuestion(id as string);
      else if (type === 'nip') removeAllowedNip(id as string);
      else if (type === 'submission') removeMonevSubmission(id as string);
      else if (type === 'section') removeLandingSection(id as number);
      else if (type === 'slide') removeHeroSlide(id as number);
      else if (type === 'gallery') removeGalleryItem(id as number);
      else if (type === 'chart') removeDashboardChart(id as string);
      
      setDeleteModal({ show: false, type: '', id: '', message: '' });
  };

  const getEmbedUrl = (url: string | undefined) => {
    if (!url) return '';
    if (url.includes('/embed/')) return url;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) return `https://www.youtube.com/embed/${match[2]}`;
    return url;
  };

  const handleEditApp = (app: AppItem) => {
    setEditingAppId(app.id);
    setNewApp({ ...app });
  };

  const handleCancelEdit = () => {
    setEditingAppId(null);
    setNewApp({ 
      title: '', description: '', status: 'ACTIVE', iconBgColor: 'bg-blue-500', link: '', logoUrl: '' 
    });
  };

  const handleAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newApp.title && newApp.description) {
      // This is update, not delete, so we use confirm window for now or no confirm
      const action = editingAppId ? "mengupdate" : "menambahkan";
      if(window.confirm(`Apakah Anda yakin ingin ${action} aplikasi ini?`)) {
          const appData: AppItem = {
            id: editingAppId || '',
            title: newApp.title!,
            description: newApp.description!,
            iconName: 'LayoutDashboard',
            link: newApp.link || '#', 
            logoUrl: newApp.logoUrl || '',
            status: newApp.status as any,
            iconBgColor: newApp.iconBgColor || 'bg-blue-500'
          };
          editingAppId ? updateApp(appData) : addApp(appData);
          handleCancelEdit();
      }
    }
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (newQuestionText) {
      let optionsList: string[] | undefined = undefined;
      if (newQuestionType === 'multiple_choice' && newQuestionOptions) {
        optionsList = newQuestionOptions.split(',').map(opt => opt.trim()).filter(opt => opt !== '');
      }
      addMonevQuestion(newQuestionText, newQuestionType, optionsList);
      setNewQuestionText('');
      setNewQuestionType('text');
      setNewQuestionOptions('');
    }
  };

  const handleAddAllowedNip = (e: React.FormEvent) => {
    e.preventDefault();
    if (newAllowedNip.nip && newAllowedNip.name) {
      addAllowedNip(newAllowedNip.nip, newAllowedNip.name);
      setNewAllowedNip({ nip: '', name: '' });
    }
  };

  const handleExportNip = () => {
    const data = allowedNips.map(n => ({ "NIP": n.nip, "Nama Lengkap": n.name }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Daftar NIP");
    XLSX.writeFile(workbook, "daftar_nip_terverifikasi.xlsx");
  };

  const handleImportClick = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = event.target?.result;
                const workbook = XLSX.read(data, { type: 'array' });
                const sheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(sheet);
                const newNips: { nip: string; name: string }[] = [];
                jsonData.forEach((row: any) => {
                    const keys = Object.keys(row);
                    const nipKey = keys.find(k => k.toLowerCase() === 'nip');
                    const nameKey = keys.find(k => k.toLowerCase().includes('nama') || k.toLowerCase() === 'name');
                    if (nipKey && nameKey) {
                         const nipVal = String(row[nipKey]).trim();
                         const nameVal = String(row[nameKey]).trim();
                         if(nipVal && nameVal) newNips.push({ nip: nipVal, name: nameVal });
                    }
                });
                if (newNips.length > 0) {
                    importAllowedNips(newNips);
                    alert(`Berhasil mengimpor ${newNips.length} data NIP dari Excel.`);
                } else alert('Tidak ada data valid ditemukan.');
            } catch (err) {
                console.error(err);
                alert('Gagal membaca file Excel.');
            }
        };
        reader.readAsArrayBuffer(file);
    }
    if (e.target) e.target.value = '';
  };

  const handleEditSection = (section: LandingSection) => {
    setEditingSectionId(section.id);
    setNewSection({
      title: section.title,
      subtitle: section.subtitle || '',
      content: section.content,
      title_en: section.title_en || '',
      subtitle_en: section.subtitle_en || '',
      content_en: section.content_en || '',
      linkText_en: section.linkText_en || '',
      variant: section.variant,
      videoUrl: section.videoUrl || '',
      videoUrl2: section.videoUrl2 || '',
      videoUrl3: section.videoUrl3 || '',
      linkUrl: section.linkUrl || '',
      linkText: section.linkText || '',
      isVisible: section.isVisible
    });
    setTimeout(() => {
       sectionFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handleCancelSectionEdit = () => {
    setEditingSectionId(null);
    setNewSection({ 
      title: '', subtitle: '', content: '', title_en: '', subtitle_en: '', content_en: '', linkText_en: '',
      variant: 'default', videoUrl: '', videoUrl2: '', videoUrl3: '', linkUrl: '', linkText: '', isVisible: true 
    });
  };

  const handleSectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSection.title && newSection.content) {
      const processedVideoUrl = getEmbedUrl(newSection.videoUrl);
      const processedVideoUrl2 = getEmbedUrl(newSection.videoUrl2);
      const processedVideoUrl3 = getEmbedUrl(newSection.videoUrl3);

      const sectionData = {
          title: newSection.title!,
          subtitle: newSection.subtitle,
          content: newSection.content!,
          title_en: newSection.title_en,
          subtitle_en: newSection.subtitle_en,
          content_en: newSection.content_en,
          linkText_en: newSection.linkText_en,
          variant: newSection.variant as any,
          videoUrl: processedVideoUrl,
          videoUrl2: processedVideoUrl2,
          videoUrl3: processedVideoUrl3,
          linkUrl: newSection.linkUrl,
          linkText: newSection.linkText,
          isVisible: true
      };

      if (editingSectionId) updateLandingSection({ id: editingSectionId, ...sectionData });
      else addLandingSection({ id: 0, ...sectionData });
      
      handleCancelSectionEdit();
    }
  };

  const handleAddSlide = (e: React.FormEvent) => {
      e.preventDefault();
      if(newSlide.imageUrl) {
          addHeroSlide(newSlide);
          setNewSlide({ imageUrl: '', title: '' });
      }
  };

  const handleAddGallery = (e: React.FormEvent) => {
      e.preventDefault();
      if(newGalleryItem.imageUrl) {
          addGalleryItem(newGalleryItem);
          setNewGalleryItem({ imageUrl: '', caption: '' });
      }
  };

  const handleAddChart = (e: React.FormEvent) => {
    e.preventDefault();
    if(newChart.title && newChart.chartType && newChart.dataSource) {
        addDashboardChart({
            title: newChart.title,
            chartType: newChart.chartType as ChartType,
            dataSource: newChart.dataSource as ChartDataSource,
            questionId: newChart.questionId
        });
        setNewChart({ title: '', chartType: 'bar', dataSource: 'rating', questionId: '' });
    }
  };

  const DynamicChartRenderer = ({ config }: { config: DashboardChart }) => {
    const data = useMemo(() => {
        let rawData: { name: string, value: number }[] = [];
        if (config.dataSource === 'rating') {
            const ratings = [0, 0, 0, 0, 0];
            monevSubmissions.forEach(s => { if(s.rating >= 1 && s.rating <= 5) ratings[s.rating - 1]++; });
            rawData = ratings.map((count, i) => ({ name: `${i+1} Star`, value: count }));
        } else if (config.dataSource === 'faculty') {
            const counts: Record<string, number> = {};
            monevSubmissions.forEach(s => { const fac = s.faculty || 'Unspecified'; counts[fac] = (counts[fac] || 0) + 1; });
            rawData = Object.entries(counts).map(([name, value]) => ({ name: name.substring(0, 15) + (name.length > 15 ? '...' : ''), fullName: name, value }));
        } else if (config.dataSource === 'category') {
            const counts: Record<string, number> = {};
            monevSubmissions.forEach(s => { counts[s.category] = (counts[s.category] || 0) + 1; });
            rawData = Object.entries(counts).map(([name, value]) => ({ name, value }));
        } else if (config.dataSource === 'question' && config.questionId) {
            const q = monevQuestions.find(mq => mq.id === config.questionId);
            if(q) {
                const counts: Record<string, number> = {};
                if(q.type === 'multiple_choice' && q.options) q.options.forEach(opt => counts[opt] = 0);
                else if (q.type === 'likert') ['1', '2', '3', '4', '5'].forEach(opt => counts[opt] = 0);

                monevSubmissions.forEach(sub => {
                    const ans = sub.answers?.find(a => a.questionId === config.questionId);
                    if(ans && ans.answer) counts[ans.answer] = (counts[ans.answer] || 0) + 1;
                });
                if(q.type === 'likert') rawData = ['1', '2', '3', '4', '5'].map(k => ({ name: k, value: counts[k] || 0 }));
                else rawData = Object.entries(counts).map(([name, value]) => ({ name: name.substring(0, 20) + (name.length > 20 ? '...' : ''), fullName: name, value }));
            }
        }
        return rawData;
    }, [config, monevSubmissions, monevQuestions]);

    const COLORS_DYN = ['#8884d8', '#83a6ed', '#8dd1e1', '#82ca9d', '#a4de6c'];

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-80 relative group">
             <div className="flex justify-between items-start mb-4">
                 <h4 className="text-sm font-bold text-slate-700 line-clamp-2" title={config.title}>{config.title}</h4>
                 <button 
                    type="button"
                    onClick={(e) => { 
                      e.stopPropagation();
                      e.preventDefault();
                      confirmDelete('chart', config.id, `Hapus chart "${config.title}"?`);
                    }}
                    className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer relative z-10"
                 >
                    <Trash2 size={16} />
                 </button>
             </div>
             {data.length > 0 && data.reduce((a,b) => a + b.value, 0) > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    {config.chartType === 'pie' ? (
                        <RechartsPieChart>
                            <Pie data={data} cx="50%" cy="50%" innerRadius={40} outerRadius={80} paddingAngle={5} dataKey="value">
                                {data.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS_DYN[index % COLORS_DYN.length]} />))}
                            </Pie>
                            <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" />
                        </RechartsPieChart>
                    ) : (
                        <BarChart data={data} layout={config.dataSource === 'faculty' ? 'vertical' : 'horizontal'} margin={{ bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={config.dataSource !== 'faculty'} horizontal={config.dataSource === 'faculty'} stroke="#f0f0f0" />
                            {config.dataSource === 'faculty' ? (
                                <> <XAxis type="number" hide /> <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} fontSize={10} tick={{ fill: '#64748b' }} /> </>
                            ) : (
                                <> <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={10} tick={{ fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" /> <YAxis axisLine={false} tickLine={false} fontSize={10} tick={{ fill: '#64748b' }} allowDecimals={false} /> </>
                            )}
                            <RechartsTooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30}>
                                {data.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS_DYN[index % COLORS_DYN.length]} />))}
                            </Bar>
                        </BarChart>
                    )}
                </ResponsiveContainer>
             ) : (
                 <div className="h-full flex items-center justify-center text-slate-400 text-sm pb-8">No data available</div>
             )}
        </div>
    );
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
          <div className="flex justify-center mb-6"><div className="bg-blue-100 p-4 rounded-full"><Lock className="w-8 h-8 text-blue-600" /></div></div>
          <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">Admin Login</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Enter password..." />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">Masuk</button>
          </form>
          <div className="mt-6 text-center border-t border-slate-100 pt-4">
            <button onClick={() => navigate('/')} className="text-slate-500 hover:text-blue-600 text-sm font-medium flex items-center justify-center gap-2 transition-colors mx-auto"><ArrowLeft size={16} /> Kembali ke Beranda</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
       {/* Modal Delete Confirmation Custom */}
       {deleteModal.show && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
                <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-scaleIn border border-slate-200">
                    <div className="p-6 text-center">
                        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Trash2 size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Konfirmasi Hapus</h3>
                        <p className="text-slate-600 text-sm mb-6 px-4">
                            {deleteModal.message || "Apakah Anda yakin ingin menghapus item ini? Tindakan ini tidak dapat dibatalkan."}
                        </p>
                        <div className="flex gap-3 justify-center">
                            <button 
                                onClick={() => setDeleteModal({show: false, type: '', id: '', message: ''})} 
                                className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-lg hover:bg-slate-200 transition-colors"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={executeDelete} 
                                className="px-5 py-2.5 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 shadow-lg shadow-red-600/30 transition-colors"
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

      <nav className="bg-[#0a1e3f] text-white px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-lg">
        <div className="flex items-center gap-2"><Lock className="w-5 h-5 text-amber-400" /><h1 className="text-xl font-bold">Admin Panel</h1></div>
        <button onClick={logout} className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"><LogOut size={16} /> Logout</button>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          {['landing', 'apps', 'monev'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab as any)} className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${activeTab === tab ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-600 hover:bg-slate-100'}`}>
              {tab === 'landing' && <Layout size={18} />} {tab === 'apps' && <Grid size={18} />} {tab === 'monev' && <ClipboardList size={18} />}
              {tab === 'landing' ? 'Landing Page' : tab === 'apps' ? 'Web Apps' : 'Monev'}
            </button>
          ))}
        </div>

        {activeTab === 'landing' && (
          <div className="space-y-8 animate-fade-in-up">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><MonitorPlay size={20} className="text-purple-600" /> Hero Slider Images</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {landingContent.slides && landingContent.slides.map((slide) => (
                        <div key={slide.id} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-video">
                            <img src={slide.imageUrl} alt={slide.title} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <button type="button" onClick={() => confirmDelete('slide', slide.id, "Hapus slide ini?")} className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors cursor-pointer relative z-10"><Trash2 size={16} /></button>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-2 text-white text-xs truncate">{slide.title || 'No Title'}</div>
                        </div>
                    ))}
                    <form onSubmit={handleAddSlide} className="border-2 border-dashed border-slate-300 rounded-lg p-4 flex flex-col justify-center gap-2 hover:border-blue-400 transition-colors bg-slate-50">
                        <input className="w-full px-2 py-1 text-sm border rounded" placeholder="Image URL..." value={newSlide.imageUrl} onChange={(e) => setNewSlide({...newSlide, imageUrl: e.target.value})} required />
                        <input className="w-full px-2 py-1 text-sm border rounded" placeholder="Title (Optional)" value={newSlide.title} onChange={(e) => setNewSlide({...newSlide, title: e.target.value})} />
                        <button type="submit" className="bg-blue-600 text-white text-sm font-bold py-1.5 rounded hover:bg-blue-700">Add Slide</button>
                    </form>
                </div>
             </div>
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><ImageIcon size={20} className="text-pink-600" /> Gallery Images</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    {landingContent.gallery && landingContent.gallery.map((item) => (
                        <div key={item.id} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-square">
                            <img src={item.imageUrl} alt={item.caption} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <button type="button" onClick={() => confirmDelete('gallery', item.id, "Hapus gambar ini?")} className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors cursor-pointer relative z-10"><Trash2 size={16} /></button>
                            </div>
                            {item.caption && <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1 text-white text-[10px] truncate text-center">{item.caption}</div>}
                        </div>
                    ))}
                    <form onSubmit={handleAddGallery} className="border-2 border-dashed border-slate-300 rounded-lg p-3 flex flex-col justify-center gap-2 hover:border-blue-400 transition-colors bg-slate-50 aspect-square">
                        <div className="text-center text-xs text-slate-500 font-bold mb-1">Add New</div>
                        <input className="w-full px-2 py-1 text-xs border rounded" placeholder="Image URL..." value={newGalleryItem.imageUrl} onChange={(e) => setNewGalleryItem({...newGalleryItem, imageUrl: e.target.value})} required />
                        <input className="w-full px-2 py-1 text-xs border rounded" placeholder="Caption..." value={newGalleryItem.caption} onChange={(e) => setNewGalleryItem({...newGalleryItem, caption: e.target.value})} />
                        <button type="submit" className="bg-pink-600 text-white text-xs font-bold py-1.5 rounded hover:bg-pink-700">Add</button>
                    </form>
                </div>
             </div>
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
               <h3 className="text-lg font-bold text-slate-800 mb-4">Current Landing Sections</h3>
               <div className="space-y-4">
                 {landingContent.sections.map((section) => (
                   <div key={section.id} className="flex items-start justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                     <div>
                       <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded uppercase">{section.variant}</span>
                       <h4 className="font-bold text-[#0a1e3f] mt-1">{section.title}</h4>
                       {section.subtitle && <p className="text-xs text-amber-600 font-medium">{section.subtitle}</p>}
                       <p className="text-sm text-slate-500 line-clamp-1 mt-1">{section.content}</p>
                     </div>
                     <div className="flex gap-2">
                        <button onClick={() => handleEditSection(section)} className="text-blue-500 hover:bg-blue-50 p-2 rounded-full transition-colors" title="Edit"><Pencil size={18} /></button>
                        <button type="button" onClick={() => confirmDelete('section', section.id, `Hapus section "${section.title}"?`)} className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors cursor-pointer relative z-10" title="Delete"><Trash2 size={18} /></button>
                     </div>
                   </div>
                 ))}
               </div>
             </div>
             <div ref={sectionFormRef} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
               <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">{editingSectionId ? <Pencil size={20} className="text-blue-600" /> : <Plus size={20} className="text-green-600" />} {editingSectionId ? 'Edit Section' : 'Add New Section'}</h3>
               <form onSubmit={handleSectionSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 gap-4">
                       <div><label className="block text-sm font-medium text-slate-700 mb-1">Title</label><input className="w-full px-3 py-2 border rounded-lg" value={newSection.title} onChange={(e) => setNewSection({...newSection, title: e.target.value})} placeholder="Section Title" required /></div>
                       <div><label className="block text-sm font-medium text-slate-700 mb-1">Content</label><textarea className="w-full px-3 py-2 border rounded-lg" rows={3} value={newSection.content} onChange={(e) => setNewSection({...newSection, content: e.target.value})} placeholder="Content..." required /></div>
                  </div>
                 <div className="col-span-2 flex gap-3">
                    <button type="submit" className={`flex-1 ${editingSectionId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'} text-white font-bold py-3 rounded-lg transition-colors shadow-md`}>{editingSectionId ? 'Publish Changes (Update)' : 'Add Section'}</button>
                    {editingSectionId && (<button type="button" onClick={handleCancelSectionEdit} className="px-6 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors">Cancel</button>)}
                 </div>
               </form>
             </div>
          </div>
        )}

        {activeTab === 'apps' && (
          <div className="grid lg:grid-cols-2 gap-8 animate-fade-in-up">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Manage Applications</h3>
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {apps.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-3">
                      {app.logoUrl ? (<img src={app.logoUrl} alt="logo" className="w-10 h-10 object-contain rounded bg-slate-100" />) : (<div className={`w-10 h-10 rounded flex items-center justify-center text-white ${app.iconBgColor}`}><Layout size={20} /></div>)}
                      <div><h4 className="font-bold text-[#0a1e3f]">{app.title}</h4><p className="text-xs text-slate-500 line-clamp-1">{app.description}</p></div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEditApp(app)} className="text-blue-500 hover:bg-blue-50 p-2 rounded-full transition-colors"><Pencil size={18} /></button>
                      <button type="button" onClick={() => confirmDelete('app', app.id, `Hapus aplikasi "${app.title}"?`)} className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors cursor-pointer relative z-10"><Trash2 size={18} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">{editingAppId ? <Pencil size={20} className="text-blue-600" /> : <Plus size={20} className="text-green-600" />} {editingAppId ? 'Edit Application' : 'Add Application'}</h3>
              <form onSubmit={handleAppSubmit} className="space-y-4">
                  <input className="w-full px-3 py-2 border rounded-lg" value={newApp.title} onChange={(e) => setNewApp({...newApp, title: e.target.value})} placeholder="App Title" />
                  <input className="w-full px-3 py-2 border rounded-lg" value={newApp.description} onChange={(e) => setNewApp({...newApp, description: e.target.value})} placeholder="Description" />
                  <input className="w-full px-3 py-2 border rounded-lg" value={newApp.link} onChange={(e) => setNewApp({...newApp, link: e.target.value})} placeholder="URL..." />
                  <button type="submit" className={`w-full ${editingAppId ? 'bg-blue-600' : 'bg-green-600'} text-white font-bold py-2 rounded-lg`}>{editingAppId ? 'Update' : 'Add'}</button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'monev' && (
          <div className="space-y-8 animate-fade-in-up">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between"><div><p className="text-sm font-medium text-slate-500 mb-1">Total Responden</p><h3 className="text-3xl font-bold text-[#0a1e3f]">{stats.total}</h3></div><div className="bg-blue-100 p-3 rounded-full text-blue-600"><Users size={24} /></div></div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between"><div><p className="text-sm font-medium text-slate-500 mb-1">Rata-rata Rating</p><h3 className="text-3xl font-bold text-[#0a1e3f]">{stats.avgRating} <span className="text-sm font-normal text-slate-400">/ 5.0</span></h3></div><div className="bg-amber-100 p-3 rounded-full text-amber-500"><TrendingUp size={24} /></div></div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between"><div><p className="text-sm font-medium text-slate-500 mb-1">Tingkat Kepuasan</p><h3 className="text-3xl font-bold text-[#0a1e3f]">{stats.satisfactionRate}%</h3></div><div className="bg-green-100 p-3 rounded-full text-green-600"><PieChart size={24} /></div></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">{dashboardCharts.map((chart) => (<DynamicChartRenderer key={chart.id} config={chart} />))}</div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Activity size={20} className="text-purple-600" /> Custom Visualization Builder</h3>
                <form onSubmit={handleAddChart} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="md:col-span-1"><label className="block text-xs font-bold text-slate-500 mb-1">Judul Grafik</label><input className="w-full px-3 py-2 border rounded-lg" placeholder="Contoh: Sebaran Fakultas" value={newChart.title} onChange={(e) => setNewChart({...newChart, title: e.target.value})} required /></div>
                    <div><label className="block text-xs font-bold text-slate-500 mb-1">Tipe Grafik</label><select className="w-full px-3 py-2 border rounded-lg" value={newChart.chartType} onChange={(e) => setNewChart({...newChart, chartType: e.target.value as any})}><option value="bar">Bar Chart</option><option value="pie">Pie Chart</option></select></div>
                    <div><label className="block text-xs font-bold text-slate-500 mb-1">Sumber Data</label><select className="w-full px-3 py-2 border rounded-lg" value={newChart.dataSource} onChange={(e) => setNewChart({...newChart, dataSource: e.target.value as any, questionId: ''})}><option value="rating">General: Rating</option><option value="faculty">General: Fakultas</option><option value="category">General: Kategori</option><option value="question">Jawaban Pertanyaan</option></select></div>
                    {newChart.dataSource === 'question' && (<div className="md:col-span-3"><label className="block text-xs font-bold text-slate-500 mb-1">Pilih Pertanyaan</label><select className="w-full px-3 py-2 border rounded-lg" value={newChart.questionId} onChange={(e) => setNewChart({...newChart, questionId: e.target.value})} required><option value="">-- Pilih Pertanyaan --</option>{monevQuestions.filter(q => q.type === 'multiple_choice' || q.type === 'likert').map(q => (<option key={q.id} value={q.id}>{q.text.substring(0, 50)}...</option>))}</select></div>)}
                    <div className={newChart.dataSource === 'question' ? 'md:col-span-1' : ''}><button type="submit" className="w-full bg-purple-600 text-white font-bold py-2 rounded-lg hover:bg-purple-700 transition-colors h-[42px]"><Plus size={16} className="inline mr-1" /> Tambah</button></div>
                </form>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
               <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><ShieldCheck className="text-blue-600" /> Daftar NIP Terverifikasi (Akses Kuisioner)</h3>
                    <div className="flex gap-2">
                        <button onClick={handleExportNip} className="flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded hover:bg-blue-100 transition-colors"><FileSpreadsheet size={14} /> Export Excel</button>
                        <button onClick={handleImportClick} className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded hover:bg-emerald-100 transition-colors"><FileSpreadsheet size={14} /> Import Excel</button>
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".xlsx, .xls" className="hidden" />
                    </div>
               </div>
               <form onSubmit={handleAddAllowedNip} className="flex flex-col md:flex-row gap-4 mb-6 bg-blue-50 p-4 rounded-lg">
                 <div className="flex-1"><label className="block text-xs font-bold text-slate-500 mb-1">NIP</label><input className="w-full px-3 py-2 border rounded-lg" placeholder="Contoh: 19850101..." value={newAllowedNip.nip} onChange={(e) => setNewAllowedNip({...newAllowedNip, nip: e.target.value})} required /></div>
                 <div className="flex-[2]"><label className="block text-xs font-bold text-slate-500 mb-1">Nama Lengkap</label><input className="w-full px-3 py-2 border rounded-lg" placeholder="Nama Pegawai / Dosen" value={newAllowedNip.name} onChange={(e) => setNewAllowedNip({...newAllowedNip, name: e.target.value})} required /></div>
                 <div className="flex items-end"><button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 h-[42px]">Tambah Akses</button></div>
               </form>
               <div className="border border-slate-200 rounded-lg overflow-hidden">
                 <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex justify-between items-center"><span className="text-sm font-bold text-slate-600">Daftar Pegawai Terdaftar ({allowedNips.length})</span></div>
                 <div className="max-h-60 overflow-y-auto p-2 grid gap-2">
                   {allowedNips.length === 0 ? (<div className="text-center text-slate-400 py-4 text-sm">Belum ada data NIP terdaftar.</div>) : (allowedNips.map((item) => (
                       <div key={item.id} className={`flex justify-between items-center p-3 border border-slate-100 rounded transition-colors ${item.is_active ? 'bg-white hover:bg-slate-50' : 'bg-slate-100/50 grayscale'}`}>
                         <div className="flex items-center gap-3">
                             <div className={`p-2 rounded-full ${item.is_active ? 'bg-blue-100 text-blue-600' : 'bg-slate-200 text-slate-400'}`}><Users size={16} /></div>
                             <div className={item.is_active ? '' : 'opacity-60'}>
                                 <p className="font-bold text-sm text-[#0a1e3f]">{item.name} {!item.is_active && <span className="text-[10px] bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded ml-2">NON-AKTIF</span>}</p>
                                 <p className="text-xs text-slate-500 font-mono tracking-wider">{item.nip}</p>
                             </div>
                         </div>
                         <div className="flex items-center gap-2">
                            {/* Toggle Switch Button */}
                            <button 
                                type="button" 
                                onClick={() => toggleNipStatus(item.id, item.is_active)}
                                title={item.is_active ? "Non-aktifkan User" : "Aktifkan User"}
                                className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${item.is_active ? 'bg-green-500' : 'bg-slate-300'}`}
                            >
                                <div className={`bg-white w-3 h-3 rounded-full shadow-md transform transition-transform duration-300 ${item.is_active ? 'translate-x-5' : 'translate-x-0'}`}></div>
                            </button>

                            <button type="button" onClick={() => confirmDelete('nip', item.id, `Hapus NIP ${item.nip} (${item.name})?`)} className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded transition-colors cursor-pointer relative z-10"><Trash2 size={16} /></button>
                         </div>
                       </div>
                   )))}
                 </div>
               </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><MessageSquare size={18} className="text-blue-600" /> Manage Custom Questions</h3>
                <div className="bg-slate-50 p-4 rounded-lg mb-4 border border-slate-200">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
                        <div className="md:col-span-2"><label className="block text-xs font-bold text-slate-500 mb-1">Pertanyaan</label><input className="w-full px-3 py-2 border rounded-lg" placeholder="Tulis pertanyaan..." value={newQuestionText} onChange={(e) => setNewQuestionText(e.target.value)} /></div>
                        <div><label className="block text-xs font-bold text-slate-500 mb-1">Tipe Kuisioner</label><select className="w-full px-3 py-2 border rounded-lg" value={newQuestionType} onChange={(e) => setNewQuestionType(e.target.value as QuestionType)}><option value="text">Essay / Teks</option><option value="likert">Skala Likert (1-5)</option><option value="multiple_choice">Pilihan Ganda</option><option value="rating">Rating (Bintang)</option></select></div>
                        <div className="flex items-end"><button onClick={handleAddQuestion} className="w-full bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 h-[42px]">Tambah</button></div>
                    </div>
                    {newQuestionType === 'multiple_choice' && (<div className="animate-fadeIn mt-3 bg-blue-50 p-3 rounded-lg border border-blue-100"><label className="block text-xs font-bold text-slate-700 mb-1">Opsi Jawaban (Pisahkan dengan koma)</label><input className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-blue-500" placeholder="Contoh: Sangat Baik, Cukup, Kurang" value={newQuestionOptions} onChange={(e) => setNewQuestionOptions(e.target.value)} /><p className="text-xs text-slate-600 mt-1 font-medium">Masukkan pilihan jawaban dipisahkan dengan tanda koma.</p></div>)}
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {monevQuestions.length === 0 ? (<div className="text-sm text-slate-400 italic text-center py-4">Belum ada pertanyaan kustom.</div>) : (monevQuestions.map((q) => (
                        <div key={q.id} className="bg-white p-4 rounded-lg border border-slate-100 flex justify-between items-start gap-3 shadow-sm hover:shadow-md transition-shadow">
                            <div>
                                <div className="flex items-center gap-2 mb-1"><span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${q.type === 'likert' ? 'bg-purple-100 text-purple-700' : q.type === 'multiple_choice' ? 'bg-orange-100 text-orange-700' : q.type === 'rating' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>{q.type === 'likert' ? 'Likert Scale' : q.type === 'multiple_choice' ? 'Pilihan Ganda' : q.type === 'rating' ? 'Rating' : 'Essay'}</span></div>
                                <span className="text-sm font-medium text-slate-800">{q.text}</span>
                                {q.options && q.options.length > 0 && (<div className="mt-2 flex flex-wrap gap-1">{q.options.map((opt, i) => (<span key={i} className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded border border-slate-200">{opt}</span>))}</div>)}
                            </div>
                            <button 
                                type="button" 
                                onClick={(e) => { 
                                    e.stopPropagation(); 
                                    e.preventDefault();
                                    confirmDelete('question', q.id, "Hapus pertanyaan ini?");
                                }} 
                                className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors flex-shrink-0 cursor-pointer relative z-10"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    )))}
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-bold text-slate-800">Participant Submissions</h3><div className="text-sm text-slate-500">Total: {monevSubmissions.length}</div></div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name/NIP</th><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Faculty</th><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Rating</th><th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Action</th></tr></thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {monevSubmissions.length === 0 ? (<tr><td colSpan={6} className="px-6 py-4 text-center text-sm text-slate-500">No submissions yet.</td></tr>) : (monevSubmissions.map((sub) => (
                        <tr key={sub.id}><td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(sub.date).toLocaleDateString()}</td><td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{sub.name} <br/><span className="text-xs text-slate-400 font-normal">NIP: {sub.nip}</span></td><td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{sub.faculty}</td><td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{sub.category}</td><td className="px-6 py-4 whitespace-nowrap text-sm text-amber-500 font-bold">{sub.rating} ★</td><td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"><button type="button" onClick={() => confirmDelete('submission', sub.id!, "Hapus laporan monev ini?")} className="text-red-600 hover:text-red-900 cursor-pointer relative z-10">Delete</button></td></tr>
                    )))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
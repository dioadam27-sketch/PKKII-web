
import React, { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { Lock, LogOut, Plus, Trash2, Layout, Grid, ClipboardList, PlayCircle, ArrowLeft, Users, ShieldCheck, MessageSquare, List, BarChart3, TrendingUp, PieChart, CheckSquare, Download, Upload, FileSpreadsheet, Globe, Image as ImageIcon, Pencil, X, Link as LinkIcon, Quote, MonitorPlay } from 'lucide-react';
import { AppItem, LandingSection, QuestionType } from '../types';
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
    monevCategories, 
    monevQuestions, addMonevQuestion, removeMonevQuestion,
    monevSubmissions, addMonevSubmission, removeMonevSubmission,
    allowedNips, addAllowedNip, importAllowedNips, removeAllowedNip,
    landingContent, addLandingSection, updateLandingSection, removeLandingSection,
    addHeroSlide, removeHeroSlide,
    addGalleryItem, removeGalleryItem
  } = useData();

  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'landing' | 'apps' | 'monev'>('landing');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sectionFormRef = useRef<HTMLDivElement>(null); // Ref for scrolling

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

  // --- STATISTICS CALCULATION ---
  const stats = useMemo(() => {
    const total = monevSubmissions.length;
    const avgRating = total > 0 
      ? (monevSubmissions.reduce((acc, curr) => acc + curr.rating, 0) / total).toFixed(1) 
      : '0.0';
    
    // Satisfaction Rate (Rating 4 & 5)
    const satisfiedCount = monevSubmissions.filter(s => s.rating >= 4).length;
    const satisfactionRate = total > 0 ? ((satisfiedCount / total) * 100).toFixed(0) : '0';

    return { total, avgRating, satisfactionRate };
  }, [monevSubmissions]);

  // --- CHART DATA PREPARATION ---
  const chartData = useMemo(() => {
    // 1. Rating Distribution
    const ratings = [0, 0, 0, 0, 0];
    monevSubmissions.forEach(s => {
      if (s.rating >= 1 && s.rating <= 5) ratings[s.rating - 1]++;
    });
    const ratingDist = ratings.map((count, i) => ({ name: `${i + 1} Star`, count }));

    // 2. Faculty Participation (Top 5)
    const facultyCount: Record<string, number> = {};
    monevSubmissions.forEach(s => {
      const fac = s.faculty || 'Unspecified';
      facultyCount[fac] = (facultyCount[fac] || 0) + 1;
    });
    
    // Sort and take top 5, group others
    const sortedFaculties = Object.entries(facultyCount)
      .sort((a, b) => b[1] - a[1]);
    
    const topFaculties = sortedFaculties.slice(0, 5).map(([name, value]) => ({ name: name.substring(0, 15) + (name.length>15 ? '...' : ''), value }));
    
    // 3. Category Distribution
    const categoryCount: Record<string, number> = {};
    monevSubmissions.forEach(s => {
      categoryCount[s.category] = (categoryCount[s.category] || 0) + 1;
    });
    const categoryDist = Object.entries(categoryCount).map(([name, value]) => ({ name, value }));

    // 4. Multiple Choice Questions Analysis
    const multipleChoiceStats = monevQuestions
      .filter(q => q.type === 'multiple_choice')
      .map(q => {
        const counts: Record<string, number> = {};
        
        // Initialize all options with 0
        q.options?.forEach(opt => {
            counts[opt] = 0;
        });

        // Count answers from submissions
        monevSubmissions.forEach(sub => {
            if (sub.answers) {
                const answerItem = sub.answers.find(a => a.questionId === q.id);
                if (answerItem && answerItem.answer) {
                    if (counts[answerItem.answer] !== undefined) {
                        counts[answerItem.answer]++;
                    }
                }
            }
        });

        const data = Object.entries(counts).map(([name, value]) => ({ 
            name: name.length > 20 ? name.substring(0, 20) + '...' : name, 
            fullName: name,
            value 
        }));

        return {
            id: q.id,
            questionText: q.text,
            data
        };
      });

    return { ratingDist, topFaculties, categoryDist, multipleChoiceStats };
  }, [monevSubmissions, monevQuestions]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];
  const MC_COLORS = ['#6366f1', '#8b5cf6', '#d946ef', '#ec4899', '#f43f5e'];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(password)) {
      setError('');
    } else {
      setError('Password salah!');
    }
  };

  // --- HELPER: Convert YouTube URL to Embed ---
  const getEmbedUrl = (url: string | undefined) => {
    if (!url) return '';
    if (url.includes('/embed/')) return url;
    
    // Regex matches common YouTube formats
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);

    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}`;
    }
    return url;
  };

  const handleEditApp = (app: AppItem) => {
    setEditingAppId(app.id);
    setNewApp({
      title: app.title,
      description: app.description,
      status: app.status,
      iconBgColor: app.iconBgColor,
      link: app.link,
      logoUrl: app.logoUrl
    });
  };

  const handleCancelEdit = () => {
    setEditingAppId(null);
    setNewApp({ 
      title: '', 
      description: '', 
      status: 'ACTIVE', 
      iconBgColor: 'bg-blue-500', 
      link: '', 
      logoUrl: '' 
    });
  };

  const handleAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newApp.title && newApp.description) {
      const action = editingAppId ? "mengupdate" : "menambahkan";
      
      if(window.confirm(`Apakah Anda yakin ingin ${action} aplikasi ini?`)) {
          const appData: AppItem = {
            id: editingAppId || '',
            title: newApp.title!,
            description: newApp.description!,
            iconName: 'LayoutDashboard', // Default or preserve existing
            link: newApp.link || '#', 
            logoUrl: newApp.logoUrl || '',
            status: newApp.status as any,
            iconBgColor: newApp.iconBgColor || 'bg-blue-500'
          };

          if (editingAppId) {
            updateApp(appData);
          } else {
            addApp(appData);
          }

          // Reset Form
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
    const data = allowedNips.map(n => ({
        "NIP": n.nip,
        "Nama Lengkap": n.name
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Daftar NIP");
    XLSX.writeFile(workbook, "daftar_nip_terverifikasi.xlsx");
  };

  const handleImportClick = () => {
    if (fileInputRef.current) {
        fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = event.target?.result;
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(sheet);
                
                const newNips: { nip: string; name: string }[] = [];
                
                jsonData.forEach((row: any) => {
                    const keys = Object.keys(row);
                    const nipKey = keys.find(k => k.toLowerCase() === 'nip');
                    const nameKey = keys.find(k => k.toLowerCase().includes('nama') || k.toLowerCase() === 'name');

                    if (nipKey && nameKey) {
                         const nipVal = String(row[nipKey]).trim();
                         const nameVal = String(row[nameKey]).trim();
                         if(nipVal && nameVal) {
                             newNips.push({ nip: nipVal, name: nameVal });
                         }
                    }
                });

                if (newNips.length > 0) {
                    importAllowedNips(newNips);
                    alert(`Berhasil mengimpor ${newNips.length} data NIP dari Excel.`);
                } else {
                    alert('Tidak ada data valid ditemukan. Pastikan file Excel memiliki kolom "NIP" dan "Nama".');
                }
            } catch (err) {
                console.error(err);
                alert('Gagal membaca file Excel. Pastikan file tidak rusak dan berformat .xlsx');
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
      variant: section.variant,
      videoUrl: section.videoUrl || '',
      videoUrl2: section.videoUrl2 || '',
      videoUrl3: section.videoUrl3 || '',
      linkUrl: section.linkUrl || '',
      linkText: section.linkText || '',
      isVisible: section.isVisible
    });
    // Scroll to form to make the publish button visible
    setTimeout(() => {
       sectionFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handleCancelSectionEdit = () => {
    setEditingSectionId(null);
    setNewSection({ 
      title: '', 
      subtitle: '', 
      content: '', 
      variant: 'default', 
      videoUrl: '', 
      videoUrl2: '', 
      videoUrl3: '', 
      linkUrl: '', 
      linkText: '',
      isVisible: true 
    });
  };

  const handleSectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSection.title && newSection.content) {
      
      // Process URLs to be Embed format
      const processedVideoUrl = getEmbedUrl(newSection.videoUrl);
      const processedVideoUrl2 = getEmbedUrl(newSection.videoUrl2);
      const processedVideoUrl3 = getEmbedUrl(newSection.videoUrl3);

      if (editingSectionId) {
        // UPDATE
        updateLandingSection({
            id: editingSectionId,
            title: newSection.title!,
            subtitle: newSection.subtitle,
            content: newSection.content!,
            variant: newSection.variant as any,
            videoUrl: processedVideoUrl,
            videoUrl2: processedVideoUrl2,
            videoUrl3: processedVideoUrl3,
            linkUrl: newSection.linkUrl,
            linkText: newSection.linkText,
            isVisible: true
        });
      } else {
        // CREATE
        addLandingSection({
          id: 0,
          title: newSection.title!,
          subtitle: newSection.subtitle,
          content: newSection.content!,
          variant: newSection.variant as any,
          videoUrl: processedVideoUrl,
          videoUrl2: processedVideoUrl2,
          videoUrl3: processedVideoUrl3,
          linkUrl: newSection.linkUrl,
          linkText: newSection.linkText,
          isVisible: true
        });
      }
      handleCancelSectionEdit();
    }
  };

  // Handlers for Slide
  const handleAddSlide = (e: React.FormEvent) => {
      e.preventDefault();
      if(newSlide.imageUrl) {
          addHeroSlide(newSlide);
          setNewSlide({ imageUrl: '', title: '' });
      }
  };

  // Handlers for Gallery
  const handleAddGallery = (e: React.FormEvent) => {
      e.preventDefault();
      if(newGalleryItem.imageUrl) {
          addGalleryItem(newGalleryItem);
          setNewGalleryItem({ imageUrl: '', caption: '' });
      }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-100 p-4 rounded-full">
              <Lock className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">Admin Login</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Enter password..."
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
              Masuk
            </button>
          </form>
          
          <div className="mt-6 text-center border-t border-slate-100 pt-4">
            <button 
              onClick={() => navigate('/')}
              className="text-slate-500 hover:text-blue-600 text-sm font-medium flex items-center justify-center gap-2 transition-colors mx-auto"
            >
              <ArrowLeft size={16} /> Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <nav className="bg-[#0a1e3f] text-white px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-lg">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-amber-400" />
          <h1 className="text-xl font-bold">Admin Panel</h1>
        </div>
        <button onClick={logout} className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors">
          <LogOut size={16} /> Logout
        </button>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('landing')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'landing' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
          >
            <Layout size={18} /> Landing Page
          </button>
          <button
            onClick={() => setActiveTab('apps')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'apps' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
          >
            <Grid size={18} /> Web Apps
          </button>
          <button
            onClick={() => setActiveTab('monev')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'monev' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
          >
            <ClipboardList size={18} /> Monev
          </button>
        </div>

        {/* LANDING PAGE CONTENT */}
        {activeTab === 'landing' && (
          <div className="space-y-8 animate-fade-in-up">
             
             {/* 1. HERO SLIDER MANAGEMENT */}
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <MonitorPlay size={20} className="text-purple-600" />
                    Hero Slider Images
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {landingContent.slides && landingContent.slides.map((slide) => (
                        <div key={slide.id} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-video">
                            <img src={slide.imageUrl} alt={slide.title} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <button 
                                    onClick={() => {
                                        if(window.confirm("Hapus slide ini?")) removeHeroSlide(slide.id)
                                    }}
                                    className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-2 text-white text-xs truncate">
                                {slide.title || 'No Title'}
                            </div>
                        </div>
                    ))}
                    
                    {/* Add Slide Card */}
                    <form onSubmit={handleAddSlide} className="border-2 border-dashed border-slate-300 rounded-lg p-4 flex flex-col justify-center gap-2 hover:border-blue-400 transition-colors bg-slate-50">
                        <input 
                            className="w-full px-2 py-1 text-sm border rounded"
                            placeholder="Image URL..."
                            value={newSlide.imageUrl}
                            onChange={(e) => setNewSlide({...newSlide, imageUrl: e.target.value})}
                            required
                        />
                        <input 
                            className="w-full px-2 py-1 text-sm border rounded"
                            placeholder="Title (Optional)"
                            value={newSlide.title}
                            onChange={(e) => setNewSlide({...newSlide, title: e.target.value})}
                        />
                        <button type="submit" className="bg-blue-600 text-white text-sm font-bold py-1.5 rounded hover:bg-blue-700">
                            Add Slide
                        </button>
                    </form>
                </div>
             </div>

             {/* 2. GALLERY MANAGEMENT */}
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <ImageIcon size={20} className="text-pink-600" />
                    Gallery Images
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    {landingContent.gallery && landingContent.gallery.map((item) => (
                        <div key={item.id} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-square">
                            <img src={item.imageUrl} alt={item.caption} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <button 
                                    onClick={() => {
                                        if(window.confirm("Hapus gambar galeri ini?")) removeGalleryItem(item.id)
                                    }}
                                    className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            {item.caption && (
                                <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1 text-white text-[10px] truncate text-center">
                                    {item.caption}
                                </div>
                            )}
                        </div>
                    ))}
                    
                    {/* Add Gallery Card */}
                    <form onSubmit={handleAddGallery} className="border-2 border-dashed border-slate-300 rounded-lg p-3 flex flex-col justify-center gap-2 hover:border-blue-400 transition-colors bg-slate-50 aspect-square">
                        <div className="text-center text-xs text-slate-500 font-bold mb-1">Add New</div>
                        <input 
                            className="w-full px-2 py-1 text-xs border rounded"
                            placeholder="Image URL..."
                            value={newGalleryItem.imageUrl}
                            onChange={(e) => setNewGalleryItem({...newGalleryItem, imageUrl: e.target.value})}
                            required
                        />
                        <input 
                            className="w-full px-2 py-1 text-xs border rounded"
                            placeholder="Caption..."
                            value={newGalleryItem.caption}
                            onChange={(e) => setNewGalleryItem({...newGalleryItem, caption: e.target.value})}
                        />
                        <button type="submit" className="bg-pink-600 text-white text-xs font-bold py-1.5 rounded hover:bg-pink-700">
                            Add
                        </button>
                    </form>
                </div>
             </div>

             {/* 3. LANDING SECTIONS (Existing) */}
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
                       <div className="flex flex-wrap gap-2 mt-1">
                          {section.videoUrl && <div className="flex items-center gap-1 text-xs text-amber-600"><PlayCircle size={12} /> V1</div>}
                          {section.videoUrl2 && <div className="flex items-center gap-1 text-xs text-amber-600"><PlayCircle size={12} /> V2</div>}
                          {section.videoUrl3 && <div className="flex items-center gap-1 text-xs text-amber-600"><PlayCircle size={12} /> V3</div>}
                          {section.linkUrl && <div className="flex items-center gap-1 text-xs text-blue-600"><LinkIcon size={12} /> Link</div>}
                       </div>
                     </div>
                     <div className="flex gap-2">
                        <button 
                            onClick={() => handleEditSection(section)}
                            className="text-blue-500 hover:bg-blue-50 p-2 rounded-full transition-colors"
                            title="Edit"
                        >
                            <Pencil size={18} />
                        </button>
                        <button 
                            onClick={() => {
                                if(window.confirm("Apakah Anda yakin ingin menghapus section ini?")) {
                                    removeLandingSection(section.id)
                                }
                            }} 
                            className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors"
                            title="Delete"
                        >
                            <Trash2 size={18} />
                        </button>
                     </div>
                   </div>
                 ))}
               </div>
             </div>

             {/* Add/Edit Section Form */}
             <div ref={sectionFormRef} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
               <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                 {editingSectionId ? <Pencil size={20} className="text-blue-600" /> : <Plus size={20} className="text-green-600" />}
                 {editingSectionId ? 'Edit Section' : 'Add New Section'}
               </h3>
               <form onSubmit={handleSectionSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="col-span-2 md:col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                   <input
                     className="w-full px-3 py-2 border rounded-lg"
                     value={newSection.title}
                     onChange={(e) => setNewSection({...newSection, title: e.target.value})}
                     placeholder="Section Title"
                     required
                   />
                 </div>
                 <div className="col-span-2 md:col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                       <Quote size={14} /> Subtitle (Optional)
                   </label>
                   <input
                     className="w-full px-3 py-2 border rounded-lg"
                     value={newSection.subtitle}
                     onChange={(e) => setNewSection({...newSection, subtitle: e.target.value})}
                     placeholder="Small subtitle..."
                   />
                 </div>

                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Variant</label>
                   <select 
                      className="w-full px-3 py-2 border rounded-lg"
                      value={newSection.variant}
                      onChange={(e) => setNewSection({...newSection, variant: e.target.value as any})}
                   >
                     <option value="default">Default</option>
                     <option value="split">Split</option>
                     <option value="accent">Accent</option>
                   </select>
                 </div>
                 
                 {/* Video URLs inputs */}
                 <div className="col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Video Embed URL 1</label>
                      <input
                        className="w-full px-3 py-2 border rounded-lg"
                        value={newSection.videoUrl || ''}
                        onChange={(e) => setNewSection({...newSection, videoUrl: e.target.value})}
                        placeholder="Paste YouTube Link Here..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Video Embed URL 2</label>
                      <input
                        className="w-full px-3 py-2 border rounded-lg"
                        value={newSection.videoUrl2 || ''}
                        onChange={(e) => setNewSection({...newSection, videoUrl2: e.target.value})}
                        placeholder="Paste YouTube Link Here..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Video Embed URL 3</label>
                      <input
                        className="w-full px-3 py-2 border rounded-lg"
                        value={newSection.videoUrl3 || ''}
                        onChange={(e) => setNewSection({...newSection, videoUrl3: e.target.value})}
                        placeholder="Paste YouTube Link Here..."
                      />
                    </div>
                 </div>
                
                 {/* Link Fields */}
                 <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                            <LinkIcon size={14} /> Link URL (Optional)
                        </label>
                        <input
                            className="w-full px-3 py-2 border rounded-lg"
                            value={newSection.linkUrl || ''}
                            onChange={(e) => setNewSection({...newSection, linkUrl: e.target.value})}
                            placeholder="https://..."
                        />
                     </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Link Button Text</label>
                        <input
                            className="w-full px-3 py-2 border rounded-lg"
                            value={newSection.linkText || ''}
                            onChange={(e) => setNewSection({...newSection, linkText: e.target.value})}
                            placeholder="e.g. Learn More"
                        />
                     </div>
                 </div>

                 <div className="col-span-2">
                   <label className="block text-sm font-medium text-slate-700 mb-1">Content</label>
                   <textarea
                     className="w-full px-3 py-2 border rounded-lg"
                     rows={5}
                     value={newSection.content}
                     onChange={(e) => setNewSection({...newSection, content: e.target.value})}
                     placeholder="Section content..."
                     required
                   />
                 </div>
                 
                 <div className="col-span-2 flex gap-3">
                    <button type="submit" className={`flex-1 ${editingSectionId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'} text-white font-bold py-3 rounded-lg transition-colors shadow-md`}>
                        {editingSectionId ? 'Publish Changes (Update)' : 'Add Section'}
                    </button>
                    {editingSectionId && (
                        <button 
                            type="button" 
                            onClick={handleCancelSectionEdit}
                            className="px-6 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors"
                        >
                            Cancel
                        </button>
                    )}
                 </div>
               </form>
             </div>
          </div>
        )}

        {/* WEB APPS & MONEV CONTENT - (Rest remains the same) */}
        {activeTab === 'apps' && (
          <div className="grid lg:grid-cols-2 gap-8 animate-fade-in-up">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Manage Applications</h3>
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {apps.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-3">
                      {/* Thumbnail Preview */}
                      {app.logoUrl ? (
                          <img src={app.logoUrl} alt="logo" className="w-10 h-10 object-contain rounded bg-slate-100" />
                      ) : (
                          <div className={`w-10 h-10 rounded flex items-center justify-center text-white ${app.iconBgColor}`}>
                             <Layout size={20} />
                          </div>
                      )}
                      <div>
                        <h4 className="font-bold text-[#0a1e3f]">{app.title}</h4>
                        <p className="text-xs text-slate-500 line-clamp-1">{app.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded">{app.status}</span>
                            <a href={app.link} target="_blank" rel="noreferrer" className="text-[10px] text-blue-500 hover:underline truncate max-w-[150px]">{app.link}</a>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button 
                          onClick={() => handleEditApp(app)} 
                          className="text-blue-500 hover:bg-blue-50 p-2 rounded-full transition-colors"
                          title="Edit"
                      >
                        <Pencil size={18} />
                      </button>
                      <button 
                          onClick={() => {
                              if(window.confirm("Apakah Anda yakin ingin menghapus aplikasi ini?")) {
                                  removeApp(app.id)
                              }
                          }} 
                          className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors"
                          title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                {editingAppId ? <Pencil size={20} className="text-blue-600" /> : <Plus size={20} className="text-green-600" />} 
                {editingAppId ? 'Edit Application' : 'Add Application'}
              </h3>
              
              <form onSubmit={handleAppSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">App Title</label>
                  <input
                    className="w-full px-3 py-2 border rounded-lg"
                    value={newApp.title}
                    onChange={(e) => setNewApp({...newApp, title: e.target.value})}
                    placeholder="e.g., New System"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <input
                    className="w-full px-3 py-2 border rounded-lg"
                    value={newApp.description}
                    onChange={(e) => setNewApp({...newApp, description: e.target.value})}
                    placeholder="Short description..."
                  />
                </div>
                
                {/* NEW FIELDS: URL & LOGO */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                     <Globe size={14} /> Application URL (Link)
                  </label>
                  <input
                    className="w-full px-3 py-2 border rounded-lg"
                    value={newApp.link}
                    onChange={(e) => setNewApp({...newApp, link: e.target.value})}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                     <ImageIcon size={14} /> Logo URL (Image Link)
                  </label>
                  <input
                    className="w-full px-3 py-2 border rounded-lg"
                    value={newApp.logoUrl}
                    onChange={(e) => setNewApp({...newApp, logoUrl: e.target.value})}
                    placeholder="https://example.com/logo.png"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Leave empty to use default icon.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                    <select
                      className="w-full px-3 py-2 border rounded-lg"
                      value={newApp.status}
                      onChange={(e) => setNewApp({...newApp, status: e.target.value as any})}
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="BETA">BETA</option>
                      <option value="MAINTENANCE">MAINTENANCE</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Color Theme (Fallback)</label>
                    <select
                      className="w-full px-3 py-2 border rounded-lg"
                      value={newApp.iconBgColor}
                      onChange={(e) => setNewApp({...newApp, iconBgColor: e.target.value})}
                    >
                      <option value="bg-blue-600">Blue</option>
                      <option value="bg-emerald-500">Emerald</option>
                      <option value="bg-orange-500">Orange</option>
                      <option value="bg-purple-600">Purple</option>
                      <option value="bg-red-500">Red</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button type="submit" className={`flex-1 ${editingAppId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'} text-white font-bold py-2 rounded-lg transition-colors`}>
                    {editingAppId ? 'Update Application' : 'Add Application'}
                  </button>
                  
                  {editingAppId && (
                    <button 
                      type="button" 
                      onClick={handleCancelEdit}
                      className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 font-bold transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MONEV CONTENT - (No Changes, Code truncated for brevity as it's same as previous) */}
        {activeTab === 'monev' && (
          <div className="space-y-8 animate-fade-in-up">
            
            {/* --- DASHBOARD STATISTICS & VISUALIZATION --- */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500 mb-1">Total Responden</p>
                        <h3 className="text-3xl font-bold text-[#0a1e3f]">{stats.total}</h3>
                    </div>
                    <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                        <Users size={24} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500 mb-1">Rata-rata Rating</p>
                        <h3 className="text-3xl font-bold text-[#0a1e3f]">{stats.avgRating} <span className="text-sm font-normal text-slate-400">/ 5.0</span></h3>
                    </div>
                    <div className="bg-amber-100 p-3 rounded-full text-amber-500">
                        <TrendingUp size={24} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500 mb-1">Tingkat Kepuasan</p>
                        <h3 className="text-3xl font-bold text-[#0a1e3f]">{stats.satisfactionRate}%</h3>
                    </div>
                    <div className="bg-green-100 p-3 rounded-full text-green-600">
                        <PieChart size={24} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Bar Chart: Rating Distribution */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-80">
                    <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <BarChart3 size={18} className="text-blue-600" />
                        Distribusi Rating
                    </h4>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData.ratingDist}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} tick={{ fill: '#64748b' }} />
                            <YAxis axisLine={false} tickLine={false} fontSize={12} tick={{ fill: '#64748b' }} allowDecimals={false} />
                            <RechartsTooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Bar Chart: Top Faculties (Vertical layout for names) */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-80">
                     <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <BarChart3 size={18} className="text-emerald-600" />
                        Partisipasi Fakultas (Top 5)
                    </h4>
                    {chartData.topFaculties.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={chartData.topFaculties} margin={{ left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} fontSize={10} tick={{ fill: '#475569' }} />
                                <RechartsTooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full flex items-center justify-center text-slate-400 text-sm">Belum ada data.</div>
                    )}
                </div>

                {/* Pie Chart: Category Distribution */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-80">
                    <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <PieChart size={18} className="text-purple-600" />
                        Distribusi Kategori
                    </h4>
                    {chartData.categoryDist.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <RechartsPieChart>
                            <Pie
                                data={chartData.categoryDist}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {chartData.categoryDist.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" />
                        </RechartsPieChart>
                    </ResponsiveContainer>
                    ) : (
                        <div className="h-full flex items-center justify-center text-slate-400 text-sm">Belum ada data.</div>
                    )}
                </div>
            </div>

             {/* Multiple Choice Analysis Charts (NEW) */}
             {chartData.multipleChoiceStats.length > 0 && (
                <div className="mt-8">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2 border-b border-slate-200 pb-2">
                        <CheckSquare className="text-indigo-600" />
                        Analisis Detail (Pilihan Ganda)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {chartData.multipleChoiceStats.map((stat, idx) => (
                            <div key={stat.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-80">
                                <h4 className="text-sm font-bold text-slate-700 mb-4 line-clamp-2" title={stat.questionText}>
                                    {stat.questionText}
                                </h4>
                                {stat.data.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart layout="vertical" data={stat.data} margin={{ left: 10, right: 30 }}>
                                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                                            <XAxis type="number" hide />
                                            <YAxis 
                                                dataKey="name" 
                                                type="category" 
                                                width={120} 
                                                axisLine={false} 
                                                tickLine={false} 
                                                fontSize={11} 
                                                tick={{ fill: '#475569' }} 
                                            />
                                            <RechartsTooltip 
                                                cursor={{ fill: '#f8fafc' }} 
                                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                formatter={(value: any, name: any, props: any) => [value, props.payload.fullName]}
                                            />
                                            <Bar dataKey="value" fill={MC_COLORS[idx % MC_COLORS.length]} radius={[0, 4, 4, 0]} barSize={20} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-slate-400 text-sm">Belum ada data respons.</div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Manage Allowed NIPs (Verification) */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
               <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <ShieldCheck className="text-blue-600" />
                        Daftar NIP Terverifikasi (Akses Kuisioner)
                    </h3>
                    <div className="flex gap-2">
                        <button 
                            onClick={handleExportNip}
                            className="flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded hover:bg-blue-100 transition-colors"
                        >
                            <FileSpreadsheet size={14} /> Export Excel
                        </button>
                        <button 
                            onClick={handleImportClick}
                            className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded hover:bg-emerald-100 transition-colors"
                        >
                            <FileSpreadsheet size={14} /> Import Excel
                        </button>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            accept=".xlsx, .xls" 
                            className="hidden" 
                        />
                    </div>
               </div>
               
               <form onSubmit={handleAddAllowedNip} className="flex flex-col md:flex-row gap-4 mb-6 bg-blue-50 p-4 rounded-lg">
                 <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-500 mb-1">NIP</label>
                    <input 
                        className="w-full px-3 py-2 border rounded-lg"
                        placeholder="Contoh: 19850101..."
                        value={newAllowedNip.nip}
                        onChange={(e) => setNewAllowedNip({...newAllowedNip, nip: e.target.value})}
                        required
                    />
                 </div>
                 <div className="flex-[2]">
                    <label className="block text-xs font-bold text-slate-500 mb-1">Nama Lengkap</label>
                    <input 
                        className="w-full px-3 py-2 border rounded-lg"
                        placeholder="Nama Pegawai / Dosen"
                        value={newAllowedNip.name}
                        onChange={(e) => setNewAllowedNip({...newAllowedNip, name: e.target.value})}
                        required
                    />
                 </div>
                 <div className="flex items-end">
                    <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 h-[42px]">
                      Tambah Akses
                    </button>
                 </div>
               </form>

               <div className="border border-slate-200 rounded-lg overflow-hidden">
                 <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
                    <span className="text-sm font-bold text-slate-600">Daftar Pegawai Terdaftar ({allowedNips.length})</span>
                 </div>
                 <div className="max-h-60 overflow-y-auto p-2 grid gap-2">
                   {allowedNips.length === 0 ? (
                      <div className="text-center text-slate-400 py-4 text-sm">Belum ada data NIP terdaftar.</div>
                   ) : (
                     allowedNips.map((item) => (
                       <div key={item.id} className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded hover:bg-slate-50 transition-colors">
                         <div className="flex items-center gap-3">
                           <div className="bg-blue-100 p-2 rounded-full">
                              <Users size={16} className="text-blue-600" />
                           </div>
                           <div>
                             <p className="font-bold text-sm text-[#0a1e3f]">{item.name}</p>
                             <p className="text-xs text-slate-500 font-mono tracking-wider">{item.nip}</p>
                           </div>
                         </div>
                         <button 
                            onClick={() => {
                                if(window.confirm("Apakah Anda yakin ingin menghapus akses NIP ini?")) {
                                    removeAllowedNip(item.id)
                                }
                            }} 
                            className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded transition-colors"
                         >
                           <Trash2 size={16} />
                         </button>
                       </div>
                     ))
                   )}
                 </div>
               </div>
            </div>

            {/* Manage Custom Questions (NEW) - Now Full Width */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <MessageSquare size={18} className="text-blue-600" />
                  Manage Custom Questions
                </h3>
                <div className="bg-slate-50 p-4 rounded-lg mb-4 border border-slate-200">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-500 mb-1">Pertanyaan</label>
                            <input 
                                className="w-full px-3 py-2 border rounded-lg"
                                placeholder="Tulis pertanyaan..."
                                value={newQuestionText}
                                onChange={(e) => setNewQuestionText(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">Tipe Kuisioner</label>
                            <select 
                                className="w-full px-3 py-2 border rounded-lg"
                                value={newQuestionType}
                                onChange={(e) => setNewQuestionType(e.target.value as QuestionType)}
                            >
                                <option value="text">Essay / Teks</option>
                                <option value="likert">Skala Likert (1-5)</option>
                                <option value="multiple_choice">Pilihan Ganda</option>
                                <option value="rating">Rating (Bintang)</option>
                            </select>
                        </div>
                        <div className="flex items-end">
                            <button onClick={handleAddQuestion} className="w-full bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 h-[42px]">
                                Tambah
                            </button>
                        </div>
                    </div>
                    {newQuestionType === 'multiple_choice' && (
                        <div className="animate-fadeIn mt-3 bg-blue-50 p-3 rounded-lg border border-blue-100">
                             <label className="block text-xs font-bold text-slate-700 mb-1">Opsi Jawaban (Pisahkan dengan koma)</label>
                             <input 
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-blue-500"
                                placeholder="Contoh: Sangat Baik, Cukup, Kurang"
                                value={newQuestionOptions}
                                onChange={(e) => setNewQuestionOptions(e.target.value)}
                            />
                            <p className="text-xs text-slate-600 mt-1 font-medium">Masukkan pilihan jawaban dipisahkan dengan tanda koma.</p>
                        </div>
                    )}
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {monevQuestions.length === 0 ? (
                        <div className="text-sm text-slate-400 italic text-center py-4">Belum ada pertanyaan kustom.</div>
                    ) : (
                        monevQuestions.map((q) => (
                        <div key={q.id} className="bg-white p-4 rounded-lg border border-slate-100 flex justify-between items-start gap-3 shadow-sm hover:shadow-md transition-shadow">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                                        q.type === 'likert' ? 'bg-purple-100 text-purple-700' :
                                        q.type === 'multiple_choice' ? 'bg-orange-100 text-orange-700' :
                                        q.type === 'rating' ? 'bg-yellow-100 text-yellow-700' :
                                        'bg-blue-100 text-blue-700'
                                    }`}>
                                        {q.type === 'likert' ? 'Likert Scale' : q.type === 'multiple_choice' ? 'Pilihan Ganda' : q.type === 'rating' ? 'Rating' : 'Essay'}
                                    </span>
                                </div>
                                <span className="text-sm font-medium text-slate-800">{q.text}</span>
                                {q.options && q.options.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-1">
                                        {q.options.map((opt, i) => (
                                            <span key={i} className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded border border-slate-200">{opt}</span>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <button 
                                onClick={() => {
                                    if(window.confirm("Apakah Anda yakin ingin menghapus pertanyaan ini? Data jawaban terkait akan hilang.")) {
                                        removeMonevQuestion(q.id)
                                    }
                                }} 
                                className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors flex-shrink-0"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                        ))
                    )}
                </div>
            </div>

            {/* Manage Submissions (Peserta) */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-bold text-slate-800">Participant Submissions</h3>
                 <div className="text-sm text-slate-500">Total: {monevSubmissions.length}</div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name/NIP</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Faculty</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Rating</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {monevSubmissions.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-4 text-center text-sm text-slate-500">No submissions yet.</td>
                      </tr>
                    ) : (
                      monevSubmissions.map((sub) => (
                        <tr key={sub.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                            {new Date(sub.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                            {sub.name} <br/>
                            <span className="text-xs text-slate-400 font-normal">NIP: {sub.nip}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{sub.faculty}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{sub.category}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-500 font-bold">
                            {sub.rating} ★
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button 
                                onClick={() => {
                                    if(window.confirm("Apakah Anda yakin ingin menghapus data laporan ini?")) {
                                        removeMonevSubmission(sub.id!)
                                    }
                                }} 
                                className="text-red-600 hover:text-red-900"
                            >
                                Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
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

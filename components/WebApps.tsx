import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { 
  LayoutDashboard, 
  BookOpen, 
  LifeBuoy, 
  Building2, 
  Archive, 
  Calendar, 
  LogOut, 
  Search, 
  ArrowRight
} from 'lucide-react';

// Map string names to Lucide components
const IconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  BookOpen,
  LifeBuoy,
  Building2,
  Archive,
  Calendar
};

interface AppCardProps {
  title: string;
  description: string;
  iconName: string;
  iconBgColor: string;
  status: 'ACTIVE' | 'BETA' | 'MAINTENANCE';
  link: string;
  logoUrl?: string; // New Prop
  onClick?: () => void;
}

const AppCard: React.FC<AppCardProps> = ({ title, description, iconName, iconBgColor, status, link, logoUrl, onClick }) => {
  const Icon = IconMap[iconName] || LayoutDashboard; // Fallback icon

  const statusColors = {
    ACTIVE: 'bg-green-100 text-green-700',
    BETA: 'bg-orange-100 text-orange-700',
    MAINTENANCE: 'bg-slate-100 text-slate-600'
  };

  const handleAccess = () => {
      // Check if link is absolute (http) or relative
      if(link && link !== '#') {
          window.open(link, '_blank');
      } else {
          if(onClick) onClick();
      }
  };

  return (
    <div 
      onClick={handleAccess}
      className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-xl hover:border-blue-300 hover:scale-105 transition-all duration-300 flex flex-col h-full group cursor-pointer relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
         <div className="w-2 h-2 rounded-full bg-blue-500"></div>
      </div>
      
      <div className="flex justify-between items-start mb-4">
        {/* Render Logo Image OR Icon Box */}
        {logoUrl ? (
            <div className="w-16 h-16 rounded-lg bg-white border border-slate-100 shadow-sm overflow-hidden flex items-center justify-center p-1 group-hover:scale-110 transition-transform duration-300">
                <img src={logoUrl} alt={title} className="w-full h-full object-contain" />
            </div>
        ) : (
            <div className={`p-3 rounded-lg ${iconBgColor} text-white shadow-md group-hover:scale-110 transition-transform duration-300`}>
                <Icon size={24} />
            </div>
        )}

        <div className="opacity-10">
          <Icon size={64} className="transform rotate-12 -mr-4 -mt-4 text-slate-800" />
        </div>
      </div>
      
      <h3 className="text-lg font-bold text-[#0a1e3f] mb-2 group-hover:text-blue-600 transition-colors">{title}</h3>
      <p className="text-slate-500 text-sm mb-6 flex-grow leading-relaxed line-clamp-3">
        {description}
      </p>

      <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${statusColors[status]}`}>
          {status}
        </span>
        <button className="flex items-center gap-1 text-sm font-semibold text-blue-600 group-hover:gap-2 transition-all">
          Access <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};

const WebApps: React.FC = () => {
  const navigate = useNavigate();
  const { apps } = useData();

  const handleAppClick = (appName: string) => {
    console.log(`Navigating to ${appName}`);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0a1e3f] text-white flex-shrink-0 flex flex-col fixed h-full z-20 shadow-2xl">
        {/* Sidebar Header */}
        <div className="h-16 flex items-center gap-3 px-6 border-b border-white/10 bg-[#081832]">
          <img 
            src="https://pkkii.pendidikan.unair.ac.id/website/logo.jpeg" 
            alt="Logo" 
            className="h-10 w-auto object-contain rounded-md bg-white" 
          />
          <div>
            <h1 className="font-bold text-sm leading-none tracking-tight text-white uppercase">Apps PDB</h1>
            <span className="text-[10px] text-amber-400 font-medium tracking-wide">SUBDIT PKKII</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-8 overflow-y-auto custom-scrollbar">
          <div>
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Menu Utama
            </div>
            <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-blue-600 text-white font-medium text-sm shadow-lg shadow-blue-900/50 hover:bg-blue-500 transition-colors">
              <LayoutDashboard size={18} />
              Portal Dashboard
            </a>
          </div>

          <div>
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Aplikasi Internal
            </div>
            <div className="space-y-1">
              {apps.map((item) => {
                const Icon = IconMap[item.iconName] || LayoutDashboard;
                return (
                  <a 
                    key={item.id} 
                    href={item.link && item.link !== '#' ? item.link : '#'} 
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 text-sm transition-colors group"
                  >
                    <Icon size={18} className="opacity-70 group-hover:opacity-100 transition-opacity" />
                    {item.title}
                  </a>
                )
              })}
            </div>
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/10 bg-[#081832]">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-3 w-full px-3 py-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors text-sm"
          >
            <LogOut size={18} />
            Keluar ke Landing Page
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-10 px-8 flex items-center justify-between shadow-sm">
          <div className="relative w-full max-w-xl">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors shadow-sm"
              placeholder="Cari layanan (misal: 'Dosen Baru', 'Jurnal')..."
            />
          </div>
          <div className="flex items-center gap-4">
             <div className="h-9 w-9 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs shadow-sm cursor-pointer hover:bg-blue-200 transition-colors">
                AD
             </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8">
          {/* Hero Banner */}
          <div className="bg-[#0a1e3f] rounded-2xl p-8 mb-10 shadow-2xl relative overflow-hidden group animate-fade-in-up">
            {/* Background Decorations */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -mr-16 -mt-16 group-hover:opacity-30 transition-opacity duration-1000"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -ml-16 -mb-16 group-hover:opacity-30 transition-opacity duration-1000"></div>
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            
            <div className="relative z-10">
              <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">Welcome to Apps PDB</h2>
              <p className="text-blue-100 max-w-2xl text-lg mb-8 leading-relaxed font-light">
                Portal layanan terintegrasi untuk Pembelajaran Dasar Bersama (PDB) Universitas Airlangga. 
                Akses seluruh aplikasi akademik dan administrasi dalam satu pintu.
              </p>
              <button className="bg-amber-400 hover:bg-amber-500 text-[#0a1e3f] font-bold py-3 px-6 rounded-lg transition-all inline-flex items-center gap-2 shadow-[0_0_15px_rgba(251,191,36,0.3)] hover:shadow-[0_0_25px_rgba(251,191,36,0.5)] hover:-translate-y-0.5">
                Go to SIMPDB Admin <ArrowRight size={20} />
              </button>
            </div>
          </div>

          {/* Applications Grid */}
          <div>
            <div className="flex items-center gap-3 mb-6 animate-fade-in-up delay-100">
              <div className="w-1.5 h-8 bg-amber-400 rounded-full"></div>
              <h3 className="text-xl font-bold text-slate-800">Your Applications</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {apps.map((app, index) => (
                <div 
                  key={app.id} 
                  className="animate-fade-in-up" 
                  style={{ animationDelay: `${(index + 2) * 100}ms` }}
                >
                  <AppCard 
                    {...app} 
                    onClick={() => handleAppClick(app.title)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default WebApps;
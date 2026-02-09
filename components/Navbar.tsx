import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutGrid, Lock } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import { useData } from '../context/DataContext';
import { translations } from '../utils/translations';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { language } = useData();
  const t = translations[language].navbar;

  const toggleMenu = () => setIsOpen(!isOpen);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-slate-600 hover:bg-slate-100 hover:text-blue-600'
    }`;

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    `block px-3 py-2 rounded-md text-base font-medium ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-slate-600 hover:bg-slate-100 hover:text-blue-600'
    }`;

  const handleAdminClick = () => {
    navigate('/admin');
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div 
              className="flex-shrink-0 flex items-center gap-3 cursor-pointer" 
              onClick={() => navigate('/')}
            >
              <img 
                src="https://pkkii.pendidikan.unair.ac.id/website/logo.jpeg" 
                alt="Logo PKKII" 
                className="h-10 w-auto object-contain"
              />
              <div className="hidden md:flex flex-col">
                <span className="font-bold text-sm text-[#0a1e3f] leading-none uppercase">{t.directorate}</span>
                <span className="text-[9px] text-amber-500 font-bold tracking-wider mt-0.5">{t.subdit}</span>
              </div>
            </div>
            <div className="hidden md:ml-8 md:flex md:space-x-2">
              <NavLink to="/apps" className={navClass}>
                <LayoutGrid className="w-4 h-4" /> {t.home}
              </NavLink>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             {/* Language Switcher */}
             <div className="hidden md:block">
               <LanguageSwitcher />
             </div>

             {/* Admin Link Icon */}
             <button 
                onClick={handleAdminClick}
                className="p-2 text-slate-400 hover:text-[#0a1e3f] hover:bg-slate-100 rounded-full transition-all duration-300" 
                title={t.admin}
              >
                 <Lock size={20} />
              </button>
              
             <div className="-mr-2 flex items-center md:hidden">
                <button
                  onClick={toggleMenu}
                  className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100 focus:outline-none ring-offset-2 focus:ring-2 focus:ring-blue-500"
                >
                  <span className="sr-only">Open main menu</span>
                  {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
                </button>
             </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <div className="px-3 py-2 flex justify-start">
               <LanguageSwitcher />
            </div>
            <NavLink to="/apps" className={mobileNavClass} onClick={() => setIsOpen(false)}>
              {t.home}
            </NavLink>
            <button 
                onClick={() => {
                  navigate('/admin');
                  setIsOpen(false);
                }}
                className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:bg-slate-100 hover:text-blue-600"
            >
              {t.admin}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
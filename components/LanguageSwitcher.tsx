import React from 'react';
import { useData } from '../context/DataContext';

const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useData();

  return (
    <div className="flex items-center gap-2 bg-white/50 backdrop-blur-sm px-2 py-1 rounded-full border border-slate-200/50 shadow-sm">
      <button 
        onClick={() => setLanguage('id')}
        className={`relative p-1 rounded-full transition-all duration-300 ${
          language === 'id' 
            ? 'grayscale-0 scale-110 bg-white shadow-md' 
            : 'grayscale opacity-60 hover:grayscale-0 hover:opacity-100'
        }`}
        title="Bahasa Indonesia"
      >
        <img 
          src="https://flagcdn.com/w40/id.png" 
          alt="ID" 
          className="w-6 h-4 object-cover rounded shadow-sm" 
        />
        {language === 'id' && (
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full border border-white"></span>
        )}
      </button>
      
      <div className="w-px h-4 bg-slate-300/50"></div>

      <button 
        onClick={() => setLanguage('en')}
        className={`relative p-1 rounded-full transition-all duration-300 ${
          language === 'en' 
            ? 'grayscale-0 scale-110 bg-white shadow-md' 
            : 'grayscale opacity-60 hover:grayscale-0 hover:opacity-100'
        }`}
        title="English"
      >
        <img 
          src="https://flagcdn.com/w40/gb.png" 
          alt="EN" 
          className="w-6 h-4 object-cover rounded shadow-sm" 
        />
        {language === 'en' && (
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full border border-white"></span>
        )}
      </button>
    </div>
  );
};

export default LanguageSwitcher;
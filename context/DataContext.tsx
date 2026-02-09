import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { LandingContent, AppItem, MonevCategory, MonevFormData, LandingSection, AllowedNip, MonevQuestion, QuestionType, LandingSlide, LandingGalleryItem, DashboardChart } from '../types';

// KONFIGURASI API URL
// Mengarah ke server produksi
const API_BASE_URL = 'https://pkkii.pendidikan.unair.ac.id/webnew/newapi.php'; 

interface DataContextType {
  // Data
  landingContent: LandingContent;
  apps: AppItem[];
  monevCategories: MonevCategory[];
  monevQuestions: MonevQuestion[]; 
  monevSubmissions: MonevFormData[];
  allowedNips: AllowedNip[];
  dashboardCharts: DashboardChart[]; // New
  
  // Auth
  isAdmin: boolean;
  login: (password: string) => boolean;
  logout: () => void;

  // Language
  language: 'id' | 'en';
  setLanguage: (lang: 'id' | 'en') => void;

  // Actions
  addApp: (app: AppItem) => void;
  updateApp: (app: AppItem) => void; 
  removeApp: (id: string) => void;
  
  addMonevCategory: (name: string) => void;
  removeMonevCategory: (id: string) => void;

  addMonevQuestion: (text: string, type: QuestionType, options?: string[]) => void;
  removeMonevQuestion: (id: string) => void;
  
  addAllowedNip: (nip: string, name: string) => void;
  importAllowedNips: (newNips: { nip: string; name: string }[]) => void;
  removeAllowedNip: (id: string) => void;
  toggleNipStatus: (id: string, currentStatus: boolean) => void; // New
  checkNip: (nip: string) => AllowedNip | undefined;

  addMonevSubmission: (submission: MonevFormData) => void;
  removeMonevSubmission: (id: string) => void;

  addLandingSection: (section: LandingSection) => void;
  updateLandingSection: (section: LandingSection) => void;
  removeLandingSection: (id: number) => void;

  addHeroSlide: (slide: { imageUrl: string; title: string }) => void;
  removeHeroSlide: (id: number) => void;

  addGalleryItem: (item: { imageUrl: string; caption: string }) => void;
  removeGalleryItem: (id: number) => void;

  addDashboardChart: (chart: Omit<DashboardChart, 'id'>) => void; // New
  removeDashboardChart: (id: string) => void; // New
}

// Initial Static Data for Landing Page Header
const defaultLandingContent: LandingContent = {
  slides: [], // Will be populated from API
  heroTitle: "Sub Direktorat",
  heroSubtitle: "Pendidikan Karakter, Kebangsaan, Inklusi, dan Interprofesional",
  heroDescription: "PKKII merupakan Sub Direktorat di dalam Direktorat Pendidikan UNAIR yang bertugas menjalankan tiga kegiatan utama. Kegiatan tersebut meliputi Pendidikan Dasar Bersama (PDB), Pendidikan Inklusi, Kuliah Kebangsaan, serta Interprofessional Education (IPE) di lingkungan UNAIR.",
  sections: [], // Will be populated from API
  gallery: [], // Will be populated from API
  contactAddress1: "Kampus C UNAIR, Jl. Mulyorejo, Surabaya – 60115",
  contactAddress2: "Gedung Nano Lt 8, Kampus C - JL. Mulyorejo, Surabaya-60115",
  contactEmail: "direktorat@ditpend.unair.ac.id"
};

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [language, setLanguage] = useState<'id' | 'en'>('id');
  const [landingContent, setLandingContent] = useState<LandingContent>(defaultLandingContent);
  const [apps, setApps] = useState<AppItem[]>([]);
  const [monevCategories, setMonevCategories] = useState<MonevCategory[]>([]);
  const [monevQuestions, setMonevQuestions] = useState<MonevQuestion[]>([]);
  const [monevSubmissions, setMonevSubmissions] = useState<MonevFormData[]>([]);
  const [allowedNips, setAllowedNips] = useState<AllowedNip[]>([]);
  const [dashboardCharts, setDashboardCharts] = useState<DashboardChart[]>([]);

  // --- FETCH DATA FROM API ON LOAD ---
  useEffect(() => {
    fetchApps();
    fetchQuestions();
    fetchNips();
    fetchSubmissions();
    fetchLandingSections();
    fetchHeroSlides();
    fetchGalleryItems();
    fetchDashboardCharts();
  }, []);

  const fetchApps = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}?endpoint=apps`);
        const data = await res.json();
        if(Array.isArray(data)) setApps(data);
    } catch(e) { console.error("Failed to fetch apps", e); }
  };

  const fetchQuestions = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}?endpoint=monev_questions`);
        const data = await res.json();
        if(Array.isArray(data)) setMonevQuestions(data);
    } catch(e) { console.error("Failed to fetch questions", e); }
  };

  const fetchNips = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}?endpoint=allowed_nips`);
        const data = await res.json();
        if(Array.isArray(data)) setAllowedNips(data);
    } catch(e) { console.error("Failed to fetch NIPs", e); }
  };

  const fetchSubmissions = async () => {
     try {
        const res = await fetch(`${API_BASE_URL}?endpoint=monev_submissions`);
        const data = await res.json();
        if(Array.isArray(data)) setMonevSubmissions(data);
    } catch(e) { console.error("Failed to fetch submissions", e); }
  };

  const fetchLandingSections = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}?endpoint=landing_sections`);
        const data = await res.json();
        if(Array.isArray(data)) {
            setLandingContent(prev => ({ ...prev, sections: data }));
        }
    } catch(e) { console.error("Failed to fetch landing sections", e); }
  };

  const fetchHeroSlides = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}?endpoint=hero_slides`);
        const data = await res.json();
        if(Array.isArray(data)) {
            setLandingContent(prev => ({ ...prev, slides: data }));
        }
    } catch(e) { console.error("Failed to fetch hero slides", e); }
  };

  const fetchGalleryItems = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}?endpoint=gallery_items`);
        const data = await res.json();
        if(Array.isArray(data)) {
            setLandingContent(prev => ({ ...prev, gallery: data }));
        }
    } catch(e) { console.error("Failed to fetch gallery items", e); }
  };

  const fetchDashboardCharts = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}?endpoint=dashboard_charts`);
        const data = await res.json();
        if(Array.isArray(data)) setDashboardCharts(data);
    } catch(e) { console.error("Failed to fetch dashboard charts", e); }
  };

  // --- AUTH ---
  const login = (password: string) => {
    if (password === 'admin123' || password === '112233') {
      setIsAdmin(true);
      return true;
    }
    return false;
  };
  const logout = () => setIsAdmin(false);

  // --- ACTIONS (APPS) ---
  const addApp = async (newApp: AppItem) => {
    try {
        const res = await fetch(`${API_BASE_URL}?endpoint=apps`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newApp)
        });
        const result = await res.json();
        if(result.id) {
            setApps(prev => [...prev, { ...newApp, id: result.id }]);
        }
    } catch(e) { console.error("Failed to add app", e); }
  };

  const updateApp = async (updatedApp: AppItem) => {
    try {
        await fetch(`${API_BASE_URL}?endpoint=apps`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedApp)
        });
        setApps(prev => prev.map(app => app.id === updatedApp.id ? updatedApp : app));
    } catch(e) { console.error("Failed to update app", e); }
  };

  const removeApp = async (id: string) => {
    // Optimistic Update
    setApps(prev => prev.filter(app => app.id !== id));
    try {
        await fetch(`${API_BASE_URL}?endpoint=apps&id=${id}`, { method: 'DELETE' });
    } catch(e) { 
        console.error("Failed to delete app", e);
        fetchApps(); // Reload if failed
    }
  };

  // --- ACTIONS (MONEV) ---
  const addMonevCategory = (name: string) => {
    const newCat = { id: Date.now().toString(), name };
    setMonevCategories(prev => [...prev, newCat]);
  };

  const removeMonevCategory = (id: string) => {
    setMonevCategories(prev => prev.filter(c => c.id !== id));
  };

  const addMonevQuestion = async (text: string, type: QuestionType, options?: string[]) => {
    try {
        const newQuestion = { text, type, options };
        const res = await fetch(`${API_BASE_URL}?endpoint=monev_questions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newQuestion)
        });
        const result = await res.json();
        if(result.id) {
            setMonevQuestions(prev => [...prev, { id: result.id, ...newQuestion }]);
        }
    } catch(e) { console.error("Failed to add question", e); }
  };

  const removeMonevQuestion = async (id: string) => {
    if (!id) {
        console.error("ID is missing");
        return;
    }
    // Optimistic Update: Immediately remove from UI
    setMonevQuestions(prev => prev.filter(q => String(q.id) !== String(id)));

    try {
        // Send request to server
        const res = await fetch(`${API_BASE_URL}?endpoint=monev_questions&id=${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || "Server failed to delete");
        }
    } catch(e) { 
        console.error("Failed to delete question", e); 
        fetchQuestions(); // Reload if network failed
        alert("Gagal menghapus data dari server. Data akan dimuat ulang.");
    }
  };

  const addAllowedNip = async (nip: string, name: string) => {
    try {
        const res = await fetch(`${API_BASE_URL}?endpoint=allowed_nips`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nip, name })
        });
        const result = await res.json();
        if(result.id) {
            setAllowedNips(prev => [...prev, { id: result.id, nip, name, is_active: true }]);
        } else if (result.error) {
            alert(result.error);
        }
    } catch(e) { console.error("Failed to add NIP", e); }
  };

  const importAllowedNips = async (newNips: { nip: string; name: string }[]) => {
      try {
        const res = await fetch(`${API_BASE_URL}?endpoint=allowed_nips`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bulk: newNips })
        });
        const result = await res.json();
        if(result.message) {
            fetchNips(); // Reload all
        }
    } catch(e) { console.error("Failed to bulk import NIPs", e); }
  };

  const removeAllowedNip = async (id: string) => {
    setAllowedNips(prev => prev.filter(n => n.id !== id));
    try {
        await fetch(`${API_BASE_URL}?endpoint=allowed_nips&id=${id}`, { method: 'DELETE' });
    } catch(e) { 
        console.error("Failed to delete NIP", e);
        fetchNips();
    }
  };

  const toggleNipStatus = async (id: string, currentStatus: boolean) => {
      const newStatus = !currentStatus;
      // Optimistic Update
      setAllowedNips(prev => prev.map(n => n.id === id ? { ...n, is_active: newStatus } : n));
      
      try {
          await fetch(`${API_BASE_URL}?endpoint=allowed_nips`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id, is_active: newStatus })
          });
      } catch(e) {
          console.error("Failed to toggle status", e);
          fetchNips(); // Revert
      }
  };

  const checkNip = (nip: string) => {
    const found = allowedNips.find(n => n.nip === nip);
    // Only return if active
    if (found && found.is_active) {
        return found;
    }
    return undefined;
  };

  const addMonevSubmission = async (submission: MonevFormData) => {
    try {
        const res = await fetch(`${API_BASE_URL}?endpoint=monev_submissions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(submission)
        });
        const result = await res.json();
        if(result.id) {
            setMonevSubmissions(prev => [ { ...submission, id: result.id }, ...prev]);
        }
    } catch(e) { console.error("Failed to add submission", e); }
  };

  const removeMonevSubmission = async (id: string) => {
    setMonevSubmissions(prev => prev.filter(s => s.id !== id));
    try {
        await fetch(`${API_BASE_URL}?endpoint=monev_submissions&id=${id}`, { method: 'DELETE' });
    } catch(e) { 
        console.error("Failed to delete submission", e);
        fetchSubmissions();
    }
  };

  // --- ACTIONS (LANDING: SECTIONS) ---
  const addLandingSection = async (section: LandingSection) => {
     try {
        const res = await fetch(`${API_BASE_URL}?endpoint=landing_sections`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(section)
        });
        const result = await res.json();
        if(result.id) {
            setLandingContent(prev => ({
                ...prev,
                sections: [...prev.sections, { ...section, id: result.id }]
            }));
        }
    } catch(e) { console.error("Failed to add section", e); }
  };

  const updateLandingSection = async (section: LandingSection) => {
    try {
        await fetch(`${API_BASE_URL}?endpoint=landing_sections`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(section)
        });
        setLandingContent(prev => ({
            ...prev,
            sections: prev.sections.map(s => s.id === section.id ? section : s)
        }));
    } catch(e) { console.error("Failed to update section", e); }
  };

  const removeLandingSection = async (id: number) => {
    setLandingContent(prev => ({
        ...prev,
        sections: prev.sections.filter(s => s.id !== id)
    }));
    try {
        await fetch(`${API_BASE_URL}?endpoint=landing_sections&id=${id}`, { method: 'DELETE' });
    } catch(e) { 
        console.error("Failed to delete section", e);
        fetchLandingSections();
    }
  };

  // --- ACTIONS (LANDING: SLIDES) ---
  const addHeroSlide = async (slide: { imageUrl: string; title: string }) => {
    try {
        const res = await fetch(`${API_BASE_URL}?endpoint=hero_slides`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(slide)
        });
        const result = await res.json();
        if(result.id) {
             const newSlide: LandingSlide = { id: result.id, ...slide };
             setLandingContent(prev => ({ ...prev, slides: [newSlide, ...prev.slides] }));
        }
    } catch(e) { console.error("Failed to add slide", e); }
  };

  const removeHeroSlide = async (id: number) => {
    setLandingContent(prev => ({ ...prev, slides: prev.slides.filter(s => s.id !== id) }));
    try {
        await fetch(`${API_BASE_URL}?endpoint=hero_slides&id=${id}`, { method: 'DELETE' });
    } catch(e) { 
        console.error("Failed to delete slide", e);
        fetchHeroSlides();
    }
  };

  // --- ACTIONS (LANDING: GALLERY) ---
  const addGalleryItem = async (item: { imageUrl: string; caption: string }) => {
    try {
        const res = await fetch(`${API_BASE_URL}?endpoint=gallery_items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        });
        const result = await res.json();
        if(result.id) {
             const newItem: LandingGalleryItem = { id: result.id, ...item };
             setLandingContent(prev => ({ ...prev, gallery: [newItem, ...prev.gallery] }));
        }
    } catch(e) { console.error("Failed to add gallery item", e); }
  };

  const removeGalleryItem = async (id: number) => {
    setLandingContent(prev => ({ ...prev, gallery: prev.gallery.filter(g => g.id !== id) }));
    try {
        await fetch(`${API_BASE_URL}?endpoint=gallery_items&id=${id}`, { method: 'DELETE' });
    } catch(e) { 
        console.error("Failed to delete gallery item", e);
        fetchGalleryItems();
    }
  };

  // --- ACTIONS (DASHBOARD CHARTS) ---
  const addDashboardChart = async (chart: Omit<DashboardChart, 'id'>) => {
    try {
        const res = await fetch(`${API_BASE_URL}?endpoint=dashboard_charts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(chart)
        });
        const result = await res.json();
        if(result.id) {
             const newChart: DashboardChart = { id: result.id, ...chart };
             setDashboardCharts(prev => [...prev, newChart]);
        }
    } catch(e) { console.error("Failed to add chart", e); }
  };

  const removeDashboardChart = async (id: string) => {
    setDashboardCharts(prev => prev.filter(c => c.id !== id));
    try {
        await fetch(`${API_BASE_URL}?endpoint=dashboard_charts&id=${id}`, { method: 'DELETE' });
    } catch(e) { 
        console.error("Failed to delete chart", e);
        fetchDashboardCharts();
    }
  };

  return (
    <DataContext.Provider value={{
      isAdmin, login, logout,
      language, setLanguage,
      landingContent, apps, monevCategories, monevQuestions, monevSubmissions, allowedNips, dashboardCharts,
      addApp, updateApp, removeApp,
      addMonevCategory, removeMonevCategory,
      addMonevQuestion, removeMonevQuestion,
      addAllowedNip, importAllowedNips, removeAllowedNip, toggleNipStatus, checkNip,
      addMonevSubmission, removeMonevSubmission,
      addLandingSection, updateLandingSection, removeLandingSection,
      addHeroSlide, removeHeroSlide,
      addGalleryItem, removeGalleryItem,
      addDashboardChart, removeDashboardChart
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
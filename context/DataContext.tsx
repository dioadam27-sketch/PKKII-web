import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { LandingContent, AppItem, MonevCategory, MonevFormData, LandingSection, AllowedNip, MonevQuestion, QuestionType, LandingSlide, LandingGalleryItem } from '../types';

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
  
  // Auth
  isAdmin: boolean;
  login: (password: string) => boolean;
  logout: () => void;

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
  const [landingContent, setLandingContent] = useState<LandingContent>(defaultLandingContent);
  const [apps, setApps] = useState<AppItem[]>([]);
  const [monevCategories, setMonevCategories] = useState<MonevCategory[]>([]);
  const [monevQuestions, setMonevQuestions] = useState<MonevQuestion[]>([]);
  const [monevSubmissions, setMonevSubmissions] = useState<MonevFormData[]>([]);
  const [allowedNips, setAllowedNips] = useState<AllowedNip[]>([]);

  // --- FETCH DATA FROM API ON LOAD ---
  useEffect(() => {
    fetchApps();
    fetchQuestions();
    fetchNips();
    fetchSubmissions();
    fetchLandingSections();
    fetchHeroSlides();
    fetchGalleryItems();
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
            setApps([...apps, { ...newApp, id: result.id }]);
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
    try {
        await fetch(`${API_BASE_URL}?endpoint=apps&id=${id}`, { method: 'DELETE' });
        setApps(apps.filter(app => app.id !== id));
    } catch(e) { console.error("Failed to delete app", e); }
  };

  // --- ACTIONS (MONEV) ---
  const addMonevCategory = (name: string) => {
    const newCat = { id: Date.now().toString(), name };
    setMonevCategories([...monevCategories, newCat]);
  };

  const removeMonevCategory = (id: string) => {
    setMonevCategories(monevCategories.filter(c => c.id !== id));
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
            setMonevQuestions([...monevQuestions, { id: result.id, ...newQuestion }]);
        }
    } catch(e) { console.error("Failed to add question", e); }
  };

  const removeMonevQuestion = async (id: string) => {
    try {
        await fetch(`${API_BASE_URL}?endpoint=monev_questions&id=${id}`, { method: 'DELETE' });
        setMonevQuestions(monevQuestions.filter(q => q.id !== id));
    } catch(e) { console.error("Failed to delete question", e); }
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
            setAllowedNips([...allowedNips, { id: result.id, nip, name }]);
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
    try {
        await fetch(`${API_BASE_URL}?endpoint=allowed_nips&id=${id}`, { method: 'DELETE' });
        setAllowedNips(allowedNips.filter(n => n.id !== id));
    } catch(e) { console.error("Failed to delete NIP", e); }
  };

  const checkNip = (nip: string) => {
    return allowedNips.find(n => n.nip === nip);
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
            setMonevSubmissions([ { ...submission, id: result.id }, ...monevSubmissions]);
        }
    } catch(e) { console.error("Failed to add submission", e); }
  };

  const removeMonevSubmission = async (id: string) => {
    try {
        await fetch(`${API_BASE_URL}?endpoint=monev_submissions&id=${id}`, { method: 'DELETE' });
        setMonevSubmissions(monevSubmissions.filter(s => s.id !== id));
    } catch(e) { console.error("Failed to delete submission", e); }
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
    try {
        await fetch(`${API_BASE_URL}?endpoint=landing_sections&id=${id}`, { method: 'DELETE' });
        setLandingContent(prev => ({
            ...prev,
            sections: prev.sections.filter(s => s.id !== id)
        }));
    } catch(e) { console.error("Failed to delete section", e); }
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
    try {
        await fetch(`${API_BASE_URL}?endpoint=hero_slides&id=${id}`, { method: 'DELETE' });
        setLandingContent(prev => ({ ...prev, slides: prev.slides.filter(s => s.id !== id) }));
    } catch(e) { console.error("Failed to delete slide", e); }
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
    try {
        await fetch(`${API_BASE_URL}?endpoint=gallery_items&id=${id}`, { method: 'DELETE' });
        setLandingContent(prev => ({ ...prev, gallery: prev.gallery.filter(g => g.id !== id) }));
    } catch(e) { console.error("Failed to delete gallery item", e); }
  };

  return (
    <DataContext.Provider value={{
      isAdmin, login, logout,
      landingContent, apps, monevCategories, monevQuestions, monevSubmissions, allowedNips,
      addApp, updateApp, removeApp,
      addMonevCategory, removeMonevCategory,
      addMonevQuestion, removeMonevQuestion,
      addAllowedNip, importAllowedNips, removeAllowedNip, checkNip,
      addMonevSubmission, removeMonevSubmission,
      addLandingSection, updateLandingSection, removeLandingSection,
      addHeroSlide, removeHeroSlide,
      addGalleryItem, removeGalleryItem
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
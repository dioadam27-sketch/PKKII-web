import React from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import WebApps from './components/WebApps';
import MonevKuisioner from './components/MonevKuisioner';
import AdminDashboard from './components/AdminDashboard';
import AIChatWidget from './components/AIChatWidget';
import { DataProvider } from './context/DataContext';

const MainLayout: React.FC = () => {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';
  // Admin dashboard has its own navbar, so we hide the main one
  const isWebApps = location.pathname === '/apps';
  const isAdmin = location.pathname === '/admin';

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {!isLandingPage && !isWebApps && !isAdmin && <Navbar />}
      <main className="flex-grow relative">
        <Routes>
          <Route path="/" element={<LandingPage onEnter={() => {}} />} />
          <Route path="/apps" element={<WebApps />} />
          <Route path="/monev" element={<MonevKuisioner />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
        {/* Floating AI Chat Widget - Globally Available */}
        <AIChatWidget />
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <DataProvider>
      <HashRouter>
        <MainLayout />
      </HashRouter>
    </DataProvider>
  );
};

export default App;
import React, { useState, useRef, useEffect } from 'react';
import { Send, Star, CheckCircle, GraduationCap, ChevronDown, Search, ShieldCheck } from 'lucide-react';
import { MonevFormData } from '../types';
import { useData } from '../context/DataContext';

const FACULTIES = [
  "Kedokteran",
  "Kedokteran Gigi",
  "Hukum",
  "Ekonomi dan Bisnis",
  "Farmasi",
  "Kedokteran Hewan",
  "Ilmu Sosial dan Ilmu Politik",
  "Sains dan Teknologi",
  "Kesehatan Masyarakat",
  "Psikologi",
  "Ilmu Budaya",
  "Keperawatan",
  "Perikanan dan Kelautan",
  "Vokasi",
  "Sekolah Pascasarjana",
  "Teknologi Maju dan Multidisiplin",
  "Ilmu Kesehatan, Kedokteran dan Ilmu Alam"
];

const MonevKuisioner: React.FC = () => {
  const { monevQuestions, addMonevSubmission, checkNip } = useData();
  
  const [formData, setFormData] = useState<Partial<MonevFormData>>({
    name: '',
    nip: '',
    faculty: '',
  });

  const [answers, setAnswers] = useState<Record<string, string>>({}); // Stores answers by question ID

  const [submitted, setSubmitted] = useState(false);
  const [isNipVerified, setIsNipVerified] = useState(false);
  const [nipError, setNipError] = useState('');
  
  // Searchable Dropdown State
  const [isFacultyOpen, setIsFacultyOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Close dropdown when clicking outside
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsFacultyOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Reset Verification if NIP changes
    if (name === 'nip') {
        setIsNipVerified(false);
        setNipError('');
        setFormData(prev => ({ ...prev, name: '' })); // Clear name
    }
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({
        ...prev,
        [questionId]: value
    }));
  };
  
  const handleVerifyNip = () => {
    if(!formData.nip) {
        setNipError('Silakan masukkan NIP terlebih dahulu.');
        return;
    }
    
    const allowedUser = checkNip(formData.nip);
    if (allowedUser) {
        setIsNipVerified(true);
        setNipError('');
        setFormData(prev => ({ ...prev, name: allowedUser.name }));
    } else {
        setIsNipVerified(false);
        setFormData(prev => ({ ...prev, name: '' }));
        setNipError('NIP tidak ditemukan dalam daftar akses. Hubungi Admin.');
    }
  };

  const handleFacultySelect = (faculty: string) => {
    setFormData(prev => ({ ...prev, faculty }));
    setIsFacultyOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isNipVerified) {
        setNipError('Wajib verifikasi NIP sebelum mengirim.');
        // Optional: Scroll to top to show error
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }

    if(formData.name && formData.nip && formData.faculty) {
      
      // Convert answers map to array for storage
      const formattedAnswers = monevQuestions.map(q => ({
          questionId: q.id,
          questionText: q.text,
          answer: answers[q.id] || ''
      }));

      // Save to Context
      addMonevSubmission({
        name: formData.name,
        nip: formData.nip,
        faculty: formData.faculty,
        category: 'Umum', // Default value since UI is removed
        rating: 5,        // Default value since UI is removed
        feedback: '',
        answers: formattedAnswers,
        date: new Date().toISOString()
      });

      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Filter faculties based on input
  const filteredFaculties = FACULTIES.filter(fac => 
    fac.toLowerCase().includes((formData.faculty || '').toLowerCase())
  );

  if (submitted) {
    return (
      <div className="min-h-screen bg-amber-50/50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-100">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Terima Kasih!</h2>
          <p className="text-slate-600 mb-6">
            Laporan Monev Anda telah berhasil disubmit. Masukan Anda sangat berharga bagi kemajuan universitas.
          </p>
          <button 
            onClick={() => {
              setSubmitted(false);
              setFormData({ name: '', nip: '', faculty: '' });
              setAnswers({});
              setIsNipVerified(false);
            }}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors shadow-lg shadow-blue-600/20"
          >
            Isi Kuisioner Baru
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-amber-50/30 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-block p-3 rounded-full bg-blue-50 mb-4">
             <ShieldCheck size={32} className="text-blue-600" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Monev Kuisioner</h1>
          <p className="mt-2 text-lg text-slate-600 font-medium">Monev PDB (Pembelajaran Dasar Bersama)</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-blue-600 to-blue-400 w-full" />
          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            
            {/* Identity Section */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-6">
              <div className="flex items-center gap-2 mb-2">
                 <div className="h-6 w-1 bg-blue-500 rounded-full"></div>
                 <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Identitas Pegawai</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* NIP - Verification Step */}
                <div className="md:col-span-2">
                  <label htmlFor="nip" className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                     NIP
                  </label>
                  <div className="flex gap-2">
                      <input
                        type="text"
                        id="nip"
                        name="nip"
                        required
                        value={formData.nip}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 outline-none transition-all font-mono text-sm ${isNipVerified ? 'border-green-400 bg-green-50/50 text-green-800' : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100 bg-white text-gray-900'}`}
                        placeholder="Masukkan NIP..."
                      />
                      <button 
                        type="button" 
                        onClick={handleVerifyNip}
                        className={`px-6 py-2 rounded-lg font-bold text-sm transition-all shadow-md active:scale-95 whitespace-nowrap ${isNipVerified ? 'bg-green-500 text-white shadow-green-500/20 cursor-default' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20'}`}
                      >
                         {isNipVerified ? 'Terverifikasi' : 'Cek'}
                      </button>
                  </div>
                  {nipError && <p className="text-red-500 text-xs mt-2 font-medium flex items-center gap-1"><ShieldCheck size={12}/> {nipError}</p>}
                  {isNipVerified && <p className="text-green-600 text-xs mt-2 font-bold flex items-center gap-1"><CheckCircle size={12}/> Identitas ditemukan.</p>}
                </div>

                {/* Nama Lengkap - Read Only if Verified */}
                <div className="md:col-span-2">
                  <label htmlFor="name" className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                     Nama Lengkap
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    readOnly={isNipVerified}
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-2 rounded-lg outline-none transition-all ${isNipVerified ? 'bg-slate-200/50 text-slate-500 border-transparent font-medium' : 'bg-white border-slate-300 focus:border-blue-600 focus:ring-blue-100 text-gray-900'}`}
                    placeholder="Nama Pegawai"
                  />
                </div>
                
                {/* Fakultas - Searchable Dropdown */}
                <div ref={dropdownRef} className="relative md:col-span-2">
                  <label htmlFor="faculty" className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider flex items-center gap-2">
                     <GraduationCap size={14} /> Fakultas / Unit
                  </label>
                  <div className="relative group">
                    <input
                      type="text"
                      id="faculty"
                      name="faculty"
                      required
                      value={formData.faculty}
                      onChange={(e) => {
                        handleInputChange(e);
                        setIsFacultyOpen(true);
                      }}
                      onFocus={() => setIsFacultyOpen(true)}
                      className="w-full px-4 py-3 bg-white text-gray-900 border-2 border-slate-300 rounded-lg focus:border-blue-600 focus:ring-blue-100 outline-none transition-all pr-10 placeholder-slate-400 font-medium"
                      placeholder="Cari atau pilih fakultas..."
                      autoComplete="off"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      {isFacultyOpen ? <Search size={18} className="text-blue-400"/> : <ChevronDown size={18} />}
                    </div>
                  </div>

                  {/* Dropdown Menu */}
                  {isFacultyOpen && (
                    <div className="absolute z-50 w-full mt-2 bg-white border border-slate-100 rounded-lg shadow-xl max-h-60 overflow-y-auto animate-fadeIn ring-1 ring-black/5">
                      {filteredFaculties.length > 0 ? (
                        filteredFaculties.map((fac, idx) => (
                          <div
                            key={fac}
                            onClick={() => handleFacultySelect(fac)}
                            className={`px-4 py-3 cursor-pointer transition-colors border-b border-slate-50 last:border-0 text-sm ${
                              fac === formData.faculty 
                                ? 'bg-blue-50 text-blue-700 font-bold' 
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {fac}
                          </div>
                        ))
                      ) : (
                         <div className="px-4 py-3 text-slate-400 text-sm italic">
                           Fakultas tidak ditemukan.
                         </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Form Container */}
            <div className="space-y-8 pt-2 transition-all duration-500">
              
              {/* Custom Questions Section - Only shown if questions exist */}
              {monevQuestions.length > 0 ? (
                <div className="space-y-8 border-t border-slate-100 pt-8">
                  <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    Daftar Pertanyaan
                  </h4>
                  {monevQuestions.map((q) => (
                    <div key={q.id} className="group">
                      <label className="block text-base font-bold text-gray-800 mb-3 group-hover:text-blue-700 transition-colors">{q.text}</label>
                      
                      {/* RENDER BASED ON TYPE */}
                      {q.type === 'text' && (
                        <textarea 
                          rows={3}
                          className="w-full px-5 py-4 bg-white text-gray-900 border-2 border-slate-300 rounded-lg focus:border-blue-600 focus:ring-blue-100 outline-none transition-all resize-none placeholder-slate-400"
                          placeholder="Jawaban Anda..."
                          value={answers[q.id] || ''}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                        />
                      )}

                      {q.type === 'likert' && (
                          <div className="bg-amber-50/50 p-6 rounded-xl border border-amber-100/50">
                              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sangat Tidak Setuju</span>
                                  <div className="flex gap-6 md:gap-8">
                                    {[1, 2, 3, 4, 5].map((val) => (
                                        <label key={val} className="flex flex-col items-center cursor-pointer group/item relative">
                                            <input 
                                                type="radio" 
                                                name={`likert-${q.id}`} 
                                                value={val}
                                                checked={answers[q.id] === String(val)}
                                                onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                                                className="peer sr-only"
                                            />
                                            <div className="w-5 h-5 rounded-full bg-slate-300 peer-checked:bg-slate-600 peer-checked:scale-125 transition-all duration-300 hover:bg-slate-400"></div>
                                            <span className="absolute -bottom-6 text-xs font-bold text-slate-300 peer-checked:text-slate-600 transition-colors">{val}</span>
                                        </label>
                                    ))}
                                  </div>
                                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sangat Setuju</span>
                              </div>
                          </div>
                      )}

                      {q.type === 'multiple_choice' && q.options && (
                          <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                              {q.options.map((option, idx) => (
                                  <label key={idx} className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition-all duration-200 ${answers[q.id] === option ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-white border-slate-200 hover:border-blue-300'}`}>
                                      <div className="relative flex items-center justify-center">
                                        <input 
                                            type="radio" 
                                            name={`mc-${q.id}`} 
                                            value={option}
                                            checked={answers[q.id] === option}
                                            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                                            className="peer sr-only"
                                        />
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${answers[q.id] === option ? 'border-blue-500' : 'border-slate-300'}`}>
                                            <div className={`w-2.5 h-2.5 rounded-full bg-blue-500 transition-transform ${answers[q.id] === option ? 'scale-100' : 'scale-0'}`}></div>
                                        </div>
                                      </div>
                                      <span className={`text-sm font-bold ${answers[q.id] === option ? 'text-blue-700' : 'text-slate-700'}`}>{option}</span>
                                  </label>
                              ))}
                          </div>
                      )}

                      {q.type === 'rating' && (
                          <div className="flex gap-2 p-4 bg-slate-50 rounded-xl border border-slate-100 w-fit">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => handleAnswerChange(q.id, String(star))}
                                className="focus:outline-none transition-transform hover:scale-110"
                              >
                                <Star
                                  className={`w-8 h-8 ${
                                    parseInt(answers[q.id] || '0') >= star ? 'text-amber-400 fill-amber-400 drop-shadow-sm' : 'text-slate-200'
                                  }`}
                                  strokeWidth={parseInt(answers[q.id] || '0') >= star ? 0 : 1.5}
                                />
                              </button>
                            ))}
                          </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center border-t border-slate-100">
                    <p className="text-slate-500 italic">Belum ada pertanyaan yang dikonfigurasi oleh admin.</p>
                </div>
              )}

            </div>

            {/* Submit */}
            <div className="pt-6">
              <button
                type="submit"
                disabled={!isNipVerified}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-300 disabled:to-slate-400 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl shadow-xl shadow-blue-600/20 hover:shadow-2xl hover:shadow-blue-600/30 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                <Send className="w-5 h-5" />
                {isNipVerified ? 'Kirim Laporan Monev' : 'Verifikasi NIP Terlebih Dahulu'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MonevKuisioner;
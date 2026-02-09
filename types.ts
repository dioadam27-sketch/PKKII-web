import React from 'react';

export interface NavItem {
  label: string;
  path: string;
}

// Monev Types
export interface MonevCategory {
  id: string;
  name: string;
}

export type QuestionType = 'text' | 'likert' | 'multiple_choice' | 'rating';

export interface MonevQuestion {
  id: string;
  text: string;
  type: QuestionType; // New: To determine render type
  options?: string[]; // New: For multiple choice options
}

export interface AllowedNip {
  id: string;
  nip: string;
  name: string;
  is_active: boolean; // New: Status aktif/non-aktif
}

export interface MonevFormData {
  id?: string; // Added ID for management
  name: string;
  nip: string; // Added NIP
  faculty: string; // Changed department to faculty
  category: string; // Changed to string to support dynamic categories
  rating: number;
  feedback: string;
  answers?: { questionId: string; questionText: string; answer: string }[]; // Added answers for custom questions
  date: string;
}

export interface DashboardStat {
  title: string;
  value: string;
  change: string;
  positive: boolean;
}

// Chart Types
export type ChartType = 'bar' | 'pie' | 'line';
export type ChartDataSource = 'rating' | 'faculty' | 'category' | 'question';

export interface DashboardChart {
  id: string;
  title: string;
  chartType: ChartType;
  dataSource: ChartDataSource;
  questionId?: string; // If dataSource is 'question'
}

// Landing Page Types
export interface LandingSlide {
  id: number;
  imageUrl: string;
  title: string;
}

export interface LandingSection {
  id: number;
  variant: 'default' | 'accent' | 'split';
  isVisible: boolean;
  
  // Indonesian (Default)
  subtitle?: string;
  title: string;
  content: string;
  linkText?: string;
  
  // English (Optional)
  title_en?: string;
  subtitle_en?: string;
  content_en?: string;
  linkText_en?: string;

  videoUrl?: string;
  videoUrl2?: string;
  videoUrl3?: string; // Added 3rd video URL
  linkUrl?: string;
}

export interface LandingGalleryItem {
  id: number;
  imageUrl: string;
  caption: string;
}

export interface LandingContent {
  slides: LandingSlide[];
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  sections: LandingSection[];
  gallery: LandingGalleryItem[];
  contactAddress1: string;
  contactAddress2: string;
  contactEmail: string;
}

// Web App Types
export interface AppItem {
  id: string;
  title: string;
  description: string;
  iconName: string; // We store icon name as string to map it later
  iconBgColor: string;
  status: 'ACTIVE' | 'BETA' | 'MAINTENANCE';
  link: string;
  logoUrl?: string; // Added logo URL support
}
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  BookOpen, 
  Camera, 
  Upload, 
  PlusCircle, 
  Home, 
  FolderOpen, 
  Search, 
  Filter, 
  MoreVertical, 
  Star, 
  FileText, 
  Edit3, 
  Download, 
  FolderPlus, 
  Copy, 
  Languages, 
  Sparkles, 
  History,
  ArrowLeft,
  Check,
  X,
  Trash2,
  Briefcase,
  Smile,
  Minimize2,
  Palette,
  GraduationCap,
  Wand2,
  Paperclip,
  Pin,
  Heart,
  Lightbulb,
  Utensils,
  Banknote,
  Target,
  Music,
  Archive,
  Lock,
  Unlock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { translateToEnglish, correctGrammar, rewriteText, extractTextFromImage } from './lib/gemini';
import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// --- Types ---
type Screen = 'home' | 'projects' | 'editor';

interface Project {
  id: string;
  title: string;
  preview: string;
  content: string;
  date: string; // Created date
  lastEdited: string; // Last edited date
  isFavorite: boolean;
  isArchived: boolean;
  isLocked: boolean;
  password?: string;
  type: 'story' | 'essay' | 'marketing' | 'blog' | 'fastener' | 'pin' | 'heart' | 'lightbulb' | 'food' | 'money' | 'bullseye' | 'music';
}

// --- Mock Data ---
const INITIAL_PROJECTS: Project[] = [
  {
    id: '6',
    title: 'Midnight Melodies',
    preview: 'A collection of jazz-inspired compositions exploring the quiet hours of the city...',
    content: 'Midnight Melodies is a collection of jazz-inspired compositions exploring the quiet hours of the city. The project focuses on the interplay between low-fidelity textures and complex harmonic structures. Each track is designed to evoke a specific memory of nocturnal solitude, from the flicker of a streetlamp to the distant hum of a late-night train.',
    date: 'MAR 20, 2026',
    lastEdited: 'MAR 20, 2026',
    isFavorite: false,
    isArchived: true,
    isLocked: false,
    type: 'music'
  },
  {
    id: '5',
    title: 'Yaratıcı Yazım Notları',
    preview: 'Kelimelerin gücü, sadece ne söyledikleriyle değil, nasıl hissettirdikleriyle de ölçülür...',
    content: 'Kelimelerin gücü, sadece ne söyledikleriyle değil, nasıl hissettirdikleriyle de ölçülür. Bu asistan, zihninizdeki dağınık düşünceleri kristal berraklığında bir anlatıya dönüştürmek için tasarlandı. Her cümle, bir öncekinden daha güçlü ve her paragraf, bir sonrakine daha anlamlı bir köprü olmalı.',
    date: 'MAR 20, 2026',
    lastEdited: 'APR 05, 2026',
    isFavorite: true,
    isArchived: false,
    isLocked: false,
    type: 'pin'
  },
  {
    id: '1',
    title: 'The Silent Echo',
    preview: 'The digital parchment strategy represents a fundamental shift in how we approach user interface design...',
    content: 'The digital parchment strategy represents a fundamental shift in how we approach user interface design for creative tools. Instead of bombarding the writer with toolbars and sidebars, we provide a serene expanse where the only focus is the rhythm of the language itself. The interface should feel like a living organism, responding to the cadence of your thoughts without ever interrupting the flow. Every pixel is optimized for deep focus, turning the act of writing into a meditative experience.',
    date: 'JAN 24, 2026',
    lastEdited: 'MAR 12, 2026',
    isFavorite: false,
    isArchived: false,
    isLocked: false,
    type: 'story'
  },
  {
    id: '2',
    title: 'Neon Nights: Sprawl Chronicles',
    preview: 'The rain in the Sprawl didn\'t just fall; it felt like it was trying to wash away the sins of the city...',
    content: 'The rain in the Sprawl didn\'t just fall; it felt like it was trying to wash away the sins of the city, but the neon lights always found a way to reflect off the grime. Cybernetic enhancements were no longer a luxury; they were a requirement for survival. In the shadows of the megacorporations, a new kind of rebel was rising, armed with nothing but a deck and a dream of a world without walls.',
    date: 'DEC 20, 2025',
    lastEdited: 'FEB 15, 2026',
    isFavorite: false,
    isArchived: false,
    isLocked: false,
    type: 'lightbulb'
  },
  {
    id: '3',
    title: 'Q3 Marketing Strategy',
    preview: 'Our 2026 campaign focuses on the intersection of radical sustainability and uncompromising comfort...',
    content: 'Our 2026 campaign focuses on the intersection of radical sustainability and uncompromising comfort. We aren\'t just selling products; we are advocating for a lifestyle that respects the planet without sacrificing the individual. The narrative should center on "Conscious Luxury," highlighting our use of recycled ocean plastics and fair-trade organic cotton. Social media copy should be punchy, aspirational, and deeply rooted in community values.',
    date: 'OCT 18, 2025',
    lastEdited: 'MAR 05, 2026',
    isFavorite: true,
    isArchived: false,
    isLocked: false,
    type: 'marketing'
  },
  {
    id: '4',
    title: 'The Algorithmic Muse',
    preview: 'Exploring the intersection of artificial intelligence and human creativity in the 21st century...',
    content: 'Exploring the intersection of artificial intelligence and human creativity in the 21st century. How do we define art in the age of algorithms? Is the machine a tool, a collaborator, or a competitor? This blog series will dive deep into the ethics of generative AI, the future of copyright, and the enduring value of the "human touch" in a world of automated perfection.',
    date: 'SEP 15, 2025',
    lastEdited: 'NOV 22, 2025',
    isFavorite: false,
    isArchived: false,
    isLocked: false,
    type: 'bullseye'
  }
];

// --- Components ---

const BottomNav = ({ currentScreen, setScreen }: { currentScreen: Screen, setScreen: (s: Screen) => void }) => {
  const isProjectsActive = currentScreen === 'projects' || currentScreen === 'editor';
  const isProjectsFullActive = currentScreen === 'projects';
  const isProjectsHalfActive = currentScreen === 'editor';

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-8 pb-8 pt-4 bg-white/80 backdrop-blur-xl border-t border-surface-container rounded-t-3xl shadow-[0_-12px_32px_rgba(43,52,55,0.06)]">
      <button 
        onClick={() => setScreen('home')}
        className={`flex flex-col items-center justify-center px-6 py-2 rounded-full transition-all duration-300 ${currentScreen === 'home' ? 'bg-primary-container text-primary' : 'text-on-surface-variant hover:text-primary'}`}
      >
        <Home size={24} fill={currentScreen === 'home' ? 'currentColor' : 'none'} />
        <span className="text-[11px] font-medium mt-1">Home</span>
      </button>
      <button 
        onClick={() => setScreen('projects')}
        className={`flex flex-col items-center justify-center px-6 py-2 rounded-full transition-all duration-300 ${
          isProjectsFullActive ? 'bg-primary-container text-primary' : 
          isProjectsHalfActive ? 'bg-primary-container/40 text-primary/80' : 
          'text-on-surface-variant hover:text-primary'
        }`}
      >
        <FolderOpen 
          size={24} 
          fill={isProjectsFullActive ? 'currentColor' : 'none'} 
          className={isProjectsHalfActive ? 'opacity-80' : ''}
        />
        <span className="text-[11px] font-medium mt-1">My Projects</span>
      </button>
    </nav>
  );
};

const Header = () => (
  <header className="w-full sticky top-0 z-40 bg-gradient-to-b from-surface to-surface-container-low/50 backdrop-blur-md flex justify-between items-center px-6 py-4">
    <div className="flex items-center gap-3">
      <BookOpen className="text-primary" size={24} />
      <h1 className="font-headline font-bold text-primary text-lg tracking-tight">My note asistant</h1>
    </div>
  </header>
);

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isRewriting, setIsRewriting] = useState(false);
  const [customInstruction, setCustomInstruction] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editorMenuOpen, setEditorMenuOpen] = useState<'menu' | 'type' | false>(false);
  const [sortMode, setSortMode] = useState<'date' | 'name' | 'lastEdited'>('lastEdited');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [archiveFilter, setArchiveFilter] = useState<'none' | 'all' | 'only'>('none');
  const [selectedStyle, setSelectedStyle] = useState<string>('Formal');
  const [isCopied, setIsCopied] = useState(false);
  const [passwordModal, setPasswordModal] = useState<{
    isOpen: boolean;
    mode: 'set' | 'enter';
    projectId: string;
    onSuccess: (password?: string) => void;
  }>({
    isOpen: false,
    mode: 'set',
    projectId: '',
    onSuccess: () => {},
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const hasChanges = useMemo(() => {
    if (!selectedProject) return false;
    const original = projects.find(p => p.id === selectedProject.id);
    if (!original) return true; // It's a new project not yet in the list
    
    // Compare relevant fields to detect changes
    return (
      original.title !== selectedProject.title ||
      original.content !== selectedProject.content ||
      original.type !== selectedProject.type ||
      original.isFavorite !== selectedProject.isFavorite ||
      original.isArchived !== selectedProject.isArchived
    );
  }, [selectedProject, projects]);

  const handleNewProject = () => {
    const now = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
    const newProj: Project = {
      id: Date.now().toString(),
      title: 'Untitled Project',
      preview: '',
      content: '',
      date: now,
      lastEdited: now,
      isFavorite: false,
      isArchived: false,
      isLocked: false,
      type: 'blog'
    };
    setSelectedProject(newProj);
    setScreen('editor');
  };

  const handleOpenProject = (proj: Project) => {
    if (proj.isLocked) {
      setPasswordModal({
        isOpen: true,
        mode: 'enter',
        projectId: proj.id,
        onSuccess: (enteredPassword) => {
          if (enteredPassword === proj.password) {
            setSelectedProject(proj);
            setScreen('editor');
            setPasswordModal(prev => ({ ...prev, isOpen: false }));
          } else {
            alert('Incorrect password');
          }
        }
      });
    } else {
      setSelectedProject(proj);
      setScreen('editor');
    }
  };

  const handleSaveProject = () => {
    if (!selectedProject) return;
    
    const now = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
    const updatedProject = { ...selectedProject, lastEdited: now };
    
    setProjects(prev => {
      const exists = prev.find(p => p.id === updatedProject.id);
      if (exists) {
        return prev.map(p => p.id === updatedProject.id ? updatedProject : p);
      }
      return [updatedProject, ...prev];
    });
    setSelectedProject(updatedProject);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();
    const isTxt = fileName.endsWith('.txt');
    const isDocx = fileName.endsWith('.docx');
    const isPdf = fileName.endsWith('.pdf');

    if (!isTxt && !isDocx && !isPdf) {
      alert('Please upload only .txt, .docx, or .pdf files.');
      return;
    }

    setIsProcessing(true);
    try {
      let content = '';
      if (isTxt) {
        content = await file.text();
      } else if (isDocx) {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        content = result.value;
      } else if (isPdf) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n';
        }
        content = fullText;
      }

      const now = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
      const newProj: Project = {
        id: Date.now().toString(),
        title: file.name.replace(/\.(txt|docx|pdf)$/i, ''),
        preview: content.length > 100 ? content.substring(0, 100) + '...' : content,
        content: content,
        date: now,
        lastEdited: now,
        isFavorite: false,
        isArchived: false,
        isLocked: false,
        type: 'blog'
      };
      setProjects(prev => [newProj, ...prev]);
      setSelectedProject(newProj);
      setScreen('editor');
    } catch (error) {
      console.error('File upload error:', error);
      alert('Failed to process file. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload only image files (PNG, JPG).');
      return;
    }

    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const base64 = (event.target?.result as string).split(',')[1];
          const extractedText = await extractTextFromImage(base64, file.type);
          
          const now = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
          const newProj: Project = {
            id: Date.now().toString(),
            title: `${file.name.split('.')[0]} to text`,
            preview: extractedText.length > 100 ? extractedText.substring(0, 100) + '...' : extractedText,
            content: extractedText,
            date: now,
            lastEdited: now,
            isFavorite: false,
            isArchived: false,
            isLocked: false,
            type: 'blog'
          };
          setProjects(prev => [newProj, ...prev]);
          setSelectedProject(newProj);
          setScreen('editor');
        } catch (error) {
          alert("Failed to extract text from image. Please check your API key.");
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert("Failed to read image file.");
      setIsProcessing(false);
    }
  };

  const handleDownloadFile = () => {
    if (!selectedProject) return;
    const blob = new Blob([selectedProject.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedProject.title || 'Untitled'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setProjects(prev => prev.map(p => p.id === id ? { ...p, isFavorite: !p.isFavorite } : p));
    if (selectedProject?.id === id) {
      setSelectedProject({ ...selectedProject, isFavorite: !selectedProject.isFavorite });
    }
    setMenuOpenId(null);
    setEditorMenuOpen(false);
  };

  const toggleArchive = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setProjects(prev => prev.map(p => p.id === id ? { ...p, isArchived: !p.isArchived } : p));
    if (selectedProject?.id === id) {
      setSelectedProject({ ...selectedProject, isArchived: !selectedProject.isArchived });
    }
    setMenuOpenId(null);
    setEditorMenuOpen(false);
  };

  const toggleLock = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const project = projects.find(p => p.id === id);
    if (!project) return;

    if (project.isLocked) {
      setPasswordModal({
        isOpen: true,
        mode: 'enter',
        projectId: id,
        onSuccess: (enteredPassword) => {
          if (enteredPassword === project.password) {
            setProjects(prev => prev.map(p => p.id === id ? { ...p, isLocked: false, password: undefined } : p));
            if (selectedProject?.id === id) {
              setSelectedProject({ ...selectedProject, isLocked: false, password: undefined });
            }
            setPasswordModal(prev => ({ ...prev, isOpen: false }));
          } else {
            alert('Incorrect password');
          }
        }
      });
    } else {
      setPasswordModal({
        isOpen: true,
        mode: 'set',
        projectId: id,
        onSuccess: (newPassword) => {
          if (newPassword) {
            setProjects(prev => prev.map(p => p.id === id ? { ...p, isLocked: true, password: newPassword } : p));
            if (selectedProject?.id === id) {
              setSelectedProject({ ...selectedProject, isLocked: true, password: newPassword });
            }
            setPasswordModal(prev => ({ ...prev, isOpen: false }));
          }
        }
      });
    }
    setMenuOpenId(null);
    setEditorMenuOpen(false);
  };

  const deleteProject = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setProjects(prev => prev.filter(p => p.id !== id));
    if (selectedProject?.id === id) {
      setScreen('projects');
      setSelectedProject(null);
    }
    setMenuOpenId(null);
    setEditorMenuOpen(false);
  };

  const copyProject = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const projectToCopy = projects.find(p => p.id === id);
    if (projectToCopy) {
      const now = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
      const newProj: Project = {
        ...projectToCopy,
        id: Date.now().toString(),
        title: `${projectToCopy.title} (Copy)`,
        date: now,
        lastEdited: now,
        isFavorite: false,
        isArchived: false,
        isLocked: false,
      };
      setProjects(prev => [newProj, ...prev]);
    }
    setMenuOpenId(null);
  };

  const handleProcess = async (type: 'translate' | 'correct' | 'rewrite', style?: string) => {
    if (!selectedProject || isProcessing) return;
    setIsProcessing(true);
    try {
      let result = '';
      if (type === 'translate') {
        result = await translateToEnglish(selectedProject.content);
      } else if (type === 'correct') {
        result = await correctGrammar(selectedProject.content);
      } else if (type === 'rewrite' && style) {
        result = await rewriteText(selectedProject.content, style, customInstruction);
      }
      
      const newPreview = result.length > 100 ? result.substring(0, 100) + '...' : result;
      setSelectedProject({
        ...selectedProject,
        content: result,
        preview: newPreview
      });
      setIsRewriting(false);
    } catch (error) {
      alert("Failed to process text. Please check your API key.");
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredProjects = projects
    .filter(p => 
      (p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
       p.content.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (showOnlyFavorites ? p.isFavorite : true) &&
      (archiveFilter === 'none' ? !p.isArchived : archiveFilter === 'only' ? p.isArchived : true)
    )
    .sort((a, b) => {
      let comparison = 0;
      if (sortMode === 'name') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortMode === 'lastEdited') {
        comparison = new Date(a.lastEdited).getTime() - new Date(b.lastEdited).getTime();
      } else {
        // Created date sort
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const getProjectIcon = (type: Project['type'], size = 20) => {
    switch (type) {
      case 'story': return <BookOpen size={size} />;
      case 'essay': return <History size={size} />;
      case 'marketing': return <Edit3 size={size} />;
      case 'fastener': return <Paperclip size={size} />;
      case 'pin': return <Pin size={size} />;
      case 'heart': return <Heart size={size} />;
      case 'lightbulb': return <Lightbulb size={size} />;
      case 'food': return <Utensils size={size} />;
      case 'money': return <Banknote size={size} />;
      case 'bullseye': return <Target size={size} />;
      case 'music': return <Music size={size} />;
      default: return <FileText size={size} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 overflow-x-hidden">
        <AnimatePresence mode="wait">
          {screen === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="px-6 pt-12 pb-32 flex flex-col items-center canvas-bg min-h-full"
            >
              <div className="text-center mb-12">
                <h2 className="font-headline font-extrabold text-4xl text-on-surface tracking-tight mb-4 leading-tight">
                  Write Better
                </h2>
                <p className="text-on-surface-variant text-lg leading-relaxed max-w-sm mx-auto">
                  From Rough Notes to Refined Text.
                </p>
              </div>

              <input 
                type="file" 
                ref={imageInputRef} 
                onChange={handleImageUpload} 
                accept="image/png, image/jpeg" 
                className="hidden" 
              />
              <button 
                onClick={() => imageInputRef.current?.click()}
                className="group relative flex flex-col items-center justify-center bg-primary text-on-primary rounded-5xl px-12 py-10 shadow-xl hover:scale-[1.02] transition-transform duration-300 mb-16"
              >
                <div className="bg-white/10 p-5 rounded-full mb-4">
                  <Camera size={40} />
                </div>
                <span className="font-headline font-bold text-xl tracking-wide">Take Photo</span>
                <span className="text-xs opacity-80 mt-1">Or Upload PNG, JPG for OCR</span>
              </button>

              <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  accept=".txt,.docx,.pdf" 
                  className="hidden" 
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col p-6 rounded-3xl bg-surface-container-low hover:bg-surface-container-high transition-colors items-center text-center group"
                >
                  <div className="p-3 bg-secondary-container text-on-secondary-container rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                    <Upload size={24} />
                  </div>
                  <span className="font-headline font-bold text-on-surface">Upload File</span>
                  <span className="text-xs text-on-surface-variant mt-1">TXT, DOCX, PDF</span>
                </button>
                <button 
                  onClick={handleNewProject}
                  className="flex flex-col p-6 rounded-3xl bg-surface-container-low hover:bg-surface-container-high transition-colors items-center text-center group"
                >
                  <div className="p-3 bg-tertiary-container text-on-tertiary-container rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                    <PlusCircle size={24} />
                  </div>
                  <span className="font-headline font-bold text-on-surface">New Project</span>
                  <span className="text-xs text-on-surface-variant mt-1">Start from scratch</span>
                </button>
              </div>
            </motion.div>
          )}

          {screen === 'projects' && (
            <motion.div 
              key="projects"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="px-6 pt-6 pb-32 max-w-2xl mx-auto"
            >
              <section className="mb-8">
                <h2 className="font-headline text-3xl font-bold tracking-tight mb-1">My Projects</h2>
                <p className="text-on-surface-variant text-sm">Manage your creative manuscripts and drafts.</p>
              </section>

              <section className="mb-8">
                <div className="bg-surface-container-low rounded-2xl p-3 flex flex-col gap-3">
                  <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" size={20} />
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search projects..."
                      className="w-full bg-surface-container-lowest border-none rounded-xl py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-primary/20 text-on-surface text-sm placeholder:text-outline/60"
                    />
                  </div>
                  <div className="flex items-center gap-2 bg-surface-container-lowest p-1 rounded-xl">
                    <button 
                      onClick={() => {
                        if (sortMode === 'lastEdited') {
                          setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                        } else {
                          setSortMode('lastEdited');
                          setSortOrder('desc');
                        }
                      }}
                      className={`flex-1 px-2 py-1.5 text-[10px] font-semibold rounded-lg transition-colors ${sortMode === 'lastEdited' ? 'text-primary bg-primary-container' : 'text-outline hover:text-on-surface'}`}
                    >
                      Last Edited
                    </button>
                    <button 
                      onClick={() => {
                        if (sortMode === 'date') {
                          setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                        } else {
                          setSortMode('date');
                          setSortOrder('desc');
                        }
                      }}
                      className={`flex-1 px-2 py-1.5 text-[10px] font-semibold rounded-lg transition-colors ${sortMode === 'date' ? 'text-primary bg-primary-container' : 'text-outline hover:text-on-surface'}`}
                    >
                      Created Date
                    </button>
                    <button 
                      onClick={() => {
                        if (sortMode === 'name') {
                          setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                        } else {
                          setSortMode('name');
                          setSortOrder('asc');
                        }
                      }}
                      className={`flex-1 px-2 py-1.5 text-[10px] font-semibold rounded-lg transition-colors ${sortMode === 'name' ? 'text-primary bg-primary-container' : 'text-outline hover:text-on-surface'}`}
                    >
                      Name
                    </button>
                    <button 
                      onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
                      className={`flex-1 px-2 py-1.5 text-xs font-semibold rounded-lg transition-colors ${showOnlyFavorites ? 'text-primary bg-primary-container' : 'text-outline hover:text-on-surface'}`}
                    >
                      Favorites
                    </button>
                    <button 
                      onClick={() => {
                        if (archiveFilter === 'none') setArchiveFilter('all');
                        else if (archiveFilter === 'all') setArchiveFilter('only');
                        else setArchiveFilter('none');
                      }}
                      className={`flex-1 px-2 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1 ${archiveFilter !== 'none' ? 'text-primary bg-primary-container' : 'text-outline hover:text-on-surface'}`}
                    >
                      {archiveFilter === 'only' ? 'Archived' : 'Archive'}
                    </button>
                    <div className="w-px h-4 bg-outline-variant/30 mx-1" />
                    <button 
                      onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                      className={`p-1.5 text-outline hover:text-primary transition-all duration-300 ${sortOrder === 'asc' ? 'rotate-180' : ''}`}
                    >
                      <Filter size={18} />
                    </button>
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-1 gap-4">
                {filteredProjects.map((proj) => (
                  <article 
                    key={proj.id}
                    onClick={() => handleOpenProject(proj)}
                    className={`group relative rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-300 flex items-start gap-4 cursor-pointer border ${
                      proj.isFavorite 
                        ? 'bg-primary-container/10 border-primary/20 shadow-[0_4px_20px_rgba(72,94,139,0.08)]' 
                        : 'bg-surface-container-lowest border-transparent hover:border-primary/10'
                    } ${proj.isArchived ? 'opacity-60 grayscale-[0.3]' : ''} ${menuOpenId === proj.id ? 'z-20' : 'z-0'}`}
                  >
                    <div className="relative">
                      <div className={`p-3 rounded-xl shrink-0 transition-all duration-300 ${
                        proj.isFavorite 
                          ? 'bg-primary text-on-primary shadow-lg shadow-primary/20 scale-105' 
                          : 'bg-primary-container/30 text-primary'
                      }`}>
                        {getProjectIcon(proj.type)}
                      </div>
                    </div>
                    <div className="flex-grow min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <h3 className="font-headline font-bold text-base truncate">{proj.title}</h3>
                          {proj.isLocked && <Lock size={14} className="text-outline shrink-0" />}
                          {proj.isArchived && <Archive size={14} className="text-outline shrink-0" />}
                          {proj.isFavorite && <Star size={14} className="text-primary fill-current shrink-0" />}
                        </div>
                        <div className="relative">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuOpenId(menuOpenId === proj.id ? null : proj.id);
                            }}
                            className="text-outline hover:text-on-surface p-1 rounded-full hover:bg-surface-container transition-colors"
                          >
                            <MoreVertical size={20} />
                          </button>
                          
                          <AnimatePresence>
                            {menuOpenId === proj.id && (
                              <motion.div 
                                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                className="absolute right-0 top-full mt-2 w-48 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/10 py-1 z-50 overflow-hidden"
                              >
                                <button 
                                  onClick={(e) => copyProject(proj.id, e)}
                                  className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-surface-container transition-colors w-full text-left"
                                >
                                  <Copy size={18} className="text-outline" />
                                  Copy
                                </button>
                                <button 
                                  onClick={(e) => toggleFavorite(proj.id, e)}
                                  className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-surface-container transition-colors w-full text-left"
                                >
                                  <Star size={22} className={proj.isFavorite ? "fill-primary text-primary" : "text-outline"} />
                                  {proj.isFavorite ? 'Remove Favorite' : 'Add to Favorite'}
                                </button>
                                <button 
                                  onClick={(e) => toggleArchive(proj.id, e)}
                                  className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-surface-container transition-colors w-full text-left"
                                >
                                  <Archive size={18} className={proj.isArchived ? "fill-primary text-primary" : "text-outline"} />
                                  {proj.isArchived ? 'Restore from Archive' : 'Move to Archive'}
                                </button>
                                <button 
                                  onClick={(e) => toggleLock(proj.id, e)}
                                  className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-surface-container transition-colors w-full text-left"
                                >
                                  {proj.isLocked ? <Unlock size={18} className="text-outline" /> : <Lock size={18} className="text-outline" />}
                                  {proj.isLocked ? 'Unlock Project' : 'Lock Project'}
                                </button>
                                <button 
                                  onClick={(e) => deleteProject(proj.id, e)}
                                  className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-error hover:bg-error-container/10 transition-colors w-full text-left"
                                >
                                  <Trash2 size={18} />
                                  Delete
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                      <p className="text-on-surface-variant text-xs line-clamp-1 mb-3">
                        {proj.isLocked ? '••••••••' : (proj.preview || proj.content || 'No content yet...')}
                      </p>
                      <div className="flex items-center gap-4 text-[10px] font-bold tracking-wider text-secondary uppercase">
                        <div className="flex items-center gap-1.5">
                          <span className="text-outline/60">Last Edited</span>
                          <span className="bg-surface-container px-2 py-0.5 rounded-md">{proj.lastEdited}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-outline/60">Created</span>
                          <span className="bg-surface-container px-2 py-0.5 rounded-md">{proj.date}</span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <button 
                onClick={handleNewProject}
                className="fixed bottom-32 right-6 z-50 flex items-center justify-center bg-primary text-on-primary w-14 h-14 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                <PlusCircle size={24} />
              </button>
            </motion.div>
          )}

          {screen === 'editor' && selectedProject && (
            <motion.div 
              key="editor"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="px-6 pt-8 pb-64 max-w-4xl mx-auto"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <div className="flex-1">
                  <span className="text-[10px] text-on-surface-variant font-bold tracking-widest uppercase">Project Details</span>
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <button 
                        onClick={() => setEditorMenuOpen(editorMenuOpen === 'type' ? false : 'type')}
                        className={`p-3 rounded-2xl transition-all ${
                          selectedProject.isFavorite 
                            ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' 
                            : 'bg-primary-container/30 text-primary'
                        } ${selectedProject.isArchived ? 'opacity-40 grayscale-[0.5]' : ''}`}
                      >
                        {getProjectIcon(selectedProject.type, 32)}
                      </button>
                      
                      <AnimatePresence>
                        {editorMenuOpen === 'type' && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="absolute left-0 top-full mt-2 w-64 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/10 p-2 z-50"
                          >
                            <div className="grid grid-cols-4 gap-2">
                              {(['story', 'essay', 'marketing', 'blog', 'fastener', 'pin', 'heart', 'lightbulb', 'food', 'money', 'bullseye', 'music'] as const).map((t) => (
                                <button 
                                  key={t}
                                  onClick={() => {
                                    setSelectedProject({ ...selectedProject, type: t });
                                    setEditorMenuOpen(false);
                                  }}
                                  className={`flex items-center justify-center p-3 rounded-xl transition-colors ${
                                    selectedProject.type === t ? 'bg-primary text-on-primary' : 'hover:bg-surface-container text-on-surface-variant'
                                  }`}
                                >
                                  {getProjectIcon(t, 20)}
                                </button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <input 
                      type="text"
                      value={selectedProject.title}
                      onChange={(e) => setSelectedProject({ ...selectedProject, title: e.target.value })}
                      className="flex-1 text-4xl font-headline font-bold text-on-surface bg-transparent border-none p-0 focus:ring-0 focus:outline-none min-w-0"
                      placeholder="Enter project title..."
                    />
                    <div className="relative">
                      <button 
                        onClick={() => setEditorMenuOpen(editorMenuOpen === 'menu' ? false : 'menu')}
                        className="p-2 rounded-full hover:bg-surface-container transition-colors"
                      >
                        <MoreVertical size={24} className="text-on-surface-variant" />
                      </button>
                      
                      <AnimatePresence>
                        {editorMenuOpen === 'menu' && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            className="absolute right-0 top-full mt-2 w-48 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/10 py-1 z-50 overflow-hidden"
                          >
                            <button 
                              onClick={() => copyProject(selectedProject.id)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-surface-container transition-colors w-full text-left"
                            >
                              <Copy size={18} className="text-outline" />
                              Copy
                            </button>
                            <button 
                              onClick={() => toggleFavorite(selectedProject.id)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-surface-container transition-colors w-full text-left"
                            >
                              <Star size={22} className={selectedProject.isFavorite ? "fill-primary text-primary" : "text-outline"} />
                              {selectedProject.isFavorite ? 'Remove Favorite' : 'Add to Favorite'}
                            </button>
                            <button 
                              onClick={() => toggleArchive(selectedProject.id)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-surface-container transition-colors w-full text-left"
                            >
                              <Archive size={18} className={selectedProject.isArchived ? "fill-primary text-primary" : "text-outline"} />
                              {selectedProject.isArchived ? 'Restore from Archive' : 'Move to Archive'}
                            </button>
                            <button 
                              onClick={() => toggleLock(selectedProject.id)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-surface-container transition-colors w-full text-left"
                            >
                              {selectedProject.isLocked ? <Unlock size={18} className="text-outline" /> : <Lock size={18} className="text-outline" />}
                              {selectedProject.isLocked ? 'Unlock Project' : 'Lock Project'}
                            </button>
                            <button 
                              onClick={() => deleteProject(selectedProject.id)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-error hover:bg-error-container/10 transition-colors w-full text-left"
                            >
                              <Trash2 size={18} />
                              Delete
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button 
                    onClick={handleDownloadFile}
                    className="flex items-center gap-2 px-5 py-2.5 bg-surface-container rounded-full text-secondary font-medium text-sm hover:bg-surface-container-high transition-colors"
                  >
                    <Download size={18} />
                    Download File
                  </button>
                  <button 
                    onClick={handleSaveProject}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-medium text-sm transition-all duration-300 ${
                      hasChanges 
                        ? 'bg-primary text-on-primary shadow-lg shadow-primary/25 ring-2 ring-primary ring-offset-2 ring-offset-surface scale-105' 
                        : 'bg-surface-container text-secondary hover:bg-surface-container-high'
                    }`}
                  >
                    <FolderPlus size={18} />
                    Save Project
                  </button>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => {
                      if (!selectedProject) return;
                      navigator.clipboard.writeText(selectedProject.content);
                      setIsCopied(true);
                      setTimeout(() => setIsCopied(false), 2000);
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 bg-white/80 backdrop-blur-md rounded-xl shadow-sm border border-outline-variant/10 text-on-surface-variant text-xs font-semibold hover:bg-white transition-all"
                  >
                    {isCopied ? (
                      <>
                        <Check size={14} className="text-primary" />
                        All Copied
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        Copy All
                      </>
                    )}
                  </button>
                </div>
                <div className="editor-gradient min-h-[500px] rounded-3xl p-8 md:p-12 shadow-sm border border-white">
                  <textarea 
                    value={selectedProject.content}
                    onChange={(e) => {
                      const newContent = e.target.value;
                      const newPreview = newContent.length > 100 ? newContent.substring(0, 100) + '...' : newContent;
                      setSelectedProject({ ...selectedProject, content: newContent, preview: newPreview });
                    }}
                    className="w-full h-full min-h-[420px] bg-transparent border-none focus:ring-0 resize-none font-sans text-lg leading-[1.8] text-on-surface placeholder:text-on-surface-variant/30"
                    placeholder="Start your masterpiece here..."
                  />
                </div>
              </div>

              {/* Intelligent Actions Bento */}
              <div className="fixed bottom-[100px] left-0 w-full z-40 px-6 py-4 bg-white/80 backdrop-blur-lg border-t border-surface-container">
                <div className="max-w-4xl mx-auto">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <button 
                      onClick={() => handleProcess('translate')}
                      disabled={isProcessing}
                      className="flex items-center gap-3 p-3 bg-secondary-container/50 rounded-2xl hover:bg-secondary-container transition-all text-left group disabled:opacity-50"
                    >
                      <div className="bg-white p-2.5 rounded-xl shadow-sm group-hover:scale-105 transition-transform flex shrink-0">
                        <Languages size={20} className="text-primary" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-headline font-bold text-on-secondary-container text-sm">Translate to EN</span>
                        <p className="text-[10px] text-on-secondary-container/70">Localization with context</p>
                      </div>
                    </button>
                    <button 
                      onClick={() => handleProcess('correct')}
                      disabled={isProcessing}
                      className="flex items-center gap-3 p-3 bg-primary-container/50 rounded-2xl hover:bg-primary-container transition-all text-left group disabled:opacity-50"
                    >
                      <div className="bg-white p-2.5 rounded-xl shadow-sm group-hover:scale-105 transition-transform flex shrink-0">
                        <Sparkles size={20} className="text-primary" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-headline font-bold text-on-primary-container text-sm">Correct Text</span>
                        <p className="text-[10px] text-on-primary-container/70">Grammar and syntax</p>
                      </div>
                    </button>
                  </div>
                  <button 
                    onClick={() => setIsRewriting(true)}
                    disabled={isProcessing}
                    className="w-full flex items-center gap-3 p-3 bg-tertiary-container/50 rounded-2xl hover:bg-tertiary-container transition-all text-left group disabled:opacity-50"
                  >
                    <div className="bg-white p-2.5 rounded-xl shadow-sm group-hover:scale-105 transition-transform flex shrink-0">
                      <Edit3 size={20} className="text-tertiary" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-headline font-bold text-on-tertiary-container text-sm">Rewrite</span>
                      <p className="text-[10px] text-on-tertiary-container/70">Change tone or simplify structure</p>
                    </div>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BottomNav currentScreen={screen} setScreen={setScreen} />

      {/* Rewrite Bottom Sheet */}
      <AnimatePresence>
        {isRewriting && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsRewriting(false)}
              className="fixed inset-0 bg-on-background/20 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 z-[70] bg-surface-container-lowest rounded-t-[2.5rem] shadow-2xl max-w-2xl mx-auto flex flex-col max-h-[90vh] overflow-hidden"
            >
              <div className="w-12 h-1.5 bg-outline-variant/30 rounded-full mx-auto mt-4 mb-6 shrink-0" />
              <div className="px-8 pb-10 overflow-y-auto no-scrollbar">
                <header className="mb-8">
                  <h2 className="font-headline font-bold text-2xl text-on-surface mb-2">How would you like it rewritten?</h2>
                  <p className="text-on-surface-variant font-medium">Reshape your text in the way that best fits your purpose.</p>
                </header>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  {[
                    { id: 'Formal', icon: <Briefcase size={20} />, label: 'Formal', sub: 'Professional & Polished' },
                    { id: 'Casual', icon: <Smile size={20} />, label: 'Casual', sub: 'Friendly & Relaxed' },
                    { id: 'Short', icon: <Minimize2 size={20} />, label: 'Short', sub: 'Concise & Direct' },
                    { id: 'Descriptive', icon: <Palette size={20} />, label: 'Descriptive', sub: 'Vivid & Detailed' },
                    { id: 'Academic', icon: <GraduationCap size={20} />, label: 'Academic', sub: 'Scholarly & Precise' },
                  ].map((style) => (
                    <button 
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`group flex items-center rounded-2xl transition-all text-left px-4 py-5 gap-3 border-2 ${
                        selectedStyle === style.id 
                          ? 'bg-primary-container border-primary shadow-sm' 
                          : 'bg-surface-container-low border-transparent hover:bg-surface-container-high'
                      }`}
                    >
                      <div className={`p-3 rounded-xl transition-colors ${
                        selectedStyle === style.id ? 'bg-primary text-on-primary' : 'bg-white text-primary group-hover:bg-primary/10'
                      }`}>
                        {style.icon}
                      </div>
                      <div>
                        <span className={`block font-headline font-bold text-sm ${
                          selectedStyle === style.id ? 'text-primary' : 'text-on-surface'
                        }`}>{style.label}</span>
                        <span className="text-[10px] text-on-surface-variant font-medium">{style.sub}</span>
                      </div>
                    </button>
                  ))}
                </div>

                <button 
                  onClick={() => setSelectedStyle('AI Custom')}
                  className={`w-full mb-10 overflow-hidden rounded-2xl border-2 transition-all text-left ${
                    selectedStyle === 'AI Custom' 
                      ? 'border-primary bg-primary/10 shadow-sm' 
                      : 'border-transparent bg-surface-container-low hover:bg-surface-container-high'
                  }`}
                >
                  <div className="flex items-center px-4 py-5 gap-3">
                    <div className={`p-3 rounded-xl transition-colors ${
                      selectedStyle === 'AI Custom' ? 'bg-primary text-on-primary' : 'bg-white text-primary'
                    }`}>
                      <Wand2 size={20} />
                    </div>
                    <div>
                      <span className={`block font-headline font-bold text-sm ${
                        selectedStyle === 'AI Custom' ? 'text-primary' : 'text-on-surface'
                      }`}>AI Custom</span>
                      <span className="text-[10px] text-on-surface-variant font-medium">Your own rules</span>
                    </div>
                  </div>
                  <div className={`p-1 border-t transition-colors ${
                    selectedStyle === 'AI Custom' ? 'border-primary/20' : 'border-transparent'
                  }`}>
                    <input 
                      type="text"
                      value={customInstruction}
                      onChange={(e) => {
                        setCustomInstruction(e.target.value);
                        setSelectedStyle('AI Custom');
                      }}
                      onFocus={() => setSelectedStyle('AI Custom')}
                      className="w-full bg-transparent border-none focus:ring-0 px-5 py-4 text-on-surface placeholder:text-outline font-medium text-sm"
                      placeholder="Explain this to a five year old..."
                    />
                  </div>
                </button>

                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setIsRewriting(false)}
                    className="flex-1 py-4 px-6 rounded-full font-headline font-bold text-secondary bg-surface-container hover:bg-surface-container-high transition-colors"
                  >
                    Back
                  </button>
                  <button 
                    onClick={() => handleProcess('rewrite', selectedStyle)}
                    className="flex-[2] py-4 px-6 rounded-full font-headline font-bold text-on-primary bg-primary shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white/60 backdrop-blur-md z-[100] flex flex-col items-center justify-center"
          >
            <div className="relative">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full"
              />
              <Sparkles className="absolute inset-0 m-auto text-primary animate-pulse" size={24} />
            </div>
            <p className="mt-6 font-headline font-bold text-primary animate-pulse">Text Asistant is thinking...</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {passwordModal.isOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[110] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-headline font-bold text-on-surface">
                  {passwordModal.mode === 'set' ? 'Set Password' : 'Enter Password'}
                </h3>
                <button 
                  onClick={() => setPasswordModal(prev => ({ ...prev, isOpen: false }))} 
                  className="p-2 hover:bg-surface-container rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <p className="text-sm text-on-surface-variant mb-6">
                {passwordModal.mode === 'set' 
                  ? 'Choose a password to lock this project. You will need it to access the content later.' 
                  : 'This project is locked. Please enter the password to continue.'}
              </p>

              <input 
                type="password"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const val = (e.target as HTMLInputElement).value;
                    if (val) passwordModal.onSuccess(val);
                  }
                }}
                placeholder="Password..."
                className="w-full px-4 py-3 bg-surface-container rounded-xl border border-outline-variant/20 focus:ring-2 focus:ring-primary focus:outline-none mb-6"
              />

              <div className="flex gap-3">
                <button 
                  onClick={() => setPasswordModal(prev => ({ ...prev, isOpen: false }))}
                  className="flex-1 px-4 py-3 rounded-xl font-semibold text-on-surface-variant hover:bg-surface-container transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={(e) => {
                    const input = e.currentTarget.parentElement?.previousElementSibling as HTMLInputElement;
                    if (input.value) passwordModal.onSuccess(input.value);
                  }}
                  className="flex-1 px-4 py-3 bg-primary text-on-primary rounded-xl font-semibold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

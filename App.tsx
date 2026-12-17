
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import HomeScreen from './screens/HomeScreen';
import SearchScreen from './screens/SearchScreen';
import MyTrailScreen from './screens/MyTrailScreen';
import DownloadsScreen from './screens/DownloadsScreen';
import ProfileScreen from './screens/ProfileScreen';
import CourseDetails from './screens/CourseDetails';
import CategoryView from './screens/CategoryView';
import VideoPlayerScreen from './screens/VideoPlayerScreen';
import PdfViewerScreen from './screens/PdfViewerScreen';
import AuthScreen from './screens/AuthScreen';
import LandingPage from './screens/LandingPage';
import Preloader from './components/Preloader';
import VirtualTutorAssistant from './components/VirtualTutorAssistant';
import { COURSES } from './constants';
import { Course, Category, Lesson, Material } from './types';

type AppState = 'loading' | 'landing' | 'transition_to_auth' | 'auth' | 'app';

const AUTH_SESSION_KEY = 'cerclehub_auth_session';
const ACTIVE_TAB_KEY = 'cerclehub_active_tab';
const SELECTED_COURSE_KEY = 'cerclehub_selected_course';
const SELECTED_CATEGORY_KEY = 'cerclehub_selected_category';

const isSessionAuthenticated = (): boolean => {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return parsed?.isLoggedIn === true;
  } catch {
    return false;
  }
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(() =>
    isSessionAuthenticated() ? 'app' : 'loading'
  );
  const [activeTab, setActiveTab] = useState<string>(() => {
    try {
      return localStorage.getItem(ACTIVE_TAB_KEY) || 'home';
    } catch {
      return 'home';
    }
  });
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SELECTED_COURSE_KEY) || null;
    } catch {
      return null;
    }
  });
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(() => {
    try {
      const saved = localStorage.getItem(SELECTED_CATEGORY_KEY);
      return saved ? (saved as Category) : null;
    } catch {
      return null;
    }
  });
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  
  // Platform Detection
  const [isLandscape, setIsLandscape] = useState(false);
  const [isMobile, setIsMobile] = useState(true); 
  
  // Global Downloads State
  const [downloadedIds, setDownloadedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('cerclehub_downloads');
    return saved ? JSON.parse(saved) : [];
  });

  // Global My List (Favorites) State
  const [myListIds, setMyListIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('cerclehub_mylist');
    return saved ? JSON.parse(saved) : [];
  });

  // Scroll reset - Garante que a tela carregue do topo ao navegar
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.body.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [activeTab, selectedCourseId, selectedCategory, selectedLesson, selectedMaterial, appState]);

  useEffect(() => {
    localStorage.setItem('cerclehub_downloads', JSON.stringify(downloadedIds));
  }, [downloadedIds]);

  useEffect(() => {
    localStorage.setItem('cerclehub_mylist', JSON.stringify(myListIds));
  }, [myListIds]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_TAB_KEY, activeTab);
    } catch {
      // Ignored
    }
  }, [activeTab]);

  useEffect(() => {
    try {
      if (selectedCourseId) {
        localStorage.setItem(SELECTED_COURSE_KEY, selectedCourseId);
      } else {
        localStorage.removeItem(SELECTED_COURSE_KEY);
      }
    } catch {
      // Ignored
    }
  }, [selectedCourseId]);

  useEffect(() => {
    try {
      if (selectedCategory) {
        localStorage.setItem(SELECTED_CATEGORY_KEY, selectedCategory);
      } else {
        localStorage.removeItem(SELECTED_CATEGORY_KEY);
      }
    } catch {
      // Ignored
    }
  }, [selectedCategory]);

  // Initial Load Flow (only when not already authenticated)
  useEffect(() => {
    if (isSessionAuthenticated()) {
      setAppState('app');
      return;
    }
    const timer = setTimeout(() => {
      setAppState((prev) => (prev === 'loading' ? 'landing' : prev));
    }, 3500);
    return () => clearTimeout(timer);
  }, []);

  // Responsive & Orientation Logic
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const mobileBreakpoint = 768; 
      const mobileStatus = width < mobileBreakpoint;
      setIsMobile(mobileStatus);
      setIsLandscape(width > height);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const handleToggleDownload = (id: string) => {
    setDownloadedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleRemoveDownload = (id: string) => {
    setDownloadedIds(prev => prev.filter(item => item !== id));
  };

  const handleToggleMyList = (id: string) => {
    setMyListIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleCourseClick = (id: string) => {
    setSelectedCourseId(id);
    setSelectedLesson(null);
    setSelectedMaterial(null);
  };

  const handleCategoryClick = (category: Category) => {
    setSelectedCategory(category);
    setSelectedCourseId(null);
    setSelectedLesson(null);
  };

  const handleLessonClick = (lesson: Lesson) => {
    setSelectedLesson(lesson);
  };

  const handleMaterialClick = (material: Material) => {
    setSelectedMaterial(material);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(AUTH_SESSION_KEY);
      localStorage.removeItem(ACTIVE_TAB_KEY);
      localStorage.removeItem(SELECTED_COURSE_KEY);
      localStorage.removeItem(SELECTED_CATEGORY_KEY);
    } catch {
      // Ignored
    }
    setAppState('auth'); // Redireciona para a tela de Login apenas após confirmação
    setActiveTab('home');
    setSelectedCourseId(null);
    setSelectedCategory(null);
    setSelectedLesson(null);
    setSelectedMaterial(null);
  };

  // Transition from Landing to Auth
  const handleEnterAuth = () => {
    if (isSessionAuthenticated()) {
      setAppState('app');
      return;
    }
    setAppState('transition_to_auth');
    setTimeout(() => {
        setAppState('auth');
    }, 500);
  };

  const handleLogin = () => {
    try {
      localStorage.setItem(
        AUTH_SESSION_KEY,
        JSON.stringify({ isLoggedIn: true, loggedInAt: new Date().toISOString() })
      );
    } catch {
      // Ignored
    }
    setAppState('app');
    setActiveTab('home');
  };

  // Logic to handle back navigation in hierarchical views
  const handleBack = () => {
    if (selectedLesson) {
        setSelectedLesson(null);
        return;
    }
    if (selectedMaterial) {
        setSelectedMaterial(null);
        return;
    }
    if (selectedCourseId) {
        // Logica para voltar: Curso -> Categoria -> Home
        const course = COURSES.find(c => c.id === selectedCourseId);
        
        // Se temos um curso e não estamos vindo de uma categoria (ou seja, via home ou busca),
        // vamos para a categoria.
        if (course && !selectedCategory) {
            setSelectedCategory(course.category);
        }
        // Se já estamos filtrados por categoria, ao remover o curso, voltaremos para a view da categoria.
        
        setSelectedCourseId(null);
        return;
    }
    if (selectedCategory) {
        setSelectedCategory(null);
        return;
    }
  };

  const renderContent = () => {
    if (selectedLesson) {
        const course = COURSES.find(c => c.modules?.some(m => m.lessons.some(l => l.id === selectedLesson.id)));
        const module = course?.modules?.find(m => m.lessons.some(l => l.id === selectedLesson.id));
        return (
            <VideoPlayerScreen 
                lesson={selectedLesson} 
                courseTitle={course?.title || ''}
                moduleTitle={module?.title || ''}
                onBack={() => setSelectedLesson(null)} 
            />
        );
    }

    if (selectedMaterial) {
        return (
            <PdfViewerScreen 
                material={selectedMaterial} 
                isDownloaded={downloadedIds.includes(selectedMaterial.id)}
                onDownloadToggle={() => handleToggleDownload(selectedMaterial.id)}
                onBack={() => setSelectedMaterial(null)} 
            />
        );
    }

    if (selectedCourseId) {
        const course = COURSES.find(c => c.id === selectedCourseId);
        if (!course) return null;
        return (
            <CourseDetails 
                course={course} 
                downloadedIds={downloadedIds}
                myListIds={myListIds}
                onBack={handleBack}
                onLessonClick={handleLessonClick}
                onMaterialClick={handleMaterialClick}
                onRemoveDownload={handleRemoveDownload}
                onToggleMyList={handleToggleMyList}
            />
        );
    }

    if (selectedCategory) {
        return (
            <CategoryView 
                category={selectedCategory} 
                onBack={() => setSelectedCategory(null)}
                onCourseClick={handleCourseClick} 
            />
        );
    }

    switch (activeTab) {
        case 'home':
            return (
                <HomeScreen 
                    onCourseClick={handleCourseClick} 
                    onCategoryClick={handleCategoryClick} 
                    myListIds={myListIds}
                    onToggleMyList={handleToggleMyList}
                />
            );
        case 'search':
            return <SearchScreen onCourseClick={handleCourseClick} />;
        case 'assistant':
            return <VirtualTutorAssistant />;
        case 'downloads':
            return <DownloadsScreen downloadedIds={downloadedIds} onRemoveDownload={handleRemoveDownload} onMaterialClick={handleMaterialClick} />;
        case 'trail':
            return <MyTrailScreen />;
        case 'profile':
            return <ProfileScreen onLogout={handleLogout} />;
        default:
            return (
                <HomeScreen 
                    onCourseClick={handleCourseClick} 
                    onCategoryClick={handleCategoryClick} 
                    myListIds={myListIds}
                    onToggleMyList={handleToggleMyList}
                />
            );
    }
  };

  if (appState === 'loading') return <Preloader />;

  if (appState === 'landing' || appState === 'transition_to_auth') {
     return (
        <div className={`transition-opacity duration-500 ${appState === 'transition_to_auth' ? 'opacity-0' : 'opacity-100'}`}>
            <LandingPage onEnter={handleEnterAuth} />
        </div>
     );
  }

  if (appState === 'auth') {
    return <AuthScreen onLogin={handleLogin} onBack={() => setAppState('landing')} />;
  }

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={(tab) => {
        setActiveTab(tab);
        setSelectedCourseId(null);
        setSelectedCategory(null);
        setSelectedLesson(null);
        setSelectedMaterial(null);
      }} 
      onLogout={handleLogout}
      isMobile={isMobile}
      hideNav={!!selectedLesson || !!selectedMaterial}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;

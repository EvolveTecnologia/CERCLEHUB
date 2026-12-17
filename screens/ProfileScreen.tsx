import React, { useState, useEffect, useRef } from 'react';
import { 
  CreditCard, ShieldCheck, HelpCircle, 
  LogOut, Settings, Award, ChevronLeft, 
  ChevronRight, Camera, CheckCircle2, Smartphone, Download 
} from 'lucide-react';
import { UserProfile, Certificate } from '../types';

import AccountScreen from './profile/AccountScreen';
import CertificatesScreen from './profile/CertificatesScreen';
import LegalScreen from './profile/LegalScreen';
import SupportScreen from './profile/SupportScreen';
import SettingsScreen from './profile/SettingsScreen';
import { CertificateViewerModal } from '../components/CertificateViewerModal';
import { useLanguage } from '../contexts/LanguageContext';
import { usePWAInstall } from '../components/usePWAInstall';
import { PWAInstallModal } from '../components/PWAInstallModal';

type SubViewType = 'account' | 'certs' | 'privacy' | 'support' | 'settings';

interface ProfileScreenProps {
  onLogout: () => void;
}

const DEFAULT_USER: UserProfile = {
  name: 'Placide Baundja Ikuba',
  email: 'placide.baundja@cerclehub.cd',
  cpf: 'CD-KN-89241',
  avatar: '/perfil.jpg',
  level: 12,
  badges: ['Certifié', 'Pionnier'],
  plan: 'Abonnement Professionnel',
  phone: '+243 820 145 892',
  title: 'Cadre Dirigeant & Chef de Projet Digital',
  bio: 'Professionnel engagé dans la transformation digitale et l\'innovation managériale en RDC. Passionné par l\'Agile, l\'Industrie 4.0 et l\'impact durable.',
  city: 'Kinshasa, Gombe',
  address: 'Immeuble Swiss Mart, Boulevard du 30 Juin (Arrêt Sabena)',
  skills: ['Management Agile', 'Transformation Digitale', 'Leadership Stratégique', 'Data & IA']
};

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ onLogout }) => {
  const { tr, t } = useLanguage();
  const pwa = usePWAInstall();
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);

  // Desktop defaults to 'account', mobile starts with null (showing menu list)
  const [activeSubView, setActiveSubView] = useState<SubViewType | null>(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      return 'account';
    }
    return null;
  });

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const headerFileInputRef = useRef<HTMLInputElement>(null);

  // User Profile loaded from LocalStorage
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('cerclehub_user_profile');
    if (saved) {
      try {
        return { ...DEFAULT_USER, ...JSON.parse(saved) };
      } catch {
        // Fallback
      }
    }
    return DEFAULT_USER;
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleUserUpdate = (updated: UserProfile) => {
    setUser(updated);
    try {
      localStorage.setItem('cerclehub_user_profile', JSON.stringify(updated));
    } catch {
      // Ignored
    }
  };

  // Header quick photo upload
  const handleHeaderPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        const updated = { ...user, avatar: result };
        handleUserUpdate(updated);
        showToast(t('Photo de profil mise à jour avec succès !', 'Profile photo updated successfully!'));
      }
    };
    reader.readAsDataURL(file);
  };

  // Responsive synchronization
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && activeSubView === null) {
        setActiveSubView('account');
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeSubView]);

  const menuItems = [
    { id: 'account' as SubViewType, label: tr('profile.account'), icon: CreditCard, subtitle: tr('profile.accountSub') },
    { id: 'certs' as SubViewType, label: tr('profile.certs'), icon: Award, subtitle: tr('profile.certsSub') },
    { id: 'privacy' as SubViewType, label: tr('profile.legal'), icon: ShieldCheck, subtitle: tr('profile.legalSub') },
    { id: 'support' as SubViewType, label: tr('profile.support'), icon: HelpCircle, subtitle: tr('profile.supportSub') },
    { id: 'settings' as SubViewType, label: tr('profile.settings'), icon: Settings, subtitle: tr('profile.settingsSub') },
  ];

  const renderActiveScreen = () => {
    const currentView = activeSubView || 'account';
    switch (currentView) {
      case 'account':
        return <AccountScreen user={user} onUpdate={handleUserUpdate} />;
      case 'certs':
        return <CertificatesScreen userName={user.name} onViewCertificate={setSelectedCert} />;
      case 'privacy':
        return <LegalScreen />;
      case 'support':
        return <SupportScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <AccountScreen user={user} onUpdate={handleUserUpdate} />;
    }
  };

  const MobileHeader = ({ title, onBack }: { title: string, onBack: () => void }) => (
    <div className="px-4 py-3.5 border-b border-white/10 flex items-center gap-3 bg-[#122C34] sticky top-0 z-50 md:hidden shadow-md">
      <button 
        onClick={onBack} 
        className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors cursor-pointer text-white"
        aria-label={t('Retour au menu profil', 'Back to profile menu')}
      >
        <ChevronLeft size={20} />
      </button>
      <div className="min-w-0 flex-1 pr-10">
        <h2 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider truncate">
          {title}
        </h2>
        <span className="text-[10px] text-[#0E98A8] font-semibold block truncate">
          {t('Espace Apprenant Cercle Hub', 'Cercle Hub Learner Space')}
        </span>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#122C34] overflow-hidden text-white">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-[130] bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-400 animate-in slide-in-from-top duration-300">
          <CheckCircle2 size={18} className="text-white shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Hidden file input for header photo change */}
      <input 
        type="file" 
        ref={headerFileInputRef} 
        onChange={handleHeaderPhotoChange} 
        accept="image/*" 
        className="hidden" 
      />

      {/* ===================== MOBILE VIEW ===================== */}
      {activeSubView !== null && (
        <div className="md:hidden fixed inset-0 bg-[#122C34] z-[60] flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
          <MobileHeader 
            title={menuItems.find(i => i.id === activeSubView)?.label || tr('profile.account')} 
            onBack={() => setActiveSubView(null)} 
          />
          <div className="flex-1 overflow-y-auto hide-scrollbar overscroll-contain">
            {renderActiveScreen()}
          </div>
        </div>
      )}

      {/* ===================== SIDEBAR (MOBILE MENU + DESKTOP MASTER) ===================== */}
      <div className="w-full md:w-[340px] lg:w-[380px] md:border-r border-white/10 overflow-y-auto h-full bg-[#122C34] relative z-10 hide-scrollbar overscroll-contain shrink-0 flex flex-col">
        
        {/* Profile Header */}
        <div className="pt-16 sm:pt-20 md:pt-16 pb-6 px-6 text-center bg-gradient-to-b from-[#1A2B32] to-[#122C34] border-b border-white/5 relative">
          
          {/* Avatar with Camera Overlay */}
          <div className="relative inline-block mb-3 group">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-[#0A7A94] shadow-2xl mx-auto flex items-center justify-center bg-[#1A2B32]">
              <img 
                src={user.avatar} 
                className="w-full h-full rounded-full object-cover object-center aspect-square" 
                alt={user.name}
              />
            </div>

            {/* Quick Upload Action */}
            <button
              onClick={() => headerFileInputRef.current?.click()}
              className="absolute bottom-0 right-0 bg-[#F26522] hover:bg-[#EE591D] p-1.5 rounded-full text-white shadow-md border-2 border-[#122C34] cursor-pointer transition-transform hover:scale-110 active:scale-95"
              title={t('Changer la photo de profil', 'Change profile photo')}
            >
              <Camera size={13} />
            </button>
          </div>

          <h1 className="text-base sm:text-lg font-black tracking-tight text-white mb-0.5 uppercase truncate">
            {user.name}
          </h1>
          <p className="text-[11px] text-[#0E98A8] font-bold uppercase tracking-wider">
            {t(user.plan, 'Professional Subscription')}
          </p>
          <span className="inline-block mt-1.5 px-3 py-0.5 rounded-full bg-[#0A7A94]/20 border border-[#0A7A94]/30 text-[10px] font-semibold text-gray-300">
            {tr('profile.level')} {user.level} • 4 {tr('profile.certsCount')}
          </span>
        </div>

        {/* Navigation Menu Cards */}
        <div className="p-4 space-y-2 flex-1 pb-36 md:pb-24">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSubView === item.id;
            return (
              <button 
                key={item.id} 
                onClick={() => setActiveSubView(item.id)}
                className={`w-full flex items-center justify-between p-3.5 rounded-2xl transition-all border text-left cursor-pointer group ${
                  isActive 
                    ? 'bg-gradient-to-r from-[#0A7A94] to-[#0A7A94]/80 border-[#0E98A8] text-white shadow-lg shadow-[#0A7A94]/25 scale-[1.01]' 
                    : 'bg-[#1A2B32]/70 border-white/5 text-gray-200 hover:bg-[#1A2B32] hover:border-white/10 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`p-2.5 rounded-xl transition-colors shrink-0 ${
                    isActive 
                      ? 'bg-white/20 text-white shadow-sm' 
                      : 'bg-white/5 text-gray-400 group-hover:text-white group-hover:bg-white/10'
                  }`}>
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs font-bold tracking-wide truncate">
                      {item.label}
                    </span>
                    <span className={`text-[10px] block truncate ${
                      isActive ? 'text-white/80' : 'text-gray-400'
                    }`}>
                      {item.subtitle}
                    </span>
                  </div>
                </div>
                
                <ChevronRight 
                  size={15} 
                  className={`shrink-0 transition-transform ${
                    isActive ? 'text-white translate-x-0.5' : 'text-gray-500 group-hover:text-gray-300'
                  }`} 
                />
              </button>
            );
          })}

          {/* Install App Button placed BELOW menu cards and directly ABOVE Logout */}
          <div className="pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => setIsInstallModalOpen(true)}
              className="w-full py-3 px-3.5 bg-gradient-to-r from-[#0A7A94]/25 via-[#0E98A8]/15 to-[#F26522]/20 hover:from-[#0A7A94]/40 hover:to-[#F26522]/30 border border-[#0E98A8]/35 hover:border-[#F26522]/50 rounded-2xl flex items-center justify-between transition-all group shadow-md text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0A7A94] to-[#0E98A8] flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform shadow">
                  <Smartphone size={17} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white tracking-wide truncate">
                      {tr('auth.installBtnTitle')}
                    </span>
                    <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 bg-[#F26522] text-white rounded-md shrink-0">
                      PWA
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-300 truncate">{tr('auth.installBtnSub')}</p>
                </div>
              </div>
              <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-gray-300 group-hover:text-white group-hover:bg-[#0A7A94] transition-colors shrink-0">
                <Download size={14} />
              </div>
            </button>
          </div>

          {/* Logout Button */}
          <button 
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-3.5 p-3.5 mt-2 text-red-400 hover:bg-red-500/10 rounded-2xl transition-all border border-transparent hover:border-red-500/20 group cursor-pointer"
          >
            <div className="p-2.5 bg-red-500/10 rounded-xl group-hover:bg-red-500/20 text-red-400 shrink-0">
              <LogOut size={18} />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider">{tr('profile.logout')}</span>
          </button>
        </div>
      </div>

      {/* ===================== DESKTOP DETAIL CONTENT PANE ===================== */}
      <div className="hidden md:flex flex-1 flex-col bg-[#122C34] overflow-hidden relative">
        <div className="flex-1 overflow-y-auto hide-scrollbar relative z-10 overscroll-contain">
          {renderActiveScreen()}
        </div>
      </div>

      {/* Certificate Viewer Modal */}
      <CertificateViewerModal 
        certificate={selectedCert}
        userName={user.name}
        onClose={() => setSelectedCert(null)}
      />

      {/* PWA Install Modal (Android & iOS automatic installation) */}
      <PWAInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        isInstallable={pwa.isInstallable}
        isInstalled={pwa.isInstalled}
        isIOS={pwa.isIOS}
        isAndroid={pwa.isAndroid}
        onInstall={pwa.install}
      />

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#1A2B32] border border-white/10 p-8 rounded-3xl w-full max-w-sm space-y-5 text-center shadow-2xl text-white">
            <div className="w-14 h-14 bg-red-500/15 text-red-400 rounded-full flex items-center justify-center mx-auto border border-red-500/30">
              <LogOut size={26} />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold uppercase tracking-tight">{tr('profile.logoutTitle')}</h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                {tr('profile.logoutDesc')}
              </p>
            </div>
            <div className="flex flex-col gap-2.5 pt-2">
              <button 
                onClick={() => { setShowLogoutConfirm(false); onLogout(); }}
                className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
              >
                {tr('profile.confirmLogout')}
              </button>
              <button 
                onClick={() => setShowLogoutConfirm(false)}
                className="w-full py-3.5 bg-white/10 hover:bg-white/15 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                {tr('profile.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProfileScreen;

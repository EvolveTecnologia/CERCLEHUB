import React, { useState, useEffect } from 'react';
import {
  X,
  Smartphone,
  Tablet,
  CheckCircle2,
  Download,
  Loader2,
  ExternalLink,
  MoreVertical,
  Share2,
} from 'lucide-react';
import { Logo } from './Logo';
import { InstallResult } from './usePWAInstall';
import { useLanguage } from '../contexts/LanguageContext';
import { useNotifications } from '../contexts/NotificationContext';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  onInstall: (platform?: 'android' | 'ios') => Promise<InstallResult>;
}

type ModalStatus =
  | 'choose'
  | 'installing'
  | 'done'
  | 'iframe-blocked'
  | 'android-browser-menu'
  | 'ios-safari-menu';

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  onClose,
  isInstalled,
  isIOS,
  onInstall,
}) => {
  const { tr, t } = useLanguage();
  const { sendNotification } = useNotifications();

  const [selectedPlatform, setSelectedPlatform] = useState<'android' | 'ios'>(
    isIOS ? 'ios' : 'android'
  );
  const [status, setStatus] = useState<ModalStatus>('choose');

  useEffect(() => {
    if (isOpen) {
      setStatus('choose');
      setSelectedPlatform(isIOS ? 'ios' : 'android');
    }
  }, [isOpen, isIOS]);

  if (!isOpen) return null;

  const handleAutomaticInstall = async () => {
    setStatus('installing');

    try {
      // Call immediately without any prior await so Chrome/Safari preserves the user tap gesture
      const result = await onInstall(selectedPlatform);

      if (result.success) {
        setStatus('done');
        sendNotification({
          category: 'system',
          titleFr: 'Application Cercle Hub Installée',
          titleEn: 'Cercle Hub App Installed',
          bodyFr: `L'application a été installée sur votre appareil ${selectedPlatform === 'ios' ? 'iOS' : 'Android'}.`,
          bodyEn: `The application has been installed on your ${selectedPlatform === 'ios' ? 'iOS' : 'Android'} device.`,
        });
      } else if (result.mode === 'dismissed') {
        setStatus('choose');
      } else if (result.mode === 'iframe-blocked') {
        setStatus('iframe-blocked');
      } else if (result.mode === 'android-browser-menu') {
        setStatus('android-browser-menu');
      } else if (result.mode === 'ios-safari-menu') {
        setStatus('ios-safari-menu');
      } else {
        setStatus('choose');
      }
    } catch {
      setStatus('choose');
    }
  };

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <div className="fixed inset-0 z-[220] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="w-full max-w-md bg-[#122C34] border border-[#0A7A94]/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-white animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-5 bg-[#1A2B32] border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center p-1.5 shadow-md shrink-0">
              <Logo variant="icon-only" className="w-full h-full" />
            </div>
            <div>
              <h2 className="text-sm font-black tracking-wide text-white uppercase">
                {tr('pwa.modalTitle')}
              </h2>
              <span className="text-[10px] text-[#0E98A8] font-bold uppercase tracking-wider">
                Cercle Hub Official App
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-300 hover:text-white transition-colors cursor-pointer"
            aria-label={tr('pwa.close')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {status === 'done' ? (
            <div className="py-4 text-center space-y-4 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mx-auto text-emerald-400 shadow-lg">
                <CheckCircle2 size={36} />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-black uppercase text-white">
                  {tr('pwa.completedTitle')}
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed max-w-xs mx-auto">
                  {tr('pwa.completedDesc')}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg"
              >
                OK
              </button>
            </div>
          ) : status === 'installing' ? (
            <div className="py-8 text-center space-y-4 animate-in fade-in duration-200">
              <div className="w-16 h-16 rounded-full bg-[#0A7A94]/20 border border-[#0E98A8]/40 flex items-center justify-center mx-auto">
                <Loader2 size={32} className="text-[#0E98A8] animate-spin" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black uppercase text-white">
                  {tr('pwa.installing')}
                </h3>
                <p className="text-xs text-gray-400">
                  {selectedPlatform === 'android'
                    ? t('Lancement de l’installation Android...', 'Launching Android installation...')
                    : t('Lancement de l’installation iOS...', 'Launching iOS installation...')}
                </p>
              </div>
            </div>
          ) : status === 'iframe-blocked' ? (
            <div className="py-3 text-center space-y-4 animate-in fade-in duration-200">
              <div className="w-14 h-14 rounded-full bg-[#F26522]/20 border border-[#F26522]/40 flex items-center justify-center mx-auto text-[#F26522]">
                <ExternalLink size={26} />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-black uppercase text-white">
                  {t('Ouvrir dans le navigateur', 'Open in Device Browser')}
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed max-w-xs mx-auto">
                  {t(
                    "L'installation directe nécessite d'ouvrir l'application dans Chrome ou Safari.",
                    'Direct installation requires opening the app directly in Chrome or Safari.'
                  )}
                </p>
              </div>
              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 bg-gradient-to-r from-[#F26522] to-[#EE591D] text-white font-black rounded-2xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl"
              >
                <ExternalLink size={16} />
                <span>{t('Ouvrir et Installer', 'Open & Install')}</span>
              </a>
            </div>
          ) : status === 'android-browser-menu' ? (
            <div className="py-3 text-center space-y-4 animate-in fade-in duration-200">
              <div className="w-14 h-14 rounded-full bg-[#0A7A94]/25 border border-[#0E98A8]/40 flex items-center justify-center mx-auto text-[#0E98A8]">
                <MoreVertical size={28} />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-black uppercase text-white">
                  {t('Confirmation Android requise', 'Android Browser Action')}
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed max-w-xs mx-auto">
                  {t(
                    'Appuyez sur le bouton menu ⋮ de votre navigateur Chrome et sélectionnez « Installer l’application ».',
                    'Tap your Chrome browser menu ⋮ and select "Install app" to create the home screen icon.'
                  )}
                </p>
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={handleAutomaticInstall}
                  className="flex-1 py-3 bg-[#0A7A94] hover:bg-[#0E98A8] text-white font-bold rounded-2xl text-xs uppercase tracking-wider cursor-pointer"
                >
                  {t('Réessayer', 'Retry')}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl text-xs uppercase tracking-wider cursor-pointer"
                >
                  {tr('pwa.close')}
                </button>
              </div>
            </div>
          ) : status === 'ios-safari-menu' ? (
            <div className="py-3 text-center space-y-4 animate-in fade-in duration-200">
              <div className="w-14 h-14 rounded-full bg-[#F26522]/20 border border-[#F26522]/40 flex items-center justify-center mx-auto text-[#F26522]">
                <Share2 size={26} />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-black uppercase text-white">
                  {t('Action Safari iPhone / iPad', 'iPhone / iPad Safari Action')}
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed max-w-xs mx-auto">
                  {t(
                    'Dans Safari, appuyez sur Partager puis « Sur l’écran d’accueil » pour ajouter l’icône Cercle Hub.',
                    'In Safari, tap Share then "Add to Home Screen" to add the Cercle Hub icon.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl text-xs uppercase tracking-wider cursor-pointer"
              >
                OK
              </button>
            </div>
          ) : (
            <>
              {isInstalled && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-3 text-emerald-300">
                  <CheckCircle2 size={20} className="shrink-0 text-emerald-400" />
                  <div className="text-xs">
                    <p className="font-bold">{tr('pwa.alreadyTitle')}</p>
                    <p className="text-[11px] text-emerald-200/80">{tr('pwa.alreadyDesc')}</p>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-300">
                  {tr('pwa.selectDevice')}
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedPlatform('android')}
                    className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer ${
                      selectedPlatform === 'android'
                        ? 'bg-[#0A7A94]/30 border-[#0E98A8] text-white shadow-lg ring-2 ring-[#0E98A8]/30'
                        : 'bg-[#1A2B32] border-white/10 text-gray-400 hover:text-white hover:border-white/25'
                    }`}
                  >
                    <Smartphone size={28} className={selectedPlatform === 'android' ? 'text-[#0E98A8]' : ''} />
                    <div className="text-center">
                      <span className="block text-xs font-black uppercase">Android</span>
                      <span className="block text-[10px] text-gray-400">
                        {t('Mobile & Tablette', 'Phone & Tablet')}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPlatform('ios')}
                    className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer ${
                      selectedPlatform === 'ios'
                        ? 'bg-[#F26522]/25 border-[#F26522] text-white shadow-lg ring-2 ring-[#F26522]/30'
                        : 'bg-[#1A2B32] border-white/10 text-gray-400 hover:text-white hover:border-white/25'
                    }`}
                  >
                    <Tablet size={28} className={selectedPlatform === 'ios' ? 'text-[#F26522]' : ''} />
                    <div className="text-center">
                      <span className="block text-xs font-black uppercase">iOS</span>
                      <span className="block text-[10px] text-gray-400">iPhone / iPad</span>
                    </div>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAutomaticInstall}
                className="w-full py-4 px-5 bg-gradient-to-r from-[#F26522] to-[#EE591D] hover:from-[#EE591D] hover:to-[#D9480F] text-white font-black rounded-2xl shadow-xl flex items-center justify-center gap-2.5 transition-all active:scale-95 cursor-pointer"
              >
                <Download size={18} />
                <span className="text-xs uppercase tracking-widest">
                  {tr('pwa.installNow')} ({selectedPlatform === 'ios' ? 'iOS' : 'Android'})
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

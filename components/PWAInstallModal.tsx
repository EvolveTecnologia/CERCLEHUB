import React, { useState, useEffect } from 'react';
import { X, Smartphone, Tablet, CheckCircle2, Download, Loader2 } from 'lucide-react';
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
  const [status, setStatus] = useState<'choose' | 'installing' | 'done'>('choose');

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
      const result = await onInstall(selectedPlatform);

      // Brief smooth installation sequence so the user sees immediate feedback before completion notice
      await new Promise((resolve) => setTimeout(resolve, 900));

      if (result.success) {
        setStatus('done');
        sendNotification({
          category: 'system',
          titleFr: 'Application Cercle Hub Installée',
          titleEn: 'Cercle Hub App Installed',
          bodyFr: `L'application a été installée automatiquement sur votre appareil ${selectedPlatform === 'ios' ? 'iOS' : 'Android'}.`,
          bodyEn: `The application has been automatically installed on your ${selectedPlatform === 'ios' ? 'iOS' : 'Android'} device.`,
        });
      } else {
        setStatus('choose');
      }
    } catch {
      setStatus('done');
    }
  };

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
                    ? t('Configuration automatique pour Android...', 'Configuring automatically for Android...')
                    : t('Configuration automatique pour iPhone / iPad...', 'Configuring automatically for iPhone / iPad...')}
                </p>
              </div>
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

import React, { useState } from 'react';
import { 
  Bell, Wifi, Monitor, PlayCircle, Trash2, Smartphone, 
  Globe, HardDrive, CheckCircle2, BellRing, BookOpen, Video, CreditCard, Award
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useNotifications } from '../../contexts/NotificationContext';

const FranceFlagIcon: React.FC<{ className?: string }> = ({ className = 'w-14 h-10' }) => (
  <svg viewBox="0 0 3 2" className={`${className} rounded-md shadow-md`} aria-hidden="true">
    <rect width="1" height="2" x="0" fill="#002395" />
    <rect width="1" height="2" x="1" fill="#FFFFFF" />
    <rect width="1" height="2" x="2" fill="#ED2939" />
  </svg>
);

const EnglandFlagIcon: React.FC<{ className?: string }> = ({ className = 'w-14 h-10' }) => (
  <svg viewBox="0 0 5 3" className={`${className} rounded-md shadow-md`} aria-hidden="true">
    <rect width="5" height="3" fill="#FFFFFF" />
    <rect width="1" height="3" x="2" fill="#CE1124" />
    <rect width="5" height="0.65" y="1.175" fill="#CE1124" />
  </svg>
);

export const SettingsScreen: React.FC = () => {
  const { language, setLanguage, tr, t } = useLanguage();
  const {
    isPushEnabled,
    pushPermission,
    requestPushPermission,
    sendNotification,
  } = useNotifications();

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('cerclehub_app_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Ignored
      }
    }
    return {
      promoEmails: true,
      pushNotifs: true,
      lessonReminders: true,
      liveAlerts: true,
      paymentAlerts: true,
      wifiOnly: true,
      autoplay: true,
      quality: 'auto',
      storageUsedMb: 142
    };
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showClearCacheModal, setShowClearCacheModal] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const updateSetting = (key: string, val: any, silent = false) => {
    const updated = { ...settings, [key]: val };
    setSettings(updated);
    try {
      localStorage.setItem('cerclehub_app_settings', JSON.stringify(updated));
    } catch {
      // Ignored
    }
    if (!silent) {
      showToast(t('Paramètre mis à jour.', 'Setting updated.'));
    }
  };

  const toggle = (key: string) => {
    updateSetting(key, !settings[key]);
  };

  const handleLanguageSelect = (lang: 'fr' | 'en') => {
    setLanguage(lang);
    showToast(
      lang === 'en'
        ? 'Language changed to English (Interface & Voice AI updated).'
        : 'Langue changée en Français (Interface et Voix IA mises à jour).'
    );
  };

  const handleEnablePush = async () => {
    const granted = await requestPushPermission();
    updateSetting('pushNotifs', granted || !settings.pushNotifs, true);
    showToast(
      granted
        ? t('Notifications Push autorisées et activées !', 'Push Notifications enabled!')
        : t('Alertes intégrées activées sur votre session.', 'In-app real-time alerts enabled.')
    );
  };

  const handleClearCache = () => {
    updateSetting('storageUsedMb', 0, true);
    setShowClearCacheModal(false);
    showToast(t('Mémoire cache et données temporaires purgées avec succès !', 'Cache and temporary data cleared!'));
  };

  return (
    <div className="p-4 sm:p-6 md:p-10 space-y-6 animate-in fade-in duration-300 pb-36 text-white max-w-5xl mx-auto">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-[120] bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-400 animate-in slide-in-from-top duration-300">
          <CheckCircle2 size={18} className="text-white shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="space-y-1">
        <h1 className="text-lg sm:text-xl font-black text-white uppercase tracking-tight">
          {tr('settings.title')}
        </h1>
        <p className="text-xs text-gray-400 leading-relaxed max-w-2xl">
          {tr('settings.subtitle')}
        </p>
      </div>

      {/* Section 0: Language Switcher — ONLY France & England flags */}
      <section className="bg-[#1A2B32] border border-[#0A7A94]/30 rounded-2xl p-5 sm:p-6 space-y-4 shadow-lg">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0E98A8] flex items-center gap-2 pb-1 border-b border-white/5">
          <Globe size={15} /> {tr('settings.langSection')}
        </h3>
        <p className="text-[11px] text-gray-400">
          {tr('settings.langHint')}
        </p>

        <div className="flex items-center gap-4 pt-1">
          <button
            type="button"
            onClick={() => handleLanguageSelect('fr')}
            aria-label="Français"
            className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-center ${
              language === 'fr'
                ? 'border-[#F26522] bg-[#0A7A94]/25 shadow-lg shadow-[#F26522]/20 scale-105 ring-2 ring-[#F26522]/40'
                : 'border-white/10 bg-[#122C34] opacity-70 hover:opacity-100 hover:border-white/30'
            }`}
          >
            <FranceFlagIcon className="w-16 h-11" />
          </button>

          <button
            type="button"
            onClick={() => handleLanguageSelect('en')}
            aria-label="English"
            className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-center ${
              language === 'en'
                ? 'border-[#F26522] bg-[#0A7A94]/25 shadow-lg shadow-[#F26522]/20 scale-105 ring-2 ring-[#F26522]/40'
                : 'border-white/10 bg-[#122C34] opacity-70 hover:opacity-100 hover:border-white/30'
            }`}
          >
            <EnglandFlagIcon className="w-16 h-11" />
          </button>
        </div>
      </section>

      {/* Section 1: Real-Time Push Notifications */}
      <section className="bg-[#1A2B32] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0E98A8] flex items-center gap-2 pb-1 border-b border-white/5">
          <BellRing size={15} /> {tr('settings.pushSection')}
        </h3>

        <div className="space-y-3">
          {/* Browser Push Authorization */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gradient-to-r from-[#0A7A94]/20 to-[#122C34] rounded-xl border border-[#0A7A94]/35">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[#0A7A94]/30 rounded-xl text-[#0E98A8] shrink-0">
                <Bell size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{tr('settings.pushMaster')}</h4>
                <p className="text-[10px] text-gray-300 mt-0.5">{tr('settings.pushMasterSub')}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleEnablePush}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer transition-all shrink-0 ${
                isPushEnabled
                  ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                  : 'bg-[#F26522] hover:bg-[#EE591D] text-white shadow-md'
              }`}
            >
              {isPushEnabled
                ? tr('settings.pushGranted')
                : pushPermission === 'unsupported'
                ? t('Activer Alertes', 'Enable Alerts')
                : tr('settings.pushPrompt')}
            </button>
          </div>

          {/* Push Alert Categories */}
          <div 
            onClick={() => toggle('pushNotifs')}
            className="flex items-center justify-between p-3.5 bg-[#122C34] rounded-xl border border-white/5 cursor-pointer hover:border-[#0A7A94]/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/5 rounded-lg text-emerald-400">
                <Smartphone size={17} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">
                  {t('Libération de Nouveaux Cours & Modules', 'New Course & Module Releases')}
                </h4>
                <p className="text-[10px] text-gray-400">
                  {t('Soyez averti dès qu\'une formation est débloquée sur votre compte.', 'Get alerted as soon as a course is unlocked on your account.')}
                </p>
              </div>
            </div>
            <div className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${settings.pushNotifs ? 'bg-[#0A7A94]' : 'bg-gray-700'}`}>
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-all ${settings.pushNotifs ? 'left-5' : 'left-0.5'}`} />
            </div>
          </div>

          <div 
            onClick={() => toggle('liveAlerts')}
            className="flex items-center justify-between p-3.5 bg-[#122C34] rounded-xl border border-white/5 cursor-pointer hover:border-[#0A7A94]/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/5 rounded-lg text-red-400">
                <Video size={17} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">
                  {t('Alertes de Sessions Live & Webinaires', 'Live Sessions & Webinar Alerts')}
                </h4>
                <p className="text-[10px] text-gray-400">
                  {t('Notification 15 minutes avant chaque direct avec vos formateurs.', 'Notification 15 minutes before every live masterclass.')}
                </p>
              </div>
            </div>
            <div className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${settings.liveAlerts ? 'bg-[#0A7A94]' : 'bg-gray-700'}`}>
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-all ${settings.liveAlerts ? 'left-5' : 'left-0.5'}`} />
            </div>
          </div>

          <div 
            onClick={() => toggle('paymentAlerts')}
            className="flex items-center justify-between p-3.5 bg-[#122C34] rounded-xl border border-white/5 cursor-pointer hover:border-[#0A7A94]/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/5 rounded-lg text-amber-400">
                <CreditCard size={17} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">
                  {t('Confirmations de Paiement & Résultats Académiques', 'Payment Confirmations & Academic Results')}
                </h4>
                <p className="text-[10px] text-gray-400">
                  {t('Reçus Mobile Money, renouvellements et notes publiées.', 'Mobile Money receipts, renewals, and published grades.')}
                </p>
              </div>
            </div>
            <div className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${settings.paymentAlerts ? 'bg-[#0A7A94]' : 'bg-gray-700'}`}>
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-all ${settings.paymentAlerts ? 'left-5' : 'left-0.5'}`} />
            </div>
          </div>

          {/* Instant Test Push Triggers */}
          <div className="p-3.5 bg-[#122C34]/70 rounded-xl border border-white/5 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
              {t('Tester une notification push :', 'Send a test push notification:')}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() =>
                  sendNotification({
                    category: 'course',
                    titleFr: 'Nouveau Cours Libéré',
                    titleEn: 'New Course Released',
                    bodyFr: 'Le cours « Transformation Digitale » est maintenant disponible.',
                    bodyEn: 'The course "Digital Transformation" is now unlocked.',
                  })
                }
                className="py-2 px-2.5 rounded-xl bg-[#0A7A94]/20 hover:bg-[#0A7A94]/35 text-[#0E98A8] text-[10px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <BookOpen size={12} /> {t('Cours', 'Course')}
              </button>
              <button
                type="button"
                onClick={() =>
                  sendNotification({
                    category: 'live',
                    titleFr: 'Live dans 15 minutes',
                    titleEn: 'Live Class in 15 min',
                    bodyFr: 'Rejoignez la session Q&R en direct avec Prof. Anderson Kabamba.',
                    bodyEn: 'Join the live Q&A session with Prof. Anderson Kabamba.',
                  })
                }
                className="py-2 px-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/35 text-red-300 text-[10px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Video size={12} /> Live
              </button>
              <button
                type="button"
                onClick={() =>
                  sendNotification({
                    category: 'payment',
                    titleFr: 'Paiement Validé',
                    titleEn: 'Payment Verified',
                    bodyFr: 'Votre paiement de 29,00 USD est confirmé. Facture disponible.',
                    bodyEn: 'Your 29.00 USD payment is confirmed. Receipt ready.',
                  })
                }
                className="py-2 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-300 text-[10px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CreditCard size={12} /> {t('Paiement', 'Payment')}
              </button>
              <button
                type="button"
                onClick={() =>
                  sendNotification({
                    category: 'academic',
                    titleFr: 'Note & Certificat',
                    titleEn: 'Grade & Certificate',
                    bodyFr: 'Votre nouvelle note (9.5/10) a été publiée sur votre parcours.',
                    bodyEn: 'Your new grade (9.5/10) has been posted to your trail.',
                  })
                }
                className="py-2 px-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 text-[10px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Award size={12} /> {t('Académique', 'Academic')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Lecture Vidéo & Économie de Données */}
      <section className="bg-[#1A2B32] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0E98A8] flex items-center gap-2 pb-1 border-b border-white/5">
          <Monitor size={15} /> {t('Lecture Vidéo & Bande Passante', 'Video Playback & Bandwidth')}
        </h3>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-[#122C34] rounded-xl border border-white/5">
            <div>
              <h4 className="text-xs font-bold text-white">{t('Résolution de streaming par défaut', 'Default streaming resolution')}</h4>
              <p className="text-[10px] text-gray-400">{t('Ajustez la qualité vidéo selon votre connexion internet en RDC.', 'Adjust video quality based on your connection speed.')}</p>
            </div>
            <select
              value={settings.quality}
              onChange={e => updateSetting('quality', e.target.value)}
              className="bg-[#1A2B32] text-white text-xs border border-white/10 rounded-xl px-3 py-2 outline-none focus:border-[#0A7A94]"
            >
              <option value="auto">{t('Automatique (Adaptative)', 'Automatic (Adaptive)')}</option>
              <option value="1080p">{t('Full HD 1080p (Très haute qualité)', 'Full HD 1080p (Ultra clear)')}</option>
              <option value="720p">{t('HD 720p (Équilibré)', 'HD 720p (Balanced)')}</option>
              <option value="480p">{t('480p (Économie maximale de données)', '480p (Data saver)')}</option>
            </select>
          </div>

          <div 
            onClick={() => toggle('wifiOnly')}
            className="flex items-center justify-between p-3.5 bg-[#122C34] rounded-xl border border-white/5 cursor-pointer hover:border-[#0A7A94]/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/5 rounded-lg text-[#0E98A8]">
                <Wifi size={17} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{t('Téléchargements Wi-Fi uniquement', 'Wi-Fi Only Downloads')}</h4>
                <p className="text-[10px] text-gray-400">{t('Évite la consommation de votre forfait données cellulaires (4G/5G).', 'Prevents mobile cellular data usage (4G/5G).')}</p>
              </div>
            </div>
            <div className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${settings.wifiOnly ? 'bg-[#0A7A94]' : 'bg-gray-700'}`}>
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-all ${settings.wifiOnly ? 'left-5' : 'left-0.5'}`} />
            </div>
          </div>

          <div 
            onClick={() => toggle('autoplay')}
            className="flex items-center justify-between p-3.5 bg-[#122C34] rounded-xl border border-white/5 cursor-pointer hover:border-[#0A7A94]/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/5 rounded-lg text-[#F26522]">
                <PlayCircle size={17} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{t('Lecture continue (Autoplay)', 'Continuous Playback (Autoplay)')}</h4>
                <p className="text-[10px] text-gray-400">{t('Enchaîne automatiquement avec la leçon suivante du parcours.', 'Automatically plays the next lesson in your trail.')}</p>
              </div>
            </div>
            <div className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${settings.autoplay ? 'bg-[#0A7A94]' : 'bg-gray-700'}`}>
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-all ${settings.autoplay ? 'left-5' : 'left-0.5'}`} />
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Stockage & Cache */}
      <section className="bg-[#1A2B32] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0E98A8] flex items-center gap-2 pb-1 border-b border-white/5">
          <HardDrive size={15} /> {t('Espace de Stockage & Cache Local', 'Storage Space & Local Cache')}
        </h3>

        <div className="p-4 bg-[#122C34] rounded-xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-white">{t('Mémoire Cache Utilisée', 'Used Cache Memory')}</h4>
              <span className="px-2 py-0.5 bg-[#0A7A94]/20 text-[#0E98A8] rounded-md text-[10px] font-bold">
                {settings.storageUsedMb} {t('Mo', 'MB')}
              </span>
            </div>
            <p className="text-[10px] text-gray-400 mt-1">
              {t('Fichiers temporaires des livrets PDF, vignettes de cours et vidéos pré-chargées.', 'Temporary PDF booklets, thumbnails, and preloaded videos.')}
            </p>
          </div>

          <button
            onClick={() => setShowClearCacheModal(true)}
            className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <Trash2 size={14} />
            {t('Vider le Cache', 'Clear Cache')}
          </button>
        </div>
      </section>

      {/* Section 4: Version & Legal */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-gray-400">
        <div>
          <span className="font-bold text-white block">Cercle Hub Platform • Version 2.5.0 Premium</span>
          <span className="text-[10px]">{t('Conçu et déployé pour la République Démocratique du Congo par Amanitech SARL.', 'Designed and deployed for the Democratic Republic of the Congo by Amanitech SARL.')}</span>
        </div>
        <span className="text-[10px] font-mono text-[#0E98A8] bg-[#0A7A94]/20 px-2.5 py-1 rounded-lg">
          {t('Serveurs Kinshasa & Cloud RDC', 'Kinshasa & DRC Cloud Servers')}
        </span>
      </div>

      {/* Clear Cache Modal */}
      {showClearCacheModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#1A2B32] border border-white/10 rounded-3xl p-6 sm:p-8 w-full max-w-sm space-y-4 shadow-2xl text-white text-center">
            <div className="w-12 h-12 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto">
              <Trash2 size={22} />
            </div>
            <h3 className="text-base font-bold uppercase tracking-tight">{t("Vider le cache de l'application ?", 'Clear application cache?')}</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              {t("Cette action supprimera les données temporaires pour libérer de l'espace sur votre appareil. Vos cours suivis et vos téléchargements permanents restent conservés.", 'This action removes temporary files to free device storage. Your enrolled courses and saved downloads remain safe.')}
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={handleClearCache}
                className="w-full py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {t(`Confirmer la Purge (${settings.storageUsedMb} Mo)`, `Confirm Purge (${settings.storageUsedMb} MB)`)}
              </button>
              <button
                onClick={() => setShowClearCacheModal(false)}
                className="w-full py-3 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {t('Annuler', 'Cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SettingsScreen;

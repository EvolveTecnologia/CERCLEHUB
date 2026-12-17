import React, { useState } from 'react';
import { Bell, X, BookOpen, Video, CreditCard, Award, CheckCheck, Trash2, Sparkles, BellRing } from 'lucide-react';
import { useNotifications, NotificationCategory } from '../contexts/NotificationContext';
import { useLanguage } from '../contexts/LanguageContext';

export const NotificationCenter: React.FC<{ buttonClassName?: string }> = ({ buttonClassName = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { language, tr, t } = useLanguage();
  const {
    notifications,
    unreadCount,
    isPushEnabled,
    pushPermission,
    requestPushPermission,
    markAsRead,
    markAllAsRead,
    clearNotifications,
    sendNotification,
    activeToast,
    dismissToast,
  } = useNotifications();

  const getCategoryIcon = (cat: NotificationCategory) => {
    switch (cat) {
      case 'course':
        return { Icon: BookOpen, color: 'text-[#0E98A8] bg-[#0A7A94]/20' };
      case 'live':
        return { Icon: Video, color: 'text-red-400 bg-red-500/20' };
      case 'payment':
        return { Icon: CreditCard, color: 'text-emerald-400 bg-emerald-500/20' };
      case 'academic':
        return { Icon: Award, color: 'text-amber-400 bg-amber-500/20' };
      default:
        return { Icon: Sparkles, color: 'text-[#F26522] bg-[#F26522]/20' };
    }
  };

  return (
    <>
      {/* Live Push Banner Toast */}
      {activeToast && (
        <div className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-[250] bg-[#1A2B32]/95 backdrop-blur-xl border border-[#0E98A8]/50 rounded-2xl p-4 shadow-2xl animate-in slide-in-from-top duration-300 flex items-start gap-3">
          {(() => {
            const { Icon, color } = getCategoryIcon(activeToast.category);
            return (
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                <Icon size={18} />
              </div>
            );
          })()}
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-black text-white uppercase tracking-wide truncate">
              {language === 'en' ? activeToast.titleEn : activeToast.titleFr}
            </h4>
            <p className="text-[11px] text-gray-300 mt-0.5 leading-snug line-clamp-2">
              {language === 'en' ? activeToast.bodyEn : activeToast.bodyFr}
            </p>
          </div>
          <button
            onClick={dismissToast}
            className="text-gray-400 hover:text-white p-1 cursor-pointer shrink-0"
            aria-label="Close alert"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`relative p-2.5 rounded-xl bg-[#1A2B32]/90 hover:bg-[#1A2B32] border border-white/15 text-white transition-all shadow-lg cursor-pointer ${buttonClassName}`}
        aria-label={tr('notif.title')}
      >
        <Bell size={19} className={unreadCount > 0 ? 'text-[#F26522]' : 'text-gray-200'} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-[#F26522] text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-md border border-[#122C34]">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Drawer Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[240] bg-black/75 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#122C34] border-l border-white/10 h-full flex flex-col text-white shadow-2xl animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="p-5 bg-[#1A2B32] border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#0A7A94]/25 text-[#0E98A8] flex items-center justify-center">
                  <BellRing size={19} />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-tight text-white">
                    {tr('notif.title')}
                  </h3>
                  <p className="text-[10px] text-gray-400">
                    {t('Cours, Lives, Paiements & Suivi Académique', 'Courses, Live Classes, Payments & Academics')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-300 hover:text-white cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>

            {/* Push Permission Callout */}
            {!isPushEnabled && pushPermission !== 'unsupported' && (
              <div className="p-4 bg-gradient-to-r from-[#0A7A94]/25 to-[#F26522]/15 border-b border-white/10 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <p className="font-bold text-white">{t('Activer les notifications push', 'Enable push notifications')}</p>
                  <p className="text-[10px] text-gray-300">
                    {t('Soyez averti en direct sur votre appareil.', 'Get instant alerts directly on your device.')}
                  </p>
                </div>
                <button
                  onClick={requestPushPermission}
                  className="px-3.5 py-2 bg-[#F26522] hover:bg-[#EE591D] text-white rounded-xl text-[11px] font-bold uppercase tracking-wider cursor-pointer shrink-0 shadow"
                >
                  {tr('notif.enablePush')}
                </button>
              </div>
            )}

            {/* Quick Actions Bar */}
            <div className="px-5 py-2.5 border-b border-white/5 flex items-center justify-between text-[11px] bg-[#122C34]">
              <button
                onClick={markAllAsRead}
                className="text-[#0E98A8] hover:text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCheck size={14} />
                {tr('notif.markAll')}
              </button>
              {notifications.length > 0 && (
                <button
                  onClick={clearNotifications}
                  className="text-gray-400 hover:text-red-400 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 size={13} />
                  {t('Effacer', 'Clear')}
                </button>
              )}
            </div>

            {/* Notifications List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 hide-scrollbar">
              {notifications.length === 0 ? (
                <div className="text-center py-16 text-gray-400 text-xs">
                  {tr('notif.empty')}
                </div>
              ) : (
                notifications.map((n) => {
                  const { Icon, color } = getCategoryIcon(n.category);
                  return (
                    <div
                      key={n.id}
                      onClick={() => markAsRead(n.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        n.read
                          ? 'bg-[#1A2B32]/50 border-white/5 opacity-80'
                          : 'bg-[#1A2B32] border-[#0E98A8]/40 shadow-md'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                          <Icon size={17} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-bold text-white truncate">
                              {language === 'en' ? n.titleEn : n.titleFr}
                            </h4>
                            {!n.read && <span className="w-2 h-2 rounded-full bg-[#F26522] shrink-0" />}
                          </div>
                          <p className="text-[11px] text-gray-300 mt-1 leading-relaxed">
                            {language === 'en' ? n.bodyEn : n.bodyFr}
                          </p>
                          <span className="block text-[9px] text-gray-400 mt-2 uppercase tracking-wider">
                            {n.timestamp}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Instant Preview Trigger (for testing live Course/Live/Payment alerts) */}
            <div className="p-4 bg-[#1A2B32] border-t border-white/10 space-y-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                {t('Tester les alertes en direct :', 'Preview real-time alerts:')}
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() =>
                    sendNotification({
                      category: 'course',
                      titleFr: 'Cours Libéré',
                      titleEn: 'Course Released',
                      bodyFr: 'Le cours « Leadership & Gouvernance » vient d\'être débloqué.',
                      bodyEn: 'The course "Leadership & Governance" has just been unlocked.',
                    })
                  }
                  className="py-2 px-2 bg-[#0A7A94]/25 hover:bg-[#0A7A94]/40 text-[#0E98A8] rounded-xl text-[10px] font-bold cursor-pointer"
                >
                  + {t('Cours', 'Course')}
                </button>
                <button
                  onClick={() =>
                    sendNotification({
                      category: 'live',
                      titleFr: 'Live En Direct',
                      titleEn: 'Live Now',
                      bodyFr: 'Le webinaire stratégique Cercle Hub commence maintenant !',
                      bodyEn: 'The Cercle Hub strategic webinar is starting right now!',
                    })
                  }
                  className="py-2 px-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-xl text-[10px] font-bold cursor-pointer"
                >
                  + Live
                </button>
                <button
                  onClick={() =>
                    sendNotification({
                      category: 'payment',
                      titleFr: 'Paiement Reçu',
                      titleEn: 'Payment Received',
                      bodyFr: 'Votre facture mensuelle a été acquittée et votre accès renouvelé.',
                      bodyEn: 'Your monthly invoice has been paid and your access renewed.',
                    })
                  }
                  className="py-2 px-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded-xl text-[10px] font-bold cursor-pointer"
                >
                  + {t('Paiement', 'Payment')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type AppLanguage = 'fr' | 'en';

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (frText: string, enText?: string) => string;
  tr: (key: string) => string;
}

const DICTIONARY: Record<string, { fr: string; en: string }> = {
  // Navigation & Tabs
  'nav.home': { fr: 'Accueil', en: 'Home' },
  'nav.search': { fr: 'Recherche', en: 'Search' },
  'nav.assistant': { fr: 'Assistant IA', en: 'AI Assistant' },
  'nav.trail': { fr: 'Parcours Académique', en: 'Academic Trail' },
  'nav.trailShort': { fr: 'Parcours', en: 'Trail' },
  'nav.downloads': { fr: 'Téléchargements', en: 'Downloads' },
  'nav.downloadsShort': { fr: 'Télécharg.', en: 'Downloads' },
  'nav.profile': { fr: 'Mon Compte', en: 'Account' },
  'nav.profileShort': { fr: 'Compte', en: 'Account' },
  'nav.logout': { fr: 'Déconnexion', en: 'Log Out' },

  // Auth Screen
  'auth.backHome': { fr: 'Accueil', en: 'Home' },
  'auth.loginTitle': { fr: 'Accéder à votre compte', en: 'Access your account' },
  'auth.loginSubtitle': { fr: 'Renseignez vos identifiants professionnels', en: 'Enter your professional credentials' },
  'auth.demoPill': { fr: 'Identifiants Démo (cliquez pour remplir)', en: 'Demo Credentials (click to fill)' },
  'auth.emailLabel': { fr: 'Email professionnel', en: 'Professional Email' },
  'auth.passwordLabel': { fr: 'Mot de passe', en: 'Password' },
  'auth.forgotPassword': { fr: 'Mot de passe oublié ?', en: 'Forgot password?' },
  'auth.signInBtn': { fr: 'Se connecter', en: 'Sign In' },
  'auth.newLearner': { fr: 'Nouvel apprenant ?', en: 'New learner?' },
  'auth.createAccount': { fr: 'Créer un compte', en: 'Create an account' },
  'auth.installBtnTitle': { fr: "Installer l'Application", en: 'Install App' },
  'auth.installBtnSub': { fr: 'Sur votre mobile ou tablette (Android & iOS)', en: 'On your phone or tablet (Android & iOS)' },
  'auth.loginError': {
    fr: 'Adresse email ou mot de passe incorrect (utilisez les identifiants démo).',
    en: 'Incorrect email or password (please use the demo credentials).'
  },
  'auth.registerTitle': { fr: 'Inscription Apprenant', en: 'Learner Registration' },
  'auth.registerSub': { fr: "Rejoignez l'écosystème Cercle Hub en RDC", en: 'Join the Cercle Hub ecosystem in DRC' },
  'auth.fullName': { fr: 'Nom complet', en: 'Full name' },
  'auth.phone': { fr: 'Téléphone / WhatsApp', en: 'Phone / WhatsApp' },
  'auth.acceptTerms': { fr: "J'accepte les", en: 'I accept the' },
  'auth.termsLink': { fr: "Conditions d'utilisation", en: 'Terms of Use' },
  'auth.and': { fr: 'et la', en: 'and the' },
  'auth.privacyLink': { fr: 'Politique de confidentialité', en: 'Privacy Policy' },
  'auth.finishRegister': { fr: "Finaliser l'inscription", en: 'Complete Registration' },
  'auth.alreadyAccount': { fr: 'Vous avez déjà un compte ?', en: 'Already have an account?' },
  'auth.resetTitle': { fr: 'Réinitialisation', en: 'Password Reset' },
  'auth.resetSub': { fr: 'Recevez un lien de réinitialisation par email', en: 'Receive a reset link by email' },
  'auth.sendLink': { fr: 'Envoyer le lien', en: 'Send reset link' },
  'auth.backToLogin': { fr: '← Retour à la connexion', en: '← Back to sign in' },

  // Landing Page
  'landing.login': { fr: 'Connexion', en: 'Sign In' },
  'landing.startNow': { fr: 'COMMENCER MAINTENANT', en: 'START NOW' },
  'landing.discover': { fr: 'Découvrir Amanitech', en: 'Discover Amanitech' },
  'landing.featuredTech': { fr: 'Formations à la Une en Technologie', en: 'Featured Technology Courses' },
  'landing.featuredTechSub': { fr: 'Acquérez les compétences numériques clés les plus recherchées en RDC', en: 'Master the most in-demand digital skills in the DRC' },
  'landing.fundamentals': { fr: 'Fondamentaux & Éducation Continue', en: 'Fundamentals & Continuing Education' },
  'landing.fundamentalsSub': { fr: 'Modules structurés pour la qualification des jeunes et des adultes', en: 'Structured modules for youth and adult qualification' },
  'landing.seeAll': { fr: 'Tout voir →', en: 'View all →' },
  'landing.multiPlatform': { fr: 'Multi-Plateforme Fluide', en: 'Seamless Multi-Platform' },
  'landing.learnAnywhere': { fr: 'Apprenez où et quand vous voulez.', en: 'Learn wherever and whenever you want.' },
  'landing.learnAnywhereDesc': {
    fr: "Sur smartphone, tablette, ordinateur portable ou Smart TV. Cercle Hub s'adapte à votre rythme d'apprentissage avec synchronisation automatique de votre progression.",
    en: 'On smartphone, tablet, laptop, or Smart TV. Cercle Hub adapts to your learning pace with automatic progress synchronization.'
  },
  'landing.tv': { fr: 'Télévision', en: 'Smart TV' },
  'landing.computer': { fr: 'Ordinateur', en: 'Computer' },
  'landing.tablet': { fr: 'Tablette', en: 'Tablet' },
  'landing.phone': { fr: 'Smartphone', en: 'Smartphone' },
  'landing.faqTitle': { fr: 'Questions Fréquentes', en: 'Frequently Asked Questions' },

  // Home Screen
  'home.watch': { fr: 'Regarder', en: 'Watch' },
  'home.inMyList': { fr: 'Dans ma liste', en: 'In My List' },
  'home.myList': { fr: 'Ma Liste', en: 'My List' },
  'home.browseCategories': { fr: 'Parcourir par Catégories', en: 'Browse by Categories' },
  'home.cat.edu': { fr: 'Éducation', en: 'Education' },
  'home.cat.lang': { fr: 'Langues', en: 'Languages' },
  'home.cat.sust': { fr: 'Durabilité', en: 'Sustainability' },
  'home.cat.tech': { fr: 'Technologie', en: 'Technology' },
  'home.cat.food': { fr: 'Agroalimentaire', en: 'Agri-Food' },
  'home.cat.mgmt': { fr: 'Gestion', en: 'Management' },
  'home.row.edu': { fr: 'Éducation & Qualification', en: 'Education & Qualification' },
  'home.row.tech': { fr: 'Technologie & Innovation Digitale', en: 'Technology & Digital Innovation' },
  'home.row.lang': { fr: 'Langues & Communication Internationale', en: 'Languages & International Communication' },
  'home.row.sust': { fr: 'Environnement & Responsabilité Sociétale', en: 'Environment & Social Responsibility' },
  'home.row.food': { fr: 'Agroalimentaire & Production Locale', en: 'Agri-Food & Local Production' },
  'home.row.mgmt': { fr: 'Gestion, Management & Entrepreneuriat', en: 'Management, Leadership & Entrepreneurship' },

  // Profile Screen
  'profile.level': { fr: 'Niveau', en: 'Level' },
  'profile.certsCount': { fr: 'Certifications', en: 'Certifications' },
  'profile.account': { fr: 'Mon Compte', en: 'My Account' },
  'profile.accountSub': { fr: 'Données personnelles, sécurité et facturation', en: 'Personal data, security & billing' },
  'profile.certs': { fr: 'Mes Certificats', en: 'My Certificates' },
  'profile.certsSub': { fr: 'Attestations et diplômes numériques certifiés', en: 'Certified digital diplomas & credentials' },
  'profile.legal': { fr: 'Mentions Légales & Confidentialité', en: 'Legal & Privacy' },
  'profile.legalSub': { fr: 'Protection des données et conformité RDC', en: 'Data protection & DRC compliance' },
  'profile.support': { fr: 'Support & Assistance', en: 'Support & Help' },
  'profile.supportSub': { fr: 'Tickets, chat direct et contact Kinshasa', en: 'Tickets, live chat & Kinshasa support' },
  'profile.settings': { fr: "Paramètres de l'Application", en: 'App Settings' },
  'profile.settingsSub': { fr: 'Langue, notifications, qualité vidéo et stockage', en: 'Language, notifications, video quality & storage' },
  'profile.logout': { fr: 'Se Déconnecter', en: 'Log Out' },
  'profile.logoutTitle': { fr: 'Fermer la session ?', en: 'Sign out of session?' },
  'profile.logoutDesc': {
    fr: 'Vous devrez vous reconnecter pour accéder à vos cours, certificats et téléchargements.',
    en: 'You will need to sign back in to access your courses, certificates, and downloads.'
  },
  'profile.confirmLogout': { fr: 'CONFIRMER LA DÉCONNEXION', en: 'CONFIRM SIGN OUT' },
  'profile.cancel': { fr: 'ANNULER', en: 'CANCEL' },

  // Settings
  'settings.title': { fr: "Paramètres de l'Application", en: 'Application Settings' },
  'settings.subtitle': {
    fr: 'Personnalisez votre langue, vos alertes push, votre qualité de lecture et votre stockage.',
    en: 'Customize your language, push alerts, video playback quality, and device storage.'
  },
  'settings.langSection': { fr: "Langue de l'Application", en: 'Application Language' },
  'settings.langHint': {
    fr: 'Sélectionnez le drapeau pour définir la langue globale et la voix de votre assistant IA.',
    en: 'Select a flag to set the global interface language and AI voice assistant.'
  },
  'settings.pushSection': { fr: 'Notifications Push en Temps Réel', en: 'Real-Time Push Notifications' },
  'settings.pushMaster': { fr: 'Activer les Notifications Push du Navigateur', en: 'Enable Browser Push Notifications' },
  'settings.pushMasterSub': {
    fr: 'Recevez instantanément les alertes de nouveaux cours, Lives, paiements et résultats.',
    en: 'Instantly receive alerts for course releases, live sessions, payments, and grades.'
  },
  'settings.pushGranted': { fr: 'Autorisées', en: 'Enabled' },
  'settings.pushPrompt': { fr: 'Autoriser', en: 'Enable' },

  // PWA Install
  'pwa.modalTitle': { fr: "Installer l'Application", en: 'Install Application' },
  'pwa.selectDevice': { fr: 'Choisissez votre appareil :', en: 'Select your device model:' },
  'pwa.installNow': { fr: 'Installer Maintenant', en: 'Install Now' },
  'pwa.installing': { fr: 'Installation en cours...', en: 'Installing automatically...' },
  'pwa.completedTitle': { fr: 'Installation Terminée !', en: 'Installation Complete!' },
  'pwa.completedDesc': {
    fr: "L'application Cercle Hub a été installée sur votre appareil avec son icône officielle.",
    en: 'The Cercle Hub app has been installed on your device with its official home icon.'
  },
  'pwa.alreadyTitle': { fr: 'Application Déjà Installée', en: 'Application Already Installed' },
  'pwa.alreadyDesc': {
    fr: "Vous utilisez déjà l'application installée avec accès direct depuis votre écran d'accueil.",
    en: 'You are already running the installed app directly from your home screen.'
  },
  'pwa.close': { fr: 'Fermer', en: 'Close' },

  // Notifications
  'notif.title': { fr: 'Centre de Notifications', en: 'Notification Center' },
  'notif.markAll': { fr: 'Tout marquer comme lu', en: 'Mark all as read' },
  'notif.empty': { fr: 'Aucune notification pour le moment.', en: 'No notifications at this time.' },
  'notif.enablePush': { fr: 'Activer les alertes Push', en: 'Enable Push Alerts' },
};

const LanguageContext = createContext<LanguageContextType>({
  language: 'fr',
  setLanguage: () => {},
  t: (frText) => frText,
  tr: (key) => key,
});

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem('cerclehub_language');
    return saved === 'en' ? 'en' : 'fr';
  });

  useEffect(() => {
    localStorage.setItem('cerclehub_language', language);
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
  };

  const t = (frText: string, enText?: string): string => {
    if (language === 'en' && enText) return enText;
    return frText;
  };

  const tr = (key: string): string => {
    const entry = DICTIONARY[key];
    if (!entry) return key;
    return entry[language] || entry.fr;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, tr }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

import React, { useState } from 'react';
import { Shield, FileText, Lock, Database } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

const LegalScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'terms' | 'license' | 'privacy' | 'data'>('terms');
  const { t } = useLanguage();

  const tabs = [
    { id: 'terms', label: t('Conditions Générales', 'Terms of Use'), icon: FileText },
    { id: 'license', label: t('Licence & Droits', 'License & Rights'), icon: Shield },
    { id: 'privacy', label: t('Confidentialité', 'Privacy'), icon: Lock },
    { id: 'data', label: t('Protection des Données', 'Data Protection'), icon: Database },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'terms':
        return (
          <div className="space-y-4 animate-in fade-in duration-300">
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">{t("Conditions Générales d'Utilisation", 'General Terms of Use')}</h2>
            <p className="text-xs text-gray-300 leading-relaxed">
              {t("Bienvenue sur la plateforme Cercle Hub, éditée par Amanitech SARL (Immeuble de Swiss Mart, Boulevard du 30 Juin, Arrêt Sabena, Kinshasa, République Démocratique du Congo). En accédant à nos services, vous acceptez l'ensemble des présentes dispositions contractuelles.", 'Welcome to Cercle Hub, published by Amanitech SARL (Swiss Mart Building, Boulevard du 30 Juin, Sabena Stop, Kinshasa, DRC). By accessing our services, you agree to these contractual terms.')}
            </p>
            
            <h3 className="text-xs font-bold text-[#0E98A8] uppercase tracking-wider mt-4">{t('1. Accès & Titularité du Compte', '1. Access & Account Ownership')}</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              {t("L'accès à l'espace de formation est personnel et nominatif. Le partage de comptes ou de codes d'accès est formellement prohibé et peut entraîner la résiliation unilatérale de l'accès sans indemnité.", 'Training space access is strictly personal. Sharing accounts or access codes is prohibited and may result in account termination.')}
            </p>
            
            <h3 className="text-xs font-bold text-[#0E98A8] uppercase tracking-wider mt-4">{t('2. Propriété Intellectuelle', '2. Intellectual Property')}</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              {t("L'intégralité des contenus pédagogiques (cours vidéo, livrets PDF, banques d'exercices et modules interactifs) demeure la propriété exclusive d'Amanitech ou de ses formateurs agréés.", 'All educational content (video courses, PDF booklets, exercises, and interactive modules) remains the exclusive property of Amanitech or its accredited instructors.')}
            </p>
          </div>
        );
      case 'license':
        return (
          <div className="space-y-4 animate-in fade-in duration-300">
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">{t("Licence d'Accès aux Contenus", 'Content Access License')}</h2>
            <p className="text-xs text-gray-300 leading-relaxed">
              {t("Cercle Hub accorde à l'apprenant une licence d'utilisation non transférable, non exclusive et à titre strictement individuel pour la durée de validité de son abonnement ou cycle de formation.", 'Cercle Hub grants the learner a non-transferable, non-exclusive, individual license for the duration of their active subscription.')}
            </p>
            
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-gray-400">
              <li>{t('Interdiction de redistribuer, vendre ou retransmettre publiquement les enregistrements.', 'Redistributing, selling, or publicly rebroadcasting recordings is strictly forbidden.')}</li>
              <li>{t("Le téléchargement local de livrets PDF est réservé à un usage d'étude personnelle hors-ligne.", 'Local PDF downloads are strictly for personal offline study.')}</li>
              <li>{t("Toute tentative d'extraction automatisée ou d'ingénierie inverse est formellement proscrite.", 'Any automated scraping or reverse engineering attempt is strictly prohibited.')}</li>
            </ul>
          </div>
        );
      case 'privacy':
        return (
          <div className="space-y-4 animate-in fade-in duration-300">
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">{t('Politique de Confidentialité', 'Privacy Policy')}</h2>
            <p className="text-xs text-gray-300 leading-relaxed">
              {t('La protection de votre vie privée est au cœur de nos engagements. Vos données sont hébergées selon les normes de sécurité les plus exigeantes et conformément aux lois en vigueur en RDC.', 'Protecting your privacy is central to our commitments. Your data is hosted under the highest security standards in compliance with DRC law.')}
            </p>
            
            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-1">
              <h4 className="font-bold text-white text-xs">{t('Données Recueillies', 'Collected Data')}</h4>
              <p className="text-xs text-gray-300">{t("Identité, courriel, coordonnées professionnelles et traces d'apprentissage nécessaires à l'émission des diplômes.", 'Identity, email, professional details, and learning progress required to issue certificates.')}</p>
            </div>
          </div>
        );
      case 'data':
        return (
          <div className="space-y-4 animate-in fade-in duration-300">
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">{t('Conservation et Droits des Utilisateurs', 'Retention & User Rights')}</h2>
            <p className="text-xs text-gray-300 leading-relaxed">
              {t("Conformément à la réglementation, vous disposez d'un droit d'accès, de rectification et d'effacement de vos données personnelles sur simple demande adressée à", 'In accordance with regulations, you have the right to access, correct, and delete your personal data by contacting')}{' '}
              <span className="text-[#0E98A8]">rgpd@cerclehub.cd</span>.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#122C34] text-white">
      <div className="flex overflow-x-auto hide-scrollbar border-b border-white/10 px-6 md:px-10 bg-[#122C34] sticky top-0 z-10">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-4 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                isActive ? 'border-[#F26522] text-white font-bold' : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Icon size={15} />
              <span className="text-xs uppercase tracking-wider">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-10 text-gray-300 text-xs leading-relaxed pb-32">
        <div className="max-w-3xl mx-auto">
          {renderContent()}
          <p className="text-center text-[10px] text-gray-400 mt-12 pt-6 border-t border-white/10 uppercase tracking-wider">
            {t('Dernière révision : Février 2026 • Département Juridique Amanitech SARL', 'Last updated: February 2026 • Amanitech SARL Legal Dept')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LegalScreen;

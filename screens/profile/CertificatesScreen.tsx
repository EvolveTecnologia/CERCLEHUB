import React, { useState } from 'react';
import { Award, ExternalLink, Download, Share2, Search, CheckCircle2, ShieldCheck, Clock } from 'lucide-react';
import { Certificate } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

interface CertificatesScreenProps {
  userName: string;
  onViewCertificate: (cert: Certificate) => void;
}

export const CertificatesScreen: React.FC<CertificatesScreenProps> = ({ userName, onViewCertificate }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'completed' | 'in_progress'>('completed');
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const completedCertificates: Certificate[] = [
    {
      id: '1',
      title: t('Certificat en Management de Projet Agile & Scrum', 'Certificate in Agile Project Management & Scrum'),
      date: '14/01/2026',
      code: 'CH-2026-AG-8941',
      category: t('Gestion & Entrepreneuriat', 'Management & Entrepreneurship'),
      hours: 45,
      grade: t('Mention Très Bien', 'With High Honors')
    },
    {
      id: '2',
      title: t('Fondements de la Transformation Numérique & Cloud', 'Foundations of Digital Transformation & Cloud'),
      date: '20/12/2025',
      code: 'CH-2025-TN-5520',
      category: t('Technologie & Innovation Digitale', 'Technology & Digital Innovation'),
      hours: 60,
      grade: t('Mention Excellent', 'With Distinction')
    },
    {
      id: '3',
      title: t('Leadership Stratégique des Organisations en RDC', 'Strategic Organizational Leadership in DRC'),
      date: '15/11/2025',
      code: 'CH-2025-LS-3108',
      category: t('Leadership & Compétences', 'Leadership & Skills'),
      hours: 35,
      grade: t('Mention Très Bien', 'With High Honors')
    },
    {
      id: '4',
      title: t('Anglais Professionnel des Affaires & Communication', 'Professional Business English & Communication'),
      date: '02/10/2025',
      code: 'CH-2025-EN-1204',
      category: t('Langues & Cultures', 'Languages & Cultures'),
      hours: 40,
      grade: t('Mention Bien', 'With Honors')
    }
  ];

  const inProgressCertificates = [
    {
      id: 'ip-1',
      title: t('Industrie 4.0, Automatisation & Outils IA', 'Industry 4.0, Automation & AI Tools'),
      category: t('Technologie & Innovation Digitale', 'Technology & Digital Innovation'),
      progress: 75,
      completedHours: 30,
      totalHours: 40,
      nextModule: t('Module 4: Intelligence Artificielle appliquée à la logistique', 'Module 4: Applied AI in Logistics')
    },
    {
      id: 'ip-2',
      title: t('Développement Durable & RSE des Entreprises Congolaises', 'Sustainable Development & CSR in Congolese Companies'),
      category: t('Environnement & Durabilité', 'Environment & Sustainability'),
      progress: 40,
      completedHours: 12,
      totalHours: 30,
      nextModule: t('Module 2: Normes environnementales et transition énergétique', 'Module 2: Environmental Standards & Energy Transition')
    }
  ];

  const filteredCerts = completedCertificates.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.code && c.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (c.category && c.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleShare = (cert: Certificate) => {
    const url = `https://cerclehub.cd/verify/${cert.code || cert.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
    }
    showToast(t(`Lien de vérification copié : ${cert.code}`, `Verification link copied: ${cert.code}`));
  };

  const handleDownload = (cert: Certificate) => {
    showToast(t(`Génération du PDF officiel pour "${cert.title}"...`, `Generating official PDF for "${cert.title}"...`));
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
      <div className="bg-gradient-to-r from-[#1A2B32] via-[#0A7A94]/20 to-[#1A2B32] border border-[#0A7A94]/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1.5 max-w-2xl">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0E98A8]">
            {t('Espace Certifications Officielles', 'Official Certifications Hub')}
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
            {t('Mes Diplômes & Attestations Numériques', 'My Diplomas & Digital Credentials')}
          </h1>
          <p className="text-xs text-gray-300 leading-relaxed">
            {t(
              'Consultez, partagez et téléchargez vos diplômes certifiés par Cercle Hub et Amanitech SARL Kinshasa. Chaque titre dispose d\'une clé de sécurité infalsifiable reconnue par les recruteurs.',
              'View, share, and download your diplomas certified by Cercle Hub and Amanitech SARL Kinshasa. Each credential features a tamper-proof verification key trusted by employers.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-3 bg-[#122C34]/80 border border-white/10 rounded-2xl p-4 shrink-0">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0A7A94] to-[#F26522] flex items-center justify-center text-white shadow-lg">
            <Award size={26} />
          </div>
          <div>
            <span className="block text-2xl font-black text-white">{completedCertificates.length}</span>
            <span className="block text-[10px] text-[#0E98A8] font-bold uppercase tracking-wider">
              {t('Certificats Obtenus', 'Earned Certificates')}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-3">
        <div className="flex gap-3">
          <button
            onClick={() => setActiveTab('completed')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'completed'
                ? 'bg-[#0A7A94] text-white shadow-md'
                : 'text-gray-400 hover:text-white bg-white/5'
            }`}
          >
            <Award size={15} />
            {t('Obtenus', 'Completed')} ({completedCertificates.length})
          </button>
          <button
            onClick={() => setActiveTab('in_progress')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'in_progress'
                ? 'bg-[#0A7A94] text-white shadow-md'
                : 'text-gray-400 hover:text-white bg-white/5'
            }`}
          >
            <Clock size={15} />
            {t('En cours', 'In Progress')} ({inProgressCertificates.length})
          </button>
        </div>

        {activeTab === 'completed' && (
          <div className="relative w-full sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder={t('Rechercher un diplôme...', 'Search a diploma...')}
              className="w-full bg-[#1A2B32] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-[#0A7A94] transition-colors"
            />
          </div>
        )}
      </div>

      {/* Tab 1: Completed Certificates */}
      {activeTab === 'completed' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {filteredCerts.length === 0 ? (
            <div className="p-8 text-center bg-[#1A2B32] border border-white/10 rounded-2xl text-gray-400 text-xs">
              {t(`Aucun certificat ne correspond à votre recherche "${searchTerm}".`, `No certificates match "${searchTerm}".`)}
            </div>
          ) : (
            filteredCerts.map(cert => (
              <div 
                key={cert.id}
                className="bg-[#1A2B32] border border-white/10 hover:border-[#0A7A94] rounded-2xl p-5 sm:p-6 transition-all shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#0A7A94] to-[#0E98A8] flex items-center justify-center text-white shadow-md shrink-0 mt-0.5">
                    <Award size={26} />
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#0A7A94]/20 text-[#0E98A8] text-[10px] font-bold uppercase tracking-wider">
                        {cert.category}
                      </span>
                      {cert.grade && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 text-[10px] font-bold uppercase">
                          {cert.grade}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                      {cert.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-400 pt-1">
                      <span>{t('Délivré le :', 'Issued on:')} <strong>{cert.date}</strong></span>
                      <span>•</span>
                      <span>{t('Volume :', 'Hours:')} <strong>{cert.hours} {t('heures', 'hours')}</strong></span>
                      <span>•</span>
                      <span className="font-mono text-gray-300">{t('Réf :', 'Ref:')} {cert.code}</span>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 border-white/5">
                  <button
                    onClick={() => onViewCertificate(cert)}
                    className="flex-1 lg:flex-none px-4 py-2.5 bg-gradient-to-r from-[#F26522] to-[#EE591D] hover:from-[#EE591D] hover:to-[#F26522] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:scale-[1.02] active:scale-95"
                  >
                    <ExternalLink size={14} />
                    {t('Voir Diplôme', 'View Diploma')}
                  </button>

                  <button
                    onClick={() => handleDownload(cert)}
                    className="px-3.5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title={t('Télécharger le fichier PDF', 'Download PDF file')}
                  >
                    <Download size={14} />
                    <span className="hidden sm:inline">PDF</span>
                  </button>

                  <button
                    onClick={() => handleShare(cert)}
                    className="px-3.5 py-2.5 bg-white/5 hover:bg-white/10 text-[#0E98A8] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title={t('Copier le lien de partage certifié', 'Copy verified share link')}
                  >
                    <Share2 size={14} />
                    <span className="hidden sm:inline">{t('Partager', 'Share')}</span>
                  </button>
                </div>
              </div>
            ))
          )}

          {/* Guarantee Footer */}
          <div className="p-4 rounded-2xl bg-[#0A7A94]/15 border border-[#0A7A94]/30 flex items-center gap-3 text-xs text-gray-300">
            <ShieldCheck size={22} className="text-[#0E98A8] shrink-0" />
            <div>
              <p className="font-bold text-white text-xs">
                {t('Vérification Publique & Archivage Électronique', 'Public Verification & Digital Archiving')}
              </p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {t(
                  `Chaque titre délivré à ${userName} est infalsifiable et consultable par les employeurs 24h/24 via le portail officiel de vérification des compétences Cercle Hub RDC.`,
                  `Every credential issued to ${userName} is tamper-proof and verifiable 24/7 by employers via the official Cercle Hub DRC skills verification portal.`
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: In-Progress Certificates */}
      {activeTab === 'in_progress' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {inProgressCertificates.map(item => (
            <div 
              key={item.id}
              className="bg-[#1A2B32] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold text-[#0E98A8] uppercase tracking-wider">{item.category}</span>
                  <h3 className="text-sm sm:text-base font-bold text-white mt-0.5">{item.title}</h3>
                </div>
                <span className="text-xs font-black text-[#F26522]">
                  {item.progress}% {t('complété', 'completed')}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-[#122C34] h-2.5 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="bg-gradient-to-r from-[#0A7A94] to-[#F26522] h-full rounded-full transition-all duration-500" 
                  style={{ width: `${item.progress}%` }} 
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-gray-400 pt-1">
                <span>{item.nextModule}</span>
                <span className="text-gray-300 font-medium">
                  {t(`${item.completedHours}h sur ${item.totalHours}h validées`, `${item.completedHours}h of ${item.totalHours}h completed`)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default CertificatesScreen;

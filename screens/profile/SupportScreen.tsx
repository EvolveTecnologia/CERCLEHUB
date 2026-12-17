import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Phone, Mail, MapPin, Plus, CheckCircle2, 
  Clock, MessageSquare, ChevronDown, ChevronUp, 
  HelpCircle, Trash2, Check, RefreshCw 
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface Ticket {
  id: string;
  subject: string;
  category: string;
  priority: 'Basse' | 'Moyenne' | 'Haute' | 'Urgente';
  status: 'Ouvert' | 'En cours' | 'Résolu';
  date: string;
  description: string;
}

interface ChatMessage {
  id: number;
  type: 'bot' | 'user';
  text: string;
  options?: string[];
  action?: 'whatsapp';
}

export const SupportScreen: React.FC = () => {
  const { language, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'tickets' | 'chat' | 'faq'>('tickets');
  
  // Tickets CRUD State
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const saved = localStorage.getItem('cerclehub_support_tickets');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Ignored
      }
    }
    return [
      {
        id: 'TCK-2026-081',
        subject: 'Téléchargement hors-ligne sur tablette Android',
        category: 'Technique',
        priority: 'Moyenne',
        status: 'Résolu',
        date: '28/01/2026',
        description: 'La synchronisation des vidéos en 1080p prenait du temps avec une connexion mobile. Résolu après nettoyage du cache.'
      },
      {
        id: 'TCK-2026-114',
        subject: 'Attestation de participation pour mon employeur',
        category: 'Attestations & Diplômes',
        priority: 'Haute',
        status: 'En cours',
        date: '02/02/2026',
        description: 'Demande d\'édition d\'une attestation de présence signée avec tampon officiel Amanitech SARL.'
      }
    ];
  });

  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newCategory, setNewCategory] = useState('Accès aux cours');
  const [newPriority, setNewPriority] = useState<'Basse' | 'Moyenne' | 'Haute' | 'Urgente'>('Moyenne');
  const [newDescription, setNewDescription] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newDescription.trim()) {
      showToast(t('Veuillez remplir le sujet et la description du ticket.', 'Please fill in both the ticket subject and description.'));
      return;
    }

    const ticket: Ticket = {
      id: `TCK-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      subject: newSubject.trim(),
      category: newCategory,
      priority: newPriority,
      status: 'Ouvert',
      date: new Date().toLocaleDateString(language === 'en' ? 'en-US' : 'fr-FR'),
      description: newDescription.trim()
    };

    const updated = [ticket, ...tickets];
    setTickets(updated);
    try {
      localStorage.setItem('cerclehub_support_tickets', JSON.stringify(updated));
    } catch {
      // Ignored
    }

    setNewSubject('');
    setNewDescription('');
    setShowNewTicketModal(false);
    showToast(t(`Ticket ${ticket.id} créé avec succès ! Notre équipe va vous répondre.`, `Ticket ${ticket.id} created! Our team will respond shortly.`));
  };

  const handleDeleteTicket = (id: string) => {
    const updated = tickets.filter(t => t.id !== id);
    setTickets(updated);
    try {
      localStorage.setItem('cerclehub_support_tickets', JSON.stringify(updated));
    } catch {
      // Ignored
    }
    showToast(t('Ticket archivé.', 'Ticket archived.'));
  };

  const handleToggleResolved = (id: string) => {
    const updated = tickets.map(t => {
      if (t.id === id) {
        const nextStatus: Ticket['status'] = t.status === 'Résolu' ? 'En cours' : 'Résolu';
        return { ...t, status: nextStatus };
      }
      return t;
    });
    setTickets(updated);
    try {
      localStorage.setItem('cerclehub_support_tickets', JSON.stringify(updated));
    } catch {
      // Ignored
    }
  };

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 1,
      type: 'bot',
      text: language === 'en'
        ? 'Hello! Welcome to Cercle Hub Kinshasa support. How can we assist you today?'
        : 'Bonjour ! Bienvenue au service d\'assistance Cercle Hub Kinshasa. Comment pouvons-nous vous accompagner aujourd\'hui ?'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendChat = (text: string = chatInput) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { id: Date.now(), type: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      let reply = t(
        'Merci pour votre message. Un conseiller académique a pris en charge votre requête.',
        'Thank you for your message. An academic advisor has received your request.'
      );
      let action: 'whatsapp' | undefined = undefined;

      const lower = text.toLowerCase();
      if (lower.includes('certificat') || lower.includes('diplome') || lower.includes('certificate') || lower.includes('diploma')) {
        reply = t(
          'Vos certificats officiels sont générés automatiquement dès que vous terminez 100% des cours et validez les quiz avec 70% ou plus. Vous pouvez les télécharger dans la section \'Mes Certificats\'.',
          'Your official certificates are automatically generated once you complete 100% of lessons and pass quizzes with 70% or higher. You can download them under \'My Certificates\'.'
        );
      } else if (lower.includes('cours') || lower.includes('video') || lower.includes('course')) {
        reply = t(
          'Les vidéos peuvent être visionnées en streaming haute qualité ou téléchargées pour un visionnage 100% hors-ligne dans l\'application.',
          'Videos can be streamed in high quality or downloaded for 100% offline viewing inside the app.'
        );
      } else if (lower.includes('paiement') || lower.includes('m-pesa') || lower.includes('orange') || lower.includes('payment')) {
        reply = t(
          'Nous acceptons les paiements directs par M-Pesa, Orange Money, Airtel Money ainsi que les cartes Visa/Mastercard avec conversion instantanée en Francs Congolais.',
          'We accept direct payments via M-Pesa, Orange Money, Airtel Money, as well as Visa/Mastercard with instant Congolese Franc conversion.'
        );
      } else {
        reply = t(
          'Pour une assistance immédiate personnalisée avec un conseiller à Kinshasa, vous pouvez également échanger en direct sur WhatsApp.',
          'For immediate personalized help from a Kinshasa advisor, you can also chat live on WhatsApp.'
        );
        action = 'whatsapp';
      }

      setMessages(prev => [...prev, { id: Date.now() + 1, type: 'bot', text: reply, action }]);
    }, 700);
  };

  const openWhatsApp = () => {
    const text = encodeURIComponent(
      t(
        'Bonjour le Support Cercle Hub, j\'ai besoin d\'assistance concernant mon compte.',
        'Hello Cercle Hub Support, I need assistance with my account.'
      )
    );
    window.open(`https://wa.me/5521986738943?text=${text}`, '_blank');
  };

  // FAQ State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const faqs = [
    {
      q: t(
        'Comment télécharger des cours pour les regarder sans connexion internet ?',
        'How can I download courses for offline viewing?'
      ),
      a: t(
        'Dans la fiche de chaque cours ou vidéo, cliquez sur l\'icône "Télécharger". Les leçons stockées sont accessibles à tout moment depuis l\'onglet "Téléchargements" même en mode avion.',
        'On each course or material card, click the "Download" icon. Saved materials are available anytime in the "Downloads" tab, even in airplane mode.'
      )
    },
    {
      q: t(
        'Comment obtenir mon certificat officiel après une formation ?',
        'How do I obtain my official certificate after a course?'
      ),
      a: t(
        'Complétez l\'ensemble des modules du cours et réussissez l\'évaluation finale avec une note minimale de 70%. Votre certificat numérique sécurisé apparaîtra instantanément dans votre rubrique "Mes Certificats" avec un QR Code de vérification.',
        'Complete all course modules and pass the final assessment with at least 70%. Your verified digital certificate will appear immediately under "My Certificates" with a verification QR code.'
      )
    },
    {
      q: t(
        'Quels sont les moyens de paiement acceptés en RDC ?',
        'What payment methods are accepted in the DRC?'
      ),
      a: t(
        'Nous acceptons M-Pesa (Vodacom), Orange Money, Airtel Money, ainsi que les cartes bancaires internationales (Visa, Mastercard). Les reçus de paiement conformes sont téléchargeables depuis votre espace compte.',
        'We accept M-Pesa (Vodacom), Orange Money, Airtel Money, as well as international bank cards (Visa, Mastercard). Compliant payment receipts can be downloaded from your Account area.'
      )
    },
    {
      q: t(
        'Puis-je utiliser l\'application sur plusieurs appareils en simultané ?',
        'Can I use the application across multiple devices?'
      ),
      a: t(
        'Votre compte étudiant vous permet de vous connecter sur votre smartphone, votre tablette et votre ordinateur portable. Vos progrès de lecture et quiz sont automatiquement synchronisés en temps réel.',
        'Your learner account lets you sign in on your smartphone, tablet, and laptop. Your playback progress and quiz scores are automatically synced in real time.'
      )
    }
  ];

  const translateTicketStatus = (status: Ticket['status']) => {
    if (status === 'Résolu') return t('Résolu', 'Resolved');
    if (status === 'En cours') return t('En cours', 'In Progress');
    return t('Ouvert', 'Open');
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

      {/* Top Support Channels Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-[#1A2B32] p-4 rounded-2xl border border-white/10 flex items-center gap-3.5 shadow-md">
          <div className="bg-[#0A7A94]/20 p-3 rounded-xl text-[#0E98A8]">
            <Mail size={20}/>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              {t('Courriel Officiel', 'Official Email')}
            </p>
            <p className="text-white text-xs font-semibold truncate select-all">support@cerclehub.cd</p>
          </div>
        </div>

        <div className="bg-[#1A2B32] p-4 rounded-2xl border border-white/10 flex items-center gap-3.5 shadow-md">
          <div className="bg-emerald-500/20 p-3 rounded-xl text-emerald-400">
            <Phone size={20}/>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              {t('Ligne WhatsApp RDC', 'DRC WhatsApp Line')}
            </p>
            <p className="text-white text-xs font-semibold truncate select-all">+55 21 98673-8943</p>
          </div>
        </div>

        <div className="bg-[#1A2B32] p-4 rounded-2xl border border-white/10 flex items-center gap-3.5 shadow-md">
          <div className="bg-[#F26522]/20 p-3 rounded-xl text-[#F26522]">
            <MapPin size={20}/>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              {t('Siège Kinshasa', 'Kinshasa HQ')}
            </p>
            <p className="text-white text-xs font-semibold truncate">Immeuble Swiss Mart, Gombe</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-white/10 gap-3 overflow-x-auto hide-scrollbar">
        <button
          onClick={() => setActiveTab('tickets')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'tickets'
              ? 'border-[#F26522] text-white'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Clock size={15} />
          {t('Mes Tickets de Support', 'My Support Tickets')} ({tickets.length})
        </button>
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'chat'
              ? 'border-[#F26522] text-white'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <MessageSquare size={15} />
          {t('Messagerie en Direct', 'Live Messaging')}
        </button>
        <button
          onClick={() => setActiveTab('faq')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'faq'
              ? 'border-[#F26522] text-white'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <HelpCircle size={15} />
          {t('Questions Fréquentes (FAQ)', 'Frequently Asked Questions')}
        </button>
      </div>

      {/* Tab 1: Support Tickets CRUD */}
      {activeTab === 'tickets' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white uppercase tracking-tight">
                {t('Suivi de vos requêtes d\'assistance', 'Track Your Support Requests')}
              </h2>
              <p className="text-xs text-gray-400">
                {t(
                  'Ouvrez un ticket technique ou pédagogique pour une prise en charge garantie sous 2 heures ouvrées.',
                  'Open a technical or academic ticket for a guaranteed response within 2 business hours.'
                )}
              </p>
            </div>

            <button
              onClick={() => setShowNewTicketModal(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-[#F26522] to-[#EE591D] hover:from-[#EE591D] hover:to-[#F26522] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all hover:scale-[1.02] active:scale-95 shrink-0"
            >
              <Plus size={15} />
              {t('Nouveau Ticket', 'New Ticket')}
            </button>
          </div>

          {/* Tickets List */}
          <div className="space-y-3 pt-2">
            {tickets.length === 0 ? (
              <div className="p-8 text-center bg-[#1A2B32] border border-white/10 rounded-2xl text-gray-400 text-xs">
                {t('Vous n\'avez aucun ticket de support en cours.', 'You have no open support tickets.')}
              </div>
            ) : (
              tickets.map(ticket => (
                <div 
                  key={ticket.id} 
                  className="bg-[#1A2B32] border border-white/10 hover:border-[#0A7A94] rounded-2xl p-5 transition-all shadow-md space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#0E98A8] bg-[#0A7A94]/20 px-2 py-0.5 rounded-md">
                        {ticket.id}
                      </span>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        ticket.status === 'Résolu' 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {translateTicketStatus(ticket.status)}
                      </span>
                      <span className="text-[10px] text-gray-400 uppercase">
                        {t('Priorité:', 'Priority:')} {ticket.priority}
                      </span>
                    </div>

                    <span className="text-[11px] text-gray-400">
                      {t('Créé le :', 'Created on:')} {ticket.date}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white mb-1">
                      {ticket.subject}
                    </h3>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      {ticket.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                    <span className="text-[11px] text-gray-400">
                      {t('Catégorie :', 'Category:')} <strong>{ticket.category}</strong>
                    </span>

                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleToggleResolved(ticket.id)}
                        className="px-3 py-1 bg-white/5 hover:bg-white/10 text-xs font-semibold rounded-lg text-gray-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <Check size={13} className={ticket.status === 'Résolu' ? 'text-emerald-400' : 'text-gray-400'} />
                        {ticket.status === 'Résolu' ? t('Rouvrir', 'Reopen') : t('Marquer comme résolu', 'Mark as resolved')}
                      </button>
                      <button 
                        onClick={() => handleDeleteTicket(ticket.id)}
                        className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors cursor-pointer"
                        title={t('Archiver', 'Archive')}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Live Chat */}
      {activeTab === 'chat' && (
        <div className="bg-[#1A2B32] border border-white/10 rounded-2xl flex flex-col h-[520px] overflow-hidden shadow-xl animate-in fade-in duration-200">
          <div className="p-4 border-b border-white/10 bg-[#122C34] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <MessageSquare size={16} />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">
                  {t('Conseiller Support Cercle Hub', 'Cercle Hub Support Advisor')}
                </h3>
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> {t('En ligne • Kinshasa', 'Online • Kinshasa')}
                </span>
              </div>
            </div>

            <button
              onClick={openWhatsApp}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition-colors cursor-pointer"
            >
              <Phone size={13} />
              {t('Ouvrir WhatsApp', 'Open WhatsApp')}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3.5" ref={chatScrollRef}>
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                  msg.type === 'user'
                    ? 'bg-[#0A7A94] text-white rounded-br-none'
                    : 'bg-[#122C34] border border-white/10 text-gray-200 rounded-bl-none'
                }`}>
                  <p>{msg.text}</p>
                  {msg.action === 'whatsapp' && (
                    <button
                      onClick={openWhatsApp}
                      className="mt-2.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow"
                    >
                      <Phone size={13} />
                      {t('Continuer sur WhatsApp (+55 21 98673-8943)', 'Continue on WhatsApp (+55 21 98673-8943)')}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-[#122C34] border border-white/10 rounded-2xl p-3 text-xs text-gray-400 flex items-center gap-2">
                  <RefreshCw size={13} className="animate-spin text-[#0E98A8]" />
                  <span>{t('Un conseiller rédige une réponse...', 'An advisor is typing a reply...')}</span>
                </div>
              </div>
            )}
          </div>

          <div className="p-3 bg-[#122C34] border-t border-white/10 flex gap-2">
            <input 
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSendChat(); }}
              placeholder={t('Posez votre question à notre assistance...', 'Ask our support team a question...')}
              className="flex-1 bg-[#1A2B32] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#0A7A94]"
            />
            <button
              onClick={() => handleSendChat()}
              className="px-4 py-2.5 bg-[#F26522] hover:bg-[#EE591D] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Send size={14} />
              {t('Envoyer', 'Send')}
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: FAQ */}
      {activeTab === 'faq' && (
        <div className="space-y-3 animate-in fade-in duration-200">
          {faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div 
                key={index}
                className="bg-[#1A2B32] border border-white/10 rounded-2xl overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-left gap-3 cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-bold text-white leading-snug">
                    {faq.q}
                  </span>
                  <div className="p-1 rounded-lg bg-white/5 text-gray-400 shrink-0">
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-gray-300 leading-relaxed border-t border-white/5 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Create New Ticket */}
      {showNewTicketModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <form 
            onSubmit={handleCreateTicket}
            className="bg-[#1A2B32] border border-white/10 rounded-3xl p-6 sm:p-8 w-full max-w-lg space-y-4 shadow-2xl text-white"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-base font-bold uppercase tracking-tight text-white">
                {t('Ouvrir un Nouveau Ticket d\'Assistance', 'Open a New Support Ticket')}
              </h3>
              <button 
                type="button" 
                onClick={() => setShowNewTicketModal(false)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-300 uppercase">
                {t('Sujet de la demande', 'Request Subject')}
              </label>
              <input 
                type="text"
                required
                value={newSubject}
                onChange={e => setNewSubject(e.target.value)}
                placeholder={t('Ex: Problème d\'accès à la leçon 4...', 'e.g. Issue accessing lesson 4...')}
                className="w-full bg-[#122C34] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#0A7A94]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray-300 uppercase">
                  {t('Catégorie', 'Category')}
                </label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value)}
                  className="w-full bg-[#122C34] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-[#0A7A94]"
                >
                  <option value="Accès aux cours">{t('Accès aux cours', 'Course Access')}</option>
                  <option value="Attestations & Diplômes">{t('Attestations & Diplômes', 'Certificates & Diplomas')}</option>
                  <option value="Question Pédagogique">{t('Question Pédagogique', 'Academic Question')}</option>
                  <option value="Abonnement & Facturation">{t('Abonnement & Facturation', 'Subscription & Billing')}</option>
                  <option value="Technique & Application">{t('Technique & Application', 'Technical & App')}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray-300 uppercase">
                  {t('Priorité', 'Priority')}
                </label>
                <select
                  value={newPriority}
                  onChange={e => setNewPriority(e.target.value as any)}
                  className="w-full bg-[#122C34] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-[#0A7A94]"
                >
                  <option value="Basse">{t('Basse', 'Low')}</option>
                  <option value="Moyenne">{t('Moyenne', 'Medium')}</option>
                  <option value="Haute">{t('Haute', 'High')}</option>
                  <option value="Urgente">{t('Urgente', 'Urgent')}</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-300 uppercase">
                {t('Description détaillée', 'Detailed Description')}
              </label>
              <textarea 
                rows={4}
                required
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
                placeholder={t('Précisez votre demande, le module concerné ou l\'anomalie rencontrée...', 'Describe your request, module, or issue encountered...')}
                className="w-full bg-[#122C34] border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:border-[#0A7A94] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setShowNewTicketModal(false)}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
              >
                {t('Annuler', 'Cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#F26522] hover:bg-[#EE591D] text-white rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer transition-all shadow-md"
              >
                {t('Soumettre le Ticket', 'Submit Ticket')}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};

export default SupportScreen;

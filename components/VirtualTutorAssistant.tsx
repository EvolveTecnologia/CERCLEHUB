import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sparkles, Send, Bot, BookOpen, RefreshCw, X,
  ArrowRight, Volume2, VolumeX, Mic, MicOff, UserCheck
} from 'lucide-react';
import { COURSES } from '../constants';
import { Course } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface VirtualTutorAssistantProps {
  initialCourse?: Course | null;
  onClose?: () => void;
  isFloating?: boolean;
}

function getStoredStudentContext() {
  let profile = {
    name: 'Placide Baundja Ikuba',
    email: 'placide.baundja@cerclehub.cd',
    cpf: 'CD-KN-89241',
    avatar: '/perfil.jpg',
    level: 12,
    plan: 'Abonnement Professionnel',
    city: 'Kinshasa, Gombe',
    skills: ['Management Agile', 'Transformation Digitale', 'Leadership Stratégique'],
  };

  try {
    const saved = localStorage.getItem('cerclehub_user_profile');
    if (saved) profile = { ...profile, ...JSON.parse(saved) };
  } catch {
    // Ignore parse errors
  }

  let downloadsCount = 0;
  let myListCount = 0;
  try {
    const dl = localStorage.getItem('cerclehub_downloads');
    if (dl) downloadsCount = JSON.parse(dl).length;
    const ml = localStorage.getItem('cerclehub_mylist');
    if (ml) myListCount = JSON.parse(ml).length;
  } catch {
    // Ignore
  }

  return {
    ...profile,
    certificatesCount: 4,
    downloadsCount,
    myListCount,
  };
}

export const VirtualTutorAssistant: React.FC<VirtualTutorAssistantProps> = ({
  initialCourse = null,
  onClose,
  isFloating = false,
}) => {
  const { language, t } = useLanguage();
  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourse ? initialCourse.id : 'all');
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const hasSpokenWelcomeRef = useRef<boolean>(false);

  const studentContext = getStoredStudentContext();
  const selectedCourse = COURSES.find((c) => c.id === selectedCourseId);

  const getWelcomeMessage = useCallback(
    (lang: 'fr' | 'en') => {
      const firstName = studentContext.name.split(' ')[0] || 'Placide';
      if (lang === 'en') {
        return initialCourse
          ? `Hello ${firstName}. I am Clara, your Cercle Hub Assistant for **${initialCourse.title}**.\n\nI communicate with you in both clear female voice and text. Ask me any question about this course or check your student profile, certificates, and progress.`
          : `Hello ${firstName}. I am Clara, your Cercle Hub Voice and Text Assistant.\n\nYou are currently at **Level ${studentContext.level}** with **${studentContext.certificatesCount} certificates**. Ask me any question about your courses or your student data!`;
      }
      return initialCourse
        ? `Bonjour ${firstName}. Je suis Clara, votre Assistante Cercle Hub dédiée à **${initialCourse.title}**.\n\nJe communique avec vous par voix féminine claire et par texte. Posez-moi vos questions de cours ou interrogez-moi sur vos données étudiant.`
        : `Bonjour ${firstName}. Je suis Clara, votre Assistante Vocale et Textuelle Cercle Hub.\n\nVous êtes actuellement au **Niveau ${studentContext.level}** avec **${studentContext.certificatesCount} certificats**. Posez-moi vos questions de formation ou consultez vos données personnelles !`;
    },
    [initialCourse, studentContext.name, studentContext.level, studentContext.certificatesCount]
  );

  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      content: getWelcomeMessage(language),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  // Stop any playing audio
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  // Speak using server neural female voice first, then clear browser female SpeechSynthesis fallback
  const speakFemaleVoice = useCallback(
    async (rawText: string, lang: 'fr' | 'en') => {
      if (!voiceEnabled) return;
      stopAudio();

      const cleanText = rawText
        .replace(/[*#_`~>]/g, '')
        .replace(/\n+/g, '. ')
        .trim();

      if (!cleanText) return;
      setIsSpeaking(true);

      // 1. Try high-clarity server female voice TTS endpoint
      try {
        const res = await fetch('/api/assistant/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: cleanText, language: lang }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.audioBase64 && !data.fallbackTts) {
            const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
            audioRef.current = audio;
            audio.onended = () => setIsSpeaking(false);
            audio.onerror = () => setIsSpeaking(false);
            await audio.play();
            return;
          }
        }
      } catch {
        // Fallback to Web Speech API
      }

      // 2. Crisp Female Web Speech Synthesis Fallback
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.lang = lang === 'en' ? 'en-GB' : 'fr-FR';
          utterance.rate = 0.96;
          utterance.pitch = 1.08;

          const voices = window.speechSynthesis.getVoices();
          const targetPrefix = lang === 'en' ? 'en' : 'fr';
          const preferredFemaleKeywords =
            lang === 'en'
              ? ['female', 'samantha', 'victoria', 'karen', 'serena', 'kate', 'zira', 'libby', 'sonia', 'uk english female']
              : ['female', 'hortense', 'amelie', 'amélie', 'denise', 'julie', 'léa', 'lea', 'charlotte', 'celine', 'céline', 'aurelie', 'français'];

          const matchingLangVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(targetPrefix));
          const femaleVoice =
            matchingLangVoices.find((v) =>
              preferredFemaleKeywords.some((kw) => v.name.toLowerCase().includes(kw))
            ) || matchingLangVoices[0];

          if (femaleVoice) {
            utterance.voice = femaleVoice;
          }

          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          setIsSpeaking(false);
        }
      } else {
        setIsSpeaking(false);
      }
    },
    [voiceEnabled, stopAudio]
  );

  // When language changes, reset welcome greeting in the new language and announce it clearly in voice & text
  useEffect(() => {
    const welcomeText = getWelcomeMessage(language);
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [
          {
            id: 'welcome',
            role: 'assistant',
            content: welcomeText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ];
      }
      return prev;
    });
  }, [language, getWelcomeMessage]);

  // Speak welcome message once when triggered/mounted if voice is enabled
  useEffect(() => {
    if (!hasSpokenWelcomeRef.current && voiceEnabled) {
      hasSpokenWelcomeRef.current = true;
      const timer = setTimeout(() => {
        speakFemaleVoice(getWelcomeMessage(language), language);
      }, 350);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [getWelcomeMessage, language, speakFemaleVoice, voiceEnabled]);

  useEffect(() => {
    return () => {
      stopAudio();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
    };
  }, [stopAudio]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    const historyPayload = messages.map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      content: m.content,
    }));

    const courseContextPayload = selectedCourse
      ? {
          id: selectedCourse.id,
          title: selectedCourse.title,
          category: selectedCourse.category,
          description: selectedCourse.description,
        }
      : null;

    const currentStudent = getStoredStudentContext();

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: historyPayload,
          courseContext: courseContextPayload,
          language,
          studentContext: currentStudent,
        }),
      });

      const data = await response.json();
      const replyContent =
        data.text ||
        (language === 'en'
          ? 'I am here to assist you with your courses and learner account.'
          : 'Je suis à votre écoute pour vous accompagner dans vos cours.');

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: replyContent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      speakFemaleVoice(replyContent, language);
    } catch {
      const offlineMsg =
        language === 'en'
          ? `Hello ${currentStudent.name}. You are at Level ${currentStudent.level} on your ${currentStudent.plan}. How can I help you with your courses today?`
          : `Bonjour ${currentStudent.name}. Vous êtes au Niveau ${currentStudent.level} sur votre ${currentStudent.plan}. Comment puis-je vous aider aujourd'hui ?`;

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: offlineMsg,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      speakFemaleVoice(offlineMsg, language);
    } finally {
      setIsLoading(false);
    }
  };

  // Voice Input Microphone (Speech-to-Text in chosen language)
  const toggleVoiceInput = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    stopAudio();
    const recognition = new SpeechRec();
    recognition.lang = language === 'en' ? 'en-US' : 'fr-FR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        handleSendMessage(transcript);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const suggestions =
    language === 'en'
      ? selectedCourse
        ? [
            `What are the key takeaways from ${selectedCourse.title}?`,
            `Check my student level and certificates`,
            `Create a 3-question review quiz for this course`,
          ]
        : [
            `Inform me about my student profile & certificates`,
            `Explain Agile project management in the DRC`,
            `How do I earn my Cercle Hub certification?`,
          ]
      : selectedCourse
      ? [
          `Quels sont les points clés de ${selectedCourse.title} ?`,
          `Quelles sont mes données étudiant et certificats ?`,
          `Prépare-moi un quiz de révision en 3 questions`,
        ]
      : [
          `Informe-moi sur mon dossier étudiant et mes certificats`,
          `Explique-moi la gestion de projet Agile en RDC`,
          `Comment réussir ma certification Cercle Hub ?`,
        ];

  const parseBold = (str: string) => {
    const parts = str.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  const formatMarkdown = (text: string) => {
    return text.split('\n').map((line, idx) => {
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const bulletText = line.trim().replace(/^[-*]\s+/, '');
        return (
          <div key={idx} className="flex items-start gap-2 my-1 pl-1">
            <span className="text-[#0E98A8] text-xs font-bold leading-5">•</span>
            <p className="text-xs leading-relaxed text-gray-200">{parseBold(bulletText)}</p>
          </div>
        );
      }
      if (!line.trim()) return <div key={idx} className="h-2" />;
      return (
        <p key={idx} className="text-xs leading-relaxed text-gray-200">
          {parseBold(line)}
        </p>
      );
    });
  };

  const hasSpeechRec =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  return (
    <div
      className={`flex flex-col bg-[#122C34] text-white ${
        isFloating
          ? 'h-full max-h-[85vh] rounded-2xl border border-[#0A7A94]/40 shadow-2xl overflow-hidden'
          : 'h-screen pb-16 md:pb-0'
      }`}
    >
      {/* Top Bar */}
      <div className="bg-[#1A2B32] border-b border-white/10 px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0A7A94] via-[#0E98A8] to-[#F26522] flex items-center justify-center text-white shadow-lg shrink-0 relative">
            <Sparkles size={19} />
            {isSpeaking && (
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#1A2B32] animate-ping" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider text-white truncate">
                {t('Clara • Assistante IA', 'Clara • AI Assistant')}
              </h2>
              <span className="text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0A7A94]/30 text-[#0E98A8] border border-[#0A7A94]/50 shrink-0">
                {language === 'en' ? 'EN • Voice & Text' : 'FR • Voix & Texte'}
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-gray-300 truncate">
              {isSpeaking
                ? t('Lecture vocale claire en cours...', 'Speaking clearly in English...')
                : t('Voix féminine claire & assistance étudiant', 'Clear female voice & student guidance')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Student Data Quick Button */}
          <button
            type="button"
            onClick={() =>
              handleSendMessage(
                language === 'en'
                  ? 'Inform me about my student profile data, level, and certificates.'
                  : 'Donne-moi les informations de mon profil étudiant, mon niveau et mes certificats.'
              )
            }
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-[#0E98A8] cursor-pointer"
          >
            <UserCheck size={14} />
            {t('Mes Données', 'My Data')}
          </button>

          {/* Voice Toggle */}
          <button
            type="button"
            onClick={() => {
              if (voiceEnabled) {
                stopAudio();
                setVoiceEnabled(false);
              } else {
                setVoiceEnabled(true);
              }
            }}
            className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              voiceEnabled
                ? 'bg-[#0A7A94]/25 border-[#0E98A8] text-[#0E98A8]'
                : 'bg-white/5 border-white/10 text-gray-400'
            }`}
            title={voiceEnabled ? t('Couper le son', 'Mute voice') : t('Activer la voix féminine', 'Enable voice')}
          >
            {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {onClose && (
            <button
              onClick={() => {
                stopAudio();
                onClose();
              }}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Course Selector */}
      <div className="bg-[#122C34] px-4 sm:px-5 py-2.5 border-b border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
        <div className="flex items-center gap-2 text-gray-300">
          <BookOpen size={14} className="text-[#F26522]" />
          <span className="font-semibold text-[10px] uppercase tracking-wider text-gray-400">
            {t('Formation ciblée :', 'Target Course:')}
          </span>
        </div>
        <select
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="bg-[#1A2B32] text-white border border-white/15 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-[#0A7A94] cursor-pointer max-w-xs md:max-w-md"
        >
          <option value="all">{t('Toutes les formations / Dossier Étudiant', 'All Courses / Student Profile')}</option>
          {COURSES.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 hide-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex items-start gap-3 max-w-[92%] md:max-w-[78%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className="shrink-0 pt-0.5">
                {msg.role === 'user' ? (
                  <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-[#0A7A94] shadow-md bg-[#1A2B32]">
                    <img src={studentContext.avatar} alt={studentContext.name} className="w-full h-full object-cover aspect-square rounded-full" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0A7A94] to-[#F26522] flex items-center justify-center text-white shadow-md">
                    <Bot size={17} />
                  </div>
                )}
              </div>

              <div
                className={`p-4 rounded-2xl shadow-lg ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-[#F26522] to-[#EE591D] text-white rounded-tr-none'
                    : 'bg-[#1A2B32] border border-white/10 text-gray-200 rounded-tl-none'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="flex items-center justify-between gap-3 pb-2 mb-2 border-b border-white/10 text-[10px]">
                    <span className="font-bold text-[#0E98A8] uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles size={11} /> {t('Clara • Assistante Cercle Hub', 'Clara • Cercle Hub Assistant')}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakFemaleVoice(msg.content, language)}
                      className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#0A7A94]/25 hover:bg-[#0A7A94]/45 text-[#0E98A8] font-bold cursor-pointer transition-colors"
                      title={t('Écouter la réponse', 'Listen to answer')}
                    >
                      <Volume2 size={12} />
                      <span>{t('Écouter', 'Listen')}</span>
                    </button>
                  </div>
                )}

                <div className="space-y-1">{formatMarkdown(msg.content)}</div>

                <div className={`text-[9px] mt-2 text-right ${msg.role === 'user' ? 'text-white/70' : 'text-gray-400'}`}>
                  {msg.timestamp}
                </div>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="flex items-start gap-3 max-w-[80%]">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0A7A94] to-[#F26522] flex items-center justify-center text-white shadow-md">
                <Bot size={17} />
              </div>
              <div className="bg-[#1A2B32] border border-white/10 p-4 rounded-2xl rounded-tl-none">
                <div className="flex items-center gap-2 text-xs text-[#0E98A8] font-bold">
                  <RefreshCw size={14} className="animate-spin" />
                  <span>{t('Préparation de la réponse vocale et écrite...', 'Preparing voice and text response...')}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-4 py-2 bg-[#122C34] border-t border-white/5 flex gap-2 overflow-x-auto hide-scrollbar shrink-0">
        {suggestions.map((sug, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(sug)}
            className="px-3 py-1.5 rounded-xl bg-[#1A2B32] hover:bg-[#0A7A94]/40 border border-white/10 text-[11px] text-gray-300 hover:text-white whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>{sug}</span>
            <ArrowRight size={11} className="text-[#0E98A8]" />
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[#1A2B32] border-t border-white/10 shrink-0 pb-6 md:pb-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          {hasSpeechRec && (
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`p-3 rounded-2xl transition-all shadow-lg cursor-pointer shrink-0 ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-[#122C34] hover:bg-white/10 border border-white/15 text-[#0E98A8]'
              }`}
              title={t('Parler au micro', 'Speak with microphone')}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
          )}

          <div className="flex-1 bg-[#122C34] border border-white/15 focus-within:border-[#0A7A94] rounded-2xl px-4 py-2.5 flex items-center gap-2 shadow-inner">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                language === 'en'
                  ? 'Ask about a course or your student profile...'
                  : 'Posez une question sur un cours ou votre profil...'
              }
              className="w-full bg-transparent text-white text-xs placeholder-gray-400 outline-none"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="p-3 bg-[#F26522] hover:bg-[#EE591D] disabled:opacity-40 text-white rounded-2xl transition-all shadow-lg cursor-pointer shrink-0"
            title={t('Envoyer', 'Send')}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default VirtualTutorAssistant;

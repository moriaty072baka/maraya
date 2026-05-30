
import React, { useState, useMemo, useEffect } from 'react';
import { QUIZZES } from './constants';
import { Quiz, AppState, Question } from './types';
import { generateDeepAnalysis, translateQuiz, translateUIStrings } from './services/gemini';
import { UI_STRINGS, SUPPORTED_LANGUAGES } from './translations';
import { 
  Menu, X, Sparkles, TrendingUp, User, 
  ArrowRight, ShieldCheck, Share2, Crown, 
  BookOpen, Rocket, Search, DollarSign,
  CheckCircle2, Lock, ChevronLeft, ChevronRight,
  Clock, Flame, Star, Zap, Download, Languages,
  Moon, Sun, Eye, BarChart3, Target, Map,
  LayoutGrid, Heart, Brain, Trophy, Fingerprint,
  ZapOff, Activity, Shield, Lightbulb, Compass,
  Apple, MessageCircle, Send, Globe
} from 'lucide-react';

// --- Sub-components ---

const Header = ({ 
  onNavigate, 
  lang, 
  onSelectLang,
  isDarkMode,
  onToggleTheme,
  t
}: { 
  onNavigate: (s: AppState) => void, 
  lang: string, 
  onSelectLang: (code: string) => void,
  isDarkMode: boolean,
  onToggleTheme: () => void,
  t: any
}) => {
  const [showLangs, setShowLangs] = useState(false);
  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === lang) || SUPPORTED_LANGUAGES[0];

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => onNavigate('home')}
        >
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20">
            <Sparkles size={24} />
          </div>
          <span className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            {lang === 'ar' ? 'مرايا' : 'Maraya'}
          </span>
        </div>
        
        <nav className="hidden lg:flex items-center gap-8 text-slate-600 dark:text-slate-400 font-semibold">
          <button onClick={() => onNavigate('home')} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">{t.home}</button>
          <button className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-4 py-2 rounded-full text-sm hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-all flex items-center gap-2">
            <Crown size={16} /> {t.premium}
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <button 
            onClick={onToggleTheme}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
            aria-label="Toggle Theme"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <div className="relative">
            <button 
              onClick={() => setShowLangs(!showLangs)}
              className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-3 py-1.5 rounded-xl text-slate-700 dark:text-slate-300 font-bold text-sm transition-all border border-transparent hover:border-indigo-200"
            >
              <Globe size={18} className="text-indigo-600 dark:text-indigo-400" />
              <span className="hidden sm:inline">{currentLangObj.flag} {currentLangObj.name}</span>
            </button>
            
            {showLangs && (
              <div className="absolute top-full mt-2 right-0 bg-white dark:bg-slate-800 shadow-2xl rounded-2xl border border-slate-100 dark:border-slate-700 py-2 w-56 max-h-[70vh] overflow-y-auto z-50 animate-in fade-in slide-in-from-top-2">
                {SUPPORTED_LANGUAGES.map(l => (
                  <button
                    key={l.code}
                    onClick={() => {
                      onSelectLang(l.code);
                      setShowLangs(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors ${lang === l.code ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-600 dark:text-slate-300'}`}
                  >
                    <span>{l.flag}</span>
                    <span>{l.name}</span>
                    {lang === l.code && <CheckCircle2 size={14} className="ml-auto" />}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <button className="lg:hidden text-slate-600 dark:text-slate-400">
            <Menu />
          </button>
        </div>
      </div>
    </header>
  );
};

const CommentSection = ({ lang, t }: { lang: string, t: any }) => {
  const ct = t.comments;
  const [comments, setComments] = useState([
    { id: 1, name: lang === 'ar' ? 'سارة المنصور' : 'Sarah Adams', text: lang === 'ar' ? 'التحليل كان دقيقاً جداً! فعلاً شعرت أن الاختبار يتحدث عني.' : 'The analysis was so accurate! I felt like the quiz was talking about me.', color: 'bg-rose-500', initials: 'S' },
    { id: 2, name: lang === 'ar' ? 'خالد عبدالله' : 'Khalid A.', text: lang === 'ar' ? 'أكثر ما أعجبني هو تقرير البريميوم، يستحق كل قرش.' : 'What I liked most was the premium report, definitely worth it.', color: 'bg-indigo-500', initials: 'K' },
    { id: 3, name: lang === 'ar' ? 'نورة' : 'Noura', text: lang === 'ar' ? 'بصراحة الاختبار جعلني أعيد التفكير في بعض تصرفاتي.' : 'Honestly, the quiz made me rethink some of my actions.', color: 'bg-emerald-500', initials: 'N' }
  ]);
  const [newName, setNewName] = useState('');
  const [newComment, setNewComment] = useState('');

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newComment.trim()) return;
    
    const newEntry = {
      id: Date.now(),
      name: newName,
      text: newComment,
      color: 'bg-slate-600',
      initials: newName.charAt(0).toUpperCase()
    };
    setComments([newEntry, ...comments]);
    setNewName('');
    setNewComment('');
  };

  return (
    <div className="mt-20 border-t border-slate-100 dark:border-slate-800 pt-16">
      <div className="flex items-center gap-3 mb-10">
        <MessageCircle className="text-indigo-600" size={32} />
        <h3 className="text-3xl font-black text-slate-900 dark:text-white">{ct.title}</h3>
      </div>

      <form onSubmit={handlePost} className="mb-12 bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-lg border border-slate-100 dark:border-slate-700">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input 
            type="text" 
            placeholder={ct.namePlaceholder}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white font-bold"
          />
        </div>
        <textarea 
          placeholder={ct.placeholder}
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          rows={3}
          className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white font-medium mb-4"
        />
        <button 
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-8 py-4 rounded-2xl flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-indigo-100 dark:shadow-none"
        >
          {ct.post} <Send size={18} />
        </button>
      </form>

      <div className="space-y-6">
        {comments.map(c => (
          <div key={c.id} className="flex gap-4 p-6 rounded-3xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border border-slate-50 dark:border-slate-700 hover:shadow-md transition-all">
            <div className={`w-12 h-12 ${c.color} rounded-full flex-shrink-0 flex items-center justify-center text-white font-black text-xl shadow-inner`}>
              {c.initials}
            </div>
            <div>
              <h5 className="font-black text-slate-800 dark:text-slate-100 mb-1">{c.name}</h5>
              <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">{c.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const QuizCard = ({ 
  quiz, 
  onSelect, 
  lang,
  t
}: { 
  quiz: Quiz, 
  onSelect: (q: Quiz) => void, 
  lang: string,
  t: any,
  key?: React.Key
}) => {
  return (
    <div 
      onClick={() => onSelect(quiz)}
      className="group bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-xl hover:shadow-indigo-100 dark:hover:shadow-indigo-900/20 transition-all cursor-pointer relative overflow-hidden flex flex-col h-full"
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <span className="text-6xl">{quiz.icon}</span>
      </div>
      <div className="mb-4 w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
        <Zap size={20} />
      </div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2 leading-tight">
        {quiz.title}
      </h3>
      <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2">
        {quiz.description}
      </p>
      <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded">{quiz.questions.length} {lang === 'ar' ? 'سؤال' : 'Questions'}</span>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded flex items-center gap-1">
            <TrendingUp size={10} /> {lang === 'ar' ? 'نشط' : 'Active'}
          </span>
        </div>
        <button className={`text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1 text-sm transition-transform ${lang === 'ar' ? 'group-hover:translate-x-[-4px]' : 'group-hover:translate-x-[4px]'}`}>
          {lang === 'ar' ? 'ابدأ الآن' : 'Start Now'} {lang === 'ar' ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>
    </div>
  );
};

const QuizEngine = ({ 
  quiz, 
  onComplete, 
  lang 
}: { 
  quiz: Quiz, 
  onComplete: (score: number) => void, 
  lang: string 
}) => {
  const [currentStep, setCurrentStep] = useState(-1);
  const [score, setScore] = useState(0);

  const currentQuestion = quiz.questions[currentStep];
  const progress = ((currentStep + 1) / quiz.questions.length) * 100;

  const handleOptionSelect = (points: number) => {
    setScore(s => s + points);
    if (currentStep < quiz.questions.length - 1) {
      setCurrentStep(s => s + 1);
    } else {
      onComplete(score + points);
    }
  };

  if (currentStep === -1) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4">
        <div className="text-center bg-white dark:bg-slate-800 p-8 md:p-12 rounded-[2.5rem] shadow-2xl border border-indigo-50 dark:border-slate-700 relative overflow-hidden transition-colors duration-300">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-600"></div>
          <div className="w-24 h-24 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center text-5xl mx-auto mb-6 shadow-inner">
            {quiz.icon}
          </div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-4">{quiz.title}</h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed mb-8">{quiz.intro}</p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
              <span className="block text-2xl font-bold text-indigo-600 dark:text-indigo-400">2.5M+</span>
              <span className="text-xs text-slate-400 font-bold uppercase">{lang === 'ar' ? 'شاركوا الاختبار' : 'Participants'}</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
              <span className="block text-2xl font-bold text-indigo-600 dark:text-indigo-400">98%</span>
              <span className="text-xs text-slate-400 font-bold uppercase">{lang === 'ar' ? 'دقة التحليل' : 'Accuracy'}</span>
            </div>
          </div>

          <button 
            onClick={() => setCurrentStep(0)}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-2xl text-xl shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            {lang === 'ar' ? 'ابدأ رحلة الاكتشاف' : 'Start Discovery Journey'} {lang === 'ar' ? <ChevronLeft size={24} /> : <ChevronRight size={24} />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="mb-8">
        <div className="flex justify-between items-end mb-2 px-2">
          <span className="text-indigo-600 dark:text-indigo-400 font-black flex items-center gap-2">
            <Zap size={16} /> {lang === 'ar' ? 'سؤال' : 'Question'} {currentStep + 1} / {quiz.questions.length}
          </span>
          <span className="text-slate-400 font-bold text-sm">{Math.round(progress)}% {lang === 'ar' ? 'مكتمل' : 'Complete'}</span>
        </div>
        <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border-2 border-white dark:border-slate-700 shadow-sm">
          <div 
            className="h-full bg-indigo-600 transition-all duration-500 rounded-full shadow-[0_0_10px_rgba(79,70,229,0.5)]" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-700 transition-colors duration-300">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-10 text-center leading-snug min-h-[80px] flex items-center justify-center">
          {currentQuestion.text}
        </h2>
        
        <div className="space-y-4">
          {currentQuestion.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleOptionSelect(opt.points)}
              className={`w-full p-6 bg-slate-50 dark:bg-slate-900 border-2 border-transparent hover:border-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-2xl transition-all group relative active:scale-[0.98] ${lang === 'ar' ? 'text-right' : 'text-left'}`}
            >
              <span className={`text-lg font-bold text-slate-700 dark:text-slate-300 group-hover:text-indigo-800 dark:group-hover:text-indigo-300 block ${lang === 'ar' ? 'pr-2' : 'pl-2'}`}>
                {opt.text}
              </span>
              <div className={`absolute ${lang === 'ar' ? 'left-6' : 'right-6'} top-1/2 -translate-y-1/2 w-8 h-8 border-2 border-slate-300 dark:border-slate-600 rounded-full group-hover:border-indigo-600 dark:group-hover:border-indigo-400 flex items-center justify-center bg-white dark:bg-slate-800`}>
                <div className="w-3.5 h-3.5 bg-indigo-600 dark:bg-indigo-400 rounded-full scale-0 group-hover:scale-100 transition-transform duration-300" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const ResultPage = ({ quiz, score, onRestart, lang, t }: { quiz: Quiz, score: number, onRestart: () => void, lang: string, t: any }) => {
  const [showPremium, setShowPremium] = useState(false);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [deepAnalysis, setDeepAnalysis] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(599); 
  const [shareCount, setShareCount] = useState(0);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const result = useMemo(() => {
    return [...quiz.results].sort((a, b) => b.minScore - a.minScore).find(r => score >= r.minScore) || quiz.results[0];
  }, [quiz, score]);

  const handleUnlockPremium = async () => {
    setLoadingAnalysis(true);
    const analysis = await generateDeepAnalysis(quiz.title, result.title, score, lang);
    setDeepAnalysis(analysis || null);
    setLoadingAnalysis(false);
    setShowPremium(true);
  };

  const handleShareToUnlock = () => {
    if (shareCount < 4) {
      const newCount = shareCount + 1;
      setShareCount(newCount);
      if (newCount >= 4) {
        handleUnlockPremium();
      }
    }
  };

  const traits = useMemo(() => {
    const baseTraits = [
      { id: 'analytical', label: lang === 'ar' ? 'تحليلي' : 'Analytical', value: Math.min(100, (score / 400) * 100 + 10), icon: <Fingerprint size={20} /> },
      { id: 'creative', label: lang === 'ar' ? 'إبداعي' : 'Creative', value: Math.abs(60 - (score / 400) * 100), icon: <Lightbulb size={20} /> },
      { id: 'social', label: lang === 'ar' ? 'اجتماعي' : 'Social', value: Math.min(100, (score / 400) * 100 - 5), icon: <Activity size={20} /> },
      { id: 'resilient', label: lang === 'ar' ? 'مرن' : 'Resilient', value: Math.min(100, (score / 400) * 100 + 20), icon: <Compass size={20} /> }
    ];
    return baseTraits;
  }, [score, lang]);

  const categoryColor = useMemo(() => {
    switch(quiz.category) {
      case 'personality': return 'indigo';
      case 'success': return 'amber';
      case 'relationships': return 'rose';
      case 'intelligence': return 'emerald';
      case 'health': return 'green';
      default: return 'indigo';
    }
  }, [quiz.category]);

  const categoryStyles = useMemo(() => {
    const styles: Record<string, { 
      bg: string, 
      text: string, 
      border: string, 
      shadow: string, 
      hoverBg: string, 
      hoverText: string,
      bgLight: string,
      shadowLg: string
    }> = {
      indigo: { 
        bg: 'bg-indigo-600', 
        text: 'text-indigo-600', 
        border: 'border-indigo-100', 
        shadow: 'shadow-indigo-900/40',
        hoverBg: 'hover:bg-indigo-50',
        hoverText: 'hover:text-indigo-600',
        bgLight: 'bg-indigo-50',
        shadowLg: 'shadow-indigo-600/30'
      },
      amber: { 
        bg: 'bg-amber-600', 
        text: 'text-amber-600', 
        border: 'border-amber-100', 
        shadow: 'shadow-amber-900/40',
        hoverBg: 'hover:bg-amber-50',
        hoverText: 'hover:text-amber-600',
        bgLight: 'bg-amber-50',
        shadowLg: 'shadow-amber-600/30'
      },
      rose: { 
        bg: 'bg-rose-600', 
        text: 'text-rose-600', 
        border: 'border-rose-100', 
        shadow: 'shadow-rose-900/40',
        hoverBg: 'hover:bg-rose-50',
        hoverText: 'hover:text-rose-600',
        bgLight: 'bg-rose-50',
        shadowLg: 'shadow-rose-600/30'
      },
      emerald: { 
        bg: 'bg-emerald-600', 
        text: 'text-emerald-600', 
        border: 'border-emerald-100', 
        shadow: 'shadow-emerald-900/40',
        hoverBg: 'hover:bg-emerald-50',
        hoverText: 'hover:text-emerald-600',
        bgLight: 'bg-emerald-50',
        shadowLg: 'shadow-emerald-600/30'
      },
      green: { 
        bg: 'bg-green-600', 
        text: 'text-green-600', 
        border: 'border-green-100', 
        shadow: 'shadow-green-900/40',
        hoverBg: 'hover:bg-green-50',
        hoverText: 'hover:text-green-600',
        bgLight: 'bg-green-50',
        shadowLg: 'shadow-green-600/30'
      }
    };
    return styles[categoryColor] || styles.indigo;
  }, [categoryColor]);

  const reportModules = [
    { id: 1, title: lang === 'ar' ? 'التحليل الأساسي للملامح' : 'Basic Profile Analysis', status: 'completed', icon: <CheckCircle2 size={18} /> },
    { id: 2, title: lang === 'ar' ? 'دوافع العقل الباطن' : 'Subconscious Motives', status: 'locked', icon: <Lock size={18} /> },
    { id: 3, title: lang === 'ar' ? 'أسلوب التواصل والتأثير' : 'Communication & Influence', status: 'locked', icon: <Lock size={18} /> },
    { id: 4, title: lang === 'ar' ? 'التوافق الوظيفي والمهني' : 'Career Compatibility', status: 'locked', icon: <Lock size={18} /> },
    { id: 5, title: lang === 'ar' ? 'خارطة طريق النمو الشخصي' : 'Personal Growth Roadmap', status: 'locked', icon: <Lock size={18} /> },
  ];

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="bg-amber-500 text-white p-4 rounded-3xl mb-8 flex items-center justify-between shadow-lg shadow-amber-200 animate-pulse transition-all">
        <div className="flex items-center gap-3 font-black text-sm md:text-base">
          <Clock className="animate-spin-slow" />
          <span>{lang === 'ar' ? `عرض محدود: خصم 60% ينتهي خلال ${formatTime(timeLeft)}` : `Limited Offer: 60% OFF ends in ${formatTime(timeLeft)}`}</span>
        </div>
        <div className="hidden md:block text-xs font-bold uppercase border-l border-white/20 pl-4">
          {lang === 'ar' ? 'تبقى 7 تقارير فقط لهذا اليوم' : '7 reports left today'}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-700 transition-colors duration-300">
        <div className="relative h-72 md:h-[500px] overflow-hidden">
          <img src={result.image} alt={result.title} className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent flex items-end p-8 md:p-16">
            <div className="w-full">
              <div className="flex items-center gap-2 mb-4">
                <span className={`bg-${categoryColor}-600 text-white text-[10px] md:text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-tighter shadow-lg shadow-${categoryColor}-900/40`}>
                  {lang === 'ar' ? 'تم تحليل الشخصية بنجاح' : 'Personality Analyzed Successfully'}
                </span>
                <span className="bg-white/20 backdrop-blur-md text-white text-[10px] md:text-xs font-bold px-4 py-1.5 rounded-full flex items-center gap-1">
                  <Activity size={12} /> {score} pts
                </span>
              </div>
              <h2 className="text-4xl md:text-7xl font-black text-white leading-tight drop-shadow-xl">{result.title}</h2>
            </div>
          </div>
        </div>

        <div className="p-8 md:p-16">
          <div className={`bg-${categoryColor}-50 dark:bg-${categoryColor}-900/10 border-x-4 border-${categoryColor}-600 p-8 rounded-2xl mb-12 italic text-slate-700 dark:text-slate-300 text-xl leading-relaxed shadow-sm relative group`}>
            <div className="absolute -top-4 -right-4 w-10 h-10 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center text-indigo-600 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
              <Star size={20} fill="currentColor" />
            </div>
            <div className="flex items-center gap-2 mb-4">
              <Eye className={`text-${categoryColor}-600`} size={24} />
              <h4 className={`font-black text-${categoryColor}-600 dark:text-${categoryColor}-400 not-italic uppercase tracking-widest text-sm`}>{t.resultSummary}</h4>
            </div>
            "{result.description}"
          </div>

          <div className="mb-16">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
              <Star className={`text-${categoryColor}-600`} />
              {lang === 'ar' ? 'بصمة سماتك الشخصية' : 'Your Personality Traits Map'}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {traits.map((trait) => (
                <div key={trait.id} className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 hover:shadow-xl transition-all group overflow-hidden relative">
                  <div className="relative z-10">
                    <div className={`w-12 h-12 rounded-2xl bg-${categoryColor}-100 dark:bg-${categoryColor}-900/30 flex items-center justify-center text-${categoryColor}-600 dark:text-${categoryColor}-400 mb-4 group-hover:scale-110 transition-transform`}>
                      {trait.icon}
                    </div>
                    <span className="block text-slate-400 text-xs font-black uppercase mb-1">{trait.label}</span>
                    <span className="text-2xl font-black text-slate-800 dark:text-white">{Math.round(trait.value)}%</span>
                  </div>
                  <div className={`absolute bottom-0 left-0 w-full bg-${categoryColor}-600/5 h-1`} style={{ height: `${trait.value}%` }}></div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="p-1 rounded-[2.5rem] bg-gradient-to-br from-indigo-100 dark:from-indigo-900/30 to-white dark:to-slate-800 border border-indigo-50 dark:border-slate-700">
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="font-black text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <BarChart3 size={20} /> {t.scoreComp}
                  </h4>
                  <span className="text-indigo-600 dark:text-indigo-400 font-black text-xl">89%</span>
                </div>
                <div className="h-4 bg-indigo-100 dark:bg-indigo-950 rounded-full overflow-hidden p-1 shadow-inner">
                  <div className="h-full bg-indigo-600 dark:bg-indigo-500 w-[89%] rounded-full shadow-[0_0_12px_rgba(79,70,229,0.5)]"></div>
                </div>
              </div>
            </div>
            <div className="p-1 rounded-[2.5rem] bg-gradient-to-br from-emerald-100 dark:from-emerald-900/30 to-white dark:to-slate-800 border border-emerald-50 dark:border-slate-700">
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="font-black text-slate-800 dark:text-slate-200 flex items-center gap-2 text-lg">
                    <Target size={20} /> {t.scoreChar}
                  </h4>
                  <span className="text-emerald-600 dark:text-emerald-400 font-black text-xl">74%</span>
                </div>
                <div className="h-4 bg-emerald-100 dark:bg-emerald-950 rounded-full overflow-hidden p-1 shadow-inner">
                  <div className="h-full bg-emerald-600 dark:bg-emerald-500 w-[74%] rounded-full shadow-[0_0_12px_rgba(16,185,129,0.5)]"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-16">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
              <Map className={`text-${categoryColor}-600`} />
              {lang === 'ar' ? 'خارطة طريق تقريرك الشخصي' : 'Your Personal Report Roadmap'}
            </h3>
            <div className="space-y-4">
              {reportModules.map((module) => (
                <div 
                  key={module.id} 
                  className={`flex items-center gap-4 p-6 rounded-3xl border transition-all ${
                    module.status === 'completed' 
                      ? `bg-${categoryColor}-50 dark:bg-${categoryColor}-900/10 border-${categoryColor}-200 dark:border-${categoryColor}-800 text-${categoryColor}-700 dark:text-${categoryColor}-400` 
                      : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 grayscale opacity-70'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    module.status === 'completed' ? `bg-${categoryColor}-600 text-white shadow-lg shadow-${categoryColor}-600/30` : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                  }`}>
                    {module.icon}
                  </div>
                  <div className="flex-grow font-black text-xl">
                    {module.title}
                  </div>
                  <div className={`text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full border-2 border-current`}>
                    {module.status === 'completed' ? (lang === 'ar' ? 'مكتمل' : 'Unlocked') : (lang === 'ar' ? 'مغلق' : 'Locked')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 dark:bg-slate-950 rounded-[3rem] p-8 md:p-16 text-white relative overflow-hidden mb-12 shadow-2xl text-center transition-colors">
            <div className={`absolute top-0 right-0 w-80 h-80 bg-${categoryColor}-600/20 rounded-full blur-[100px] -mr-40 -mt-40`}></div>
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-600/20 rounded-full blur-[100px] -ml-40 -mb-40"></div>

            <div className="relative z-10 flex flex-col items-center">
              <div className="bg-amber-400 text-slate-900 px-6 py-1.5 rounded-full text-xs font-black uppercase mb-8 flex items-center gap-2 shadow-xl shadow-amber-400/20 animate-bounce">
                {lang === 'ar' ? 'استكشاف خطة النمو' : 'Explore Growth Plan'}
              </div>
              <h3 className="text-4xl md:text-6xl font-black mb-8 leading-tight max-w-2xl">
                {lang === 'ar' ? 'اكتشف "النسخة الأعمق" من تحليلك الشخصي' : 'Discover the "Deeper Version" of Your Personality'}
              </h3>
              
              {!showPremium ? (
                <div className="w-full flex flex-col items-center">
                  <p className="text-slate-400 text-xl mb-12 max-w-2xl leading-relaxed font-medium">
                    {lang === 'ar' 
                      ? 'احصل على تحليل مكون من 5000+ كلمة مدعوم بالذكاء الاصطناعي، يغوص في أعماق سلوكك، يحلل مستقبلك المهني، ويقدم لك خطة تطوير ذاتية مخصصة بناءً على استجاباتك الحالية.' 
                      : 'Get a 5000+ word AI-powered analysis that dives deep into your behaviors, analyzes your career future, and provides a customized self-development plan based on your responses.'}
                  </p>
                  
                  <div className="w-full bg-slate-800/50 rounded-[2.5rem] p-10 mb-12 border border-slate-700 relative overflow-hidden group">
                    <div className="flex justify-between mb-4">
                      <span className="text-slate-400 text-xs font-black uppercase tracking-widest">{lang === 'ar' ? 'جاري تجهيز الخطة...' : 'Preparing Plan...'}</span>
                      <span className="text-amber-400 text-xs font-black uppercase tracking-widest">92%</span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full mb-8 overflow-hidden">
                      <div className="h-full bg-amber-400 w-[92%] animate-pulse"></div>
                    </div>
                    <div className="space-y-4 blur-md select-none opacity-20">
                      <div className="h-4 bg-slate-600 rounded w-3/4"></div>
                      <div className="h-4 bg-slate-600 rounded w-full"></div>
                      <div className="h-4 bg-slate-600 rounded w-5/6"></div>
                      <div className="h-4 bg-slate-600 rounded w-2/3"></div>
                      <div className="h-4 bg-slate-600 rounded w-full"></div>
                      <div className="h-4 bg-slate-600 rounded w-1/2"></div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="flex flex-col items-center gap-4 bg-slate-900/40 p-8 rounded-full backdrop-blur-sm border border-white/10 shadow-2xl">
                        <Lock className="text-amber-400" size={56} />
                        <span className="font-black text-slate-100 uppercase tracking-widest text-sm">
                          {lang === 'ar' ? 'هذا الجزء من التقرير مشفر' : 'Content Encrypted'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 w-full max-w-xl">
                    <button 
                      onClick={handleUnlockPremium}
                      disabled={loadingAnalysis}
                      className={`group ${categoryStyles.bg} hover:opacity-90 text-white font-black px-12 py-7 rounded-3xl flex items-center justify-center gap-4 transition-all flex-[2] text-2xl active:scale-95 shadow-2xl ${categoryStyles.shadow}`}
                    >
                      {loadingAnalysis ? (lang === 'ar' ? 'جاري التحليل العميق...' : 'Analyzing Deeply...') : (lang === 'ar' ? 'استكشاف خطة النمو' : 'Explore Growth Plan') + ' ($1.99)'}
                    </button>

                    <div className="flex items-center gap-4 my-2">
                      <div className="h-px bg-slate-700 flex-grow"></div>
                      <span className="text-slate-500 font-bold text-sm uppercase">{lang === 'ar' ? 'أو' : 'OR'}</span>
                      <div className="h-px bg-slate-700 flex-grow"></div>
                    </div>

                    <button 
                      onClick={handleShareToUnlock}
                      disabled={loadingAnalysis}
                      className="group bg-transparent border-2 border-slate-700 hover:border-indigo-500 text-slate-300 hover:text-white font-black px-12 py-5 rounded-3xl flex flex-col items-center justify-center gap-1 transition-all active:scale-95"
                    >
                      <div className="flex items-center gap-3 text-xl">
                        <Share2 size={20} className="text-indigo-400" />
                        {lang === 'ar' ? 'شارك مع 4 أصدقاء لفتحها مجاناً' : 'Share with 4 friends to unlock free'}
                      </div>
                      <div className="flex gap-1 mt-2">
                        {[1, 2, 3, 4].map((i) => (
                          <div 
                            key={i} 
                            className={`w-8 h-1.5 rounded-full transition-all ${i <= shareCount ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-700'}`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest">
                        {shareCount}/4 {lang === 'ar' ? 'تمت مشاركتهم' : 'Friends Shared'}
                      </span>
                    </button>
                  </div>
                  <p className="mt-6 text-slate-500 text-sm font-bold flex items-center gap-2">
                    <ShieldCheck size={18} className="text-emerald-500" /> {lang === 'ar' ? 'تشفير عسكري للبيانات ودفع آمن 100%' : 'Military-grade encryption & 100% Secure Payment'}
                  </p>
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-800 rounded-[3rem] p-8 md:p-16 text-slate-800 dark:text-slate-200 w-full animate-in fade-in zoom-in duration-700 shadow-inner">
                  <div className="flex items-center justify-between mb-12 pb-8 border-b border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 ${categoryStyles.bg} text-white rounded-2xl flex items-center justify-center shadow-lg ${categoryStyles.shadowLg}`}>
                        <Star size={28} />
                      </div>
                      <div className={`${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                        <h4 className="font-black text-2xl md:text-3xl">{lang === 'ar' ? 'التحليل المعمق والمخصص' : 'Custom Deep Analysis'}</h4>
                        <p className="text-slate-500 text-sm font-bold flex items-center gap-1">
                          <CheckCircle2 size={14} className="text-emerald-500" /> Maraya AI Engine v4.0.1
                        </p>
                      </div>
                    </div>
                    <button className="bg-slate-50 dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 p-4 rounded-2xl transition-all hover:bg-indigo-600 hover:text-white shadow-sm border border-slate-100 dark:border-slate-700">
                      <Download size={24} />
                    </button>
                  </div>
                  <div className={`prose prose-slate dark:prose-invert max-w-none whitespace-pre-wrap leading-loose text-xl font-medium ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                    {deepAnalysis || (lang === 'ar' ? 'عذراً، حدث خطأ أثناء جلب التحليل. يرجى المحاولة مرة أخرى.' : 'Sorry, an error occurred while fetching the analysis. Please try again.')}
                  </div>
                </div>
              )}
            </div>
          </div>

          <CommentSection lang={lang} t={t} />

          <div className="flex flex-col md:flex-row gap-6 items-center justify-center pt-16 border-t border-slate-100 dark:border-slate-800">
            <button className={`w-full md:w-auto flex items-center justify-center gap-4 ${categoryStyles.text} font-black border-2 ${categoryStyles.border} dark:border-slate-700 px-12 py-6 rounded-3xl ${categoryStyles.hoverBg} transition-all text-xl shadow-sm`}>
              <Share2 size={24} /> {t.shareResult}
            </button>
            <button onClick={onRestart} className="w-full md:w-auto text-slate-400 dark:text-slate-500 font-black px-12 py-6 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all text-xl uppercase tracking-widest">
              {t.backHome}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CategoryFilter = ({ 
  selected, 
  onSelect, 
  lang,
  t
}: { 
  selected: string, 
  onSelect: (c: string) => void, 
  lang: string,
  t: any
}) => {
  const cats = [
    { id: 'all', label: t.categories.all, icon: <LayoutGrid size={18} /> },
    { id: 'personality', label: t.categories.personality, icon: <User size={18} /> },
    { id: 'success', label: t.categories.success, icon: <Trophy size={18} /> },
    { id: 'relationships', label: t.categories.relationships, icon: <Heart size={18} /> },
    { id: 'intelligence', label: t.categories.intelligence, icon: <Brain size={18} /> },
    { id: 'health', label: t.categories.health, icon: <Apple size={18} /> }
  ];

  return (
    <div className="flex flex-wrap gap-3 mb-10 overflow-x-auto pb-4 scrollbar-hide">
      {cats.map(cat => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-sm transition-all whitespace-nowrap shadow-sm border ${
            selected === cat.id 
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-indigo-200 dark:shadow-indigo-900/30' 
              : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >
          {cat.icon}
          {cat.label}
        </button>
      ))}
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [view, setView] = useState<AppState>('home');
  const [lang, setLang] = useState<string>('ar');
  const [dynamicUI, setDynamicUI] = useState<any>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [quizzes, setQuizzes] = useState<Quiz[]>(QUIZZES);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [currentScore, setCurrentScore] = useState(0);
  const [isTranslating, setIsTranslating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Multi-language UI Resolution
  const t = useMemo(() => {
    if (dynamicUI && dynamicUI[lang]) return dynamicUI[lang];
    if (UI_STRINGS[lang as keyof typeof UI_STRINGS]) return UI_STRINGS[lang as keyof typeof UI_STRINGS];
    return UI_STRINGS.ar; // Fallback
  }, [lang, dynamicUI]);

  useEffect(() => {
    const isRtl = ['ar', 'he', 'fa', 'ur'].includes(lang);
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleLanguageChange = async (targetLang: string) => {
    if (targetLang === lang) return;
    setIsTranslating(true);
    
    try {
      // 1. Translate UI dynamic strings if not ar/en
      if (targetLang !== 'ar' && targetLang !== 'en') {
        const newUI = await translateUIStrings(UI_STRINGS.en, targetLang);
        setDynamicUI((prev: any) => ({ ...prev, [targetLang]: newUI }));
      }
      
      // 2. Translate all quizzes
      const translatedQuizzes = await Promise.all(QUIZZES.map(async (q) => {
        return await translateQuiz(q, targetLang);
      }));
      
      setQuizzes(translatedQuizzes);
      setLang(targetLang);
    } catch (e) {
      console.error(e);
      setLang(targetLang); // Still set lang even if translation fails partially
    } finally {
      setIsTranslating(false);
    }
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleQuizSelect = (quiz: Quiz) => {
    setSelectedQuiz(quiz);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuizComplete = (score: number) => {
    setCurrentScore(score);
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categories = useMemo(() => {
    return [
      { id: 'personality', label: t.categories.personality, icon: <User size={24} className="text-indigo-600" /> },
      { id: 'success', label: t.categories.success, icon: <Trophy size={24} className="text-amber-500" /> },
      { id: 'relationships', label: t.categories.relationships, icon: <Heart size={24} className="text-rose-500" /> },
      { id: 'intelligence', label: t.categories.intelligence, icon: <Brain size={24} className="text-emerald-500" /> },
      { id: 'health', label: t.categories.health, icon: <Apple size={24} className="text-green-500" /> }
    ];
  }, [t]);

  return (
    <div className={`min-h-screen flex flex-col selection:bg-indigo-100 dark:selection:bg-indigo-900 selection:text-indigo-900 dark:selection:text-indigo-100 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300`}>
      <Header 
        onNavigate={setView} 
        lang={lang} 
        onSelectLang={handleLanguageChange} 
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
        t={t}
      />

      {isTranslating && (
        <div className="fixed inset-0 z-[100] bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-4 border border-indigo-100 dark:border-indigo-900">
            <div className="w-12 h-12 border-4 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="font-black text-indigo-600 dark:text-indigo-400 text-xl">{t.loadingTranslation}</p>
          </div>
        </div>
      )}

      <main className="flex-grow">
        {view === 'home' && (
          <div className="space-y-24 py-16">
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-indigo-100 dark:bg-indigo-900/20 rounded-full blur-[150px] opacity-40 -z-10"></div>
              <div className="inline-flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-5 py-2.5 rounded-full text-sm font-black mb-10 animate-bounce">
                <Sparkles size={18} /> {t.trustTitle}
              </div>
              <h1 className="text-6xl md:text-8xl font-black text-slate-900 dark:text-white mb-8 leading-[1.1]">
                {t.heroTitle}
              </h1>
              <p className="max-w-2xl mx-auto text-slate-500 dark:text-slate-400 text-xl md:text-2xl mb-12 leading-relaxed font-medium">
                {t.heroDesc}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <button 
                  onClick={() => window.scrollTo({ top: 850, behavior: 'smooth' })}
                  className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white text-xl font-black px-12 py-6 rounded-2xl shadow-2xl shadow-indigo-600/30 transition-all active:scale-95 flex items-center justify-center gap-3"
                >
                  {t.startFree} {lang === 'ar' ? <ArrowRight size={24} /> : <ChevronRight size={24} />}
                </button>
              </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="library">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                <div>
                  <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4 flex items-center gap-4">
                    {t.libraryTitle} <Flame className="text-orange-500" />
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">{t.libraryDesc}</p>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-100 dark:border-slate-700">
                    <BookOpen size={18} /> <span>{quizzes.length} {lang === 'ar' ? 'اختبار متاح' : 'Quizzes Available'}</span>
                  </div>
                </div>
              </div>

              <CategoryFilter 
                selected={selectedCategory} 
                onSelect={setSelectedCategory} 
                lang={lang}
                t={t}
              />

              <div className="space-y-16">
                {categories.map((cat) => {
                  const catQuizzes = quizzes.filter(q => q.category === cat.id);
                  const isVisible = selectedCategory === 'all' || selectedCategory === cat.id;
                  
                  if (!isVisible || catQuizzes.length === 0) return null;

                  return (
                    <div key={cat.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="flex items-center gap-3 mb-8 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                          {cat.icon}
                        </div>
                        <h3 className="text-3xl font-black text-slate-800 dark:text-white">{cat.label}</h3>
                        <div className="flex-grow"></div>
                        <span className="text-sm font-bold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800/50 px-3 py-1 rounded-full">
                          {catQuizzes.length} {lang === 'ar' ? 'اختبار' : 'Quizzes'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {catQuizzes.map(quiz => (
                          <QuizCard key={quiz.id} quiz={quiz} onSelect={handleQuizSelect} lang={lang} t={t} />
                        ))}
                      </div>
                    </div>
                  );
                })}

                {selectedCategory !== 'all' && quizzes.filter(q => q.category === selectedCategory).length === 0 && (
                  <div className="py-20 text-center bg-white dark:bg-slate-800 rounded-[3rem] border border-slate-100 dark:border-slate-700">
                    <div className="text-6xl mb-6 opacity-20">🔍</div>
                    <h3 className="text-2xl font-black text-slate-400">
                      {lang === 'ar' ? 'لا يوجد اختبارات في هذا القسم حالياً' : 'No quizzes in this category yet'}
                    </h3>
                  </div>
                )}
              </div>
            </section>

            <section className="bg-white dark:bg-slate-800 py-24 border-y border-slate-100 dark:border-slate-700 transition-colors duration-300">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-12 text-center">
                <div>
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6 text-indigo-600 dark:text-indigo-400">
                    <ShieldCheck size={32} />
                  </div>
                  <h4 className="text-xl font-bold mb-2">{t.privacy}</h4>
                  <p className="text-slate-500 dark:text-slate-400">{t.privacyDesc}</p>
                </div>
                <div>
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6 text-purple-600 dark:text-purple-400">
                    <Sparkles size={32} />
                  </div>
                  <h4 className="text-xl font-bold mb-2">{t.aiTitle}</h4>
                  <p className="text-slate-500 dark:text-slate-400">{t.aiDesc}</p>
                </div>
                <div>
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6 text-emerald-600 dark:text-emerald-400">
                    <User size={32} />
                  </div>
                  <h4 className="text-xl font-bold mb-2">{t.expertTitle}</h4>
                  <p className="text-slate-500 dark:text-slate-400">{t.expertDesc}</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {view === 'quiz' && selectedQuiz && (
          <QuizEngine 
            quiz={selectedQuiz} 
            onComplete={handleQuizComplete} 
            lang={lang}
          />
        )}

        {view === 'result' && selectedQuiz && (
          <ResultPage 
            quiz={selectedQuiz} 
            score={currentScore} 
            onRestart={() => setView('home')} 
            lang={lang}
            t={t}
          />
        )}
      </main>

      {/* Telegram Community Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[3rem] p-8 md:p-16 text-white text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="relative z-10">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl">
              <Send size={40} className="text-white" />
            </div>
            <h2 className="text-3xl md:text-5xl font-black mb-6">
              {lang === 'ar' ? 'مجتمع مرايا: فرّغ قلبك' : 'Maraya Community: Vent Your Heart'}
            </h2>
            <p className="text-blue-100 text-xl mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
              {lang === 'ar' 
                ? 'انضم لقروب التلغرام الجماعي، مساحة آمنة لتفريغ أحزانك، سماع تجارب الآخرين، والدعم النفسي المتبادل.' 
                : 'Join our collective Telegram group, a safe space to vent your sorrows, hear others\' experiences, and provide mutual psychological support.'}
            </p>
            <a 
              href="https://t.me/MARAYA_369" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-white text-blue-600 hover:bg-blue-50 px-10 py-5 rounded-2xl font-black text-xl transition-all active:scale-95 shadow-xl"
            >
              {lang === 'ar' ? 'انضم للمجموعة الآن' : 'Join Group Now'}
              <span className="text-sm opacity-60">@MARAYA_369</span>
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 py-16 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">م</div>
                <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{lang === 'ar' ? 'مرايا' : 'Maraya'}</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-lg leading-relaxed max-w-md">
                {t.footerDesc}
              </p>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-slate-400 dark:text-slate-500 text-sm font-bold tracking-tight">
              © {new Date().getFullYear()} {lang === 'ar' ? 'مرايا' : 'Maraya'}. {t.footerLegal}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
